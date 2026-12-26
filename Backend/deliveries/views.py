from django.db import transaction
from django.utils import timezone

from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Delivery
from .serializers import DeliverySerializer


# ================= RIDER DELIVERY FLOW =================

# ✅ 1. Available Deliveries (Rider ko unassigned deliveries dikhana)
class AvailableDeliveriesView(generics.ListAPIView):
    serializer_class = DeliverySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Delivery.objects.filter(
            status='unassigned',
            rider__isnull=True
        ).order_by('-id')


# ✅ 2. Accept Delivery (Rider delivery accept kare - race-condition safe)
class AcceptDeliveryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            with transaction.atomic():
                delivery = Delivery.objects.select_for_update().get(
                    pk=pk,
                    status='unassigned',
                    rider__isnull=True
                )
                delivery.rider = request.user
                delivery.status = 'assigned'
                delivery.save(update_fields=['rider', 'status'])

            return Response(
                {"message": "Delivery accepted successfully!", "delivery_id": delivery.id},
                status=status.HTTP_200_OK
            )
        except Delivery.DoesNotExist:
            return Response(
                {"error": "Delivery not found or already assigned to someone else."},
                status=status.HTTP_404_NOT_FOUND
            )


# ✅ 3. My Deliveries (Rider apni accepted deliveries dekhe)
class MyDeliveriesView(generics.ListAPIView):
    serializer_class = DeliverySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Delivery.objects.filter(rider=self.request.user).order_by('-id')


# ✅ 4. Update Delivery Status (Rider status change kare)
class UpdateDeliveryStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        try:
            delivery = Delivery.objects.select_related(
                'donation', 'donation__food'
            ).get(pk=pk, rider=request.user)

            new_status = (request.data.get('status') or '').strip().lower().replace('-', '_').replace(' ', '_')
            allowed_statuses = ['picked_up', 'out_for_delivery', 'in_transit', 'delivered']

            if new_status not in allowed_statuses:
                return Response(
                    {"error": "Invalid status update."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            delivery.status = new_status

            if new_status == 'delivered':
                delivery.delivery_time = timezone.now()

                # Donation aur FoodListing dono ko completed karein
                donation = delivery.donation
                donation.status = 'completed'
                donation.save(update_fields=['status'])

                food = getattr(donation, 'food', None)
                if food:
                    food.status = 'completed'
                    food.save(update_fields=['status'])

            delivery.save(update_fields=['status', 'delivery_time'])

            return Response(
                {"message": f"Status updated to {new_status}"},
                status=status.HTTP_200_OK
            )

        except Delivery.DoesNotExist:
            return Response(
                {"error": "Delivery not found or unauthorized."},
                status=status.HTTP_404_NOT_FOUND
            )


# ================= LIVE LOCATION TRACKING =================
ACTIVE_TRACKING_STATUSES = {
    'assigned',
    'picked_up',
    'out_for_delivery',
    'in_transit',
}


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_delivery_location(request, delivery_id):
    """PATCH /api/deliveries/<delivery_id>/location/"""
    try:
        delivery = Delivery.objects.select_related(
            'donation', 'donation__food', 'donation__receiver', 'rider'
        ).get(id=delivery_id)
    except Delivery.DoesNotExist:
        return Response({"error": "Delivery not found."}, status=404)

    if not delivery.rider or delivery.rider_id != request.user.id:
        return Response(
            {"error": "Only the assigned rider can update location."},
            status=403
        )

    current_status = (delivery.status or '').strip().lower().replace('-', '_').replace(' ', '_')
    if current_status not in ACTIVE_TRACKING_STATUSES:
        return Response(
            {"error": "Location sharing only allowed during active delivery."},
            status=400
        )

    latitude = request.data.get('latitude')
    longitude = request.data.get('longitude')

    try:
        lat = float(latitude)
        lng = float(longitude)
    except (TypeError, ValueError):
        return Response({"error": "Valid latitude and longitude required."}, status=400)

    if not (-90 <= lat <= 90) or not (-180 <= lng <= 180):
        return Response({"error": "Coordinates out of range."}, status=400)

    delivery.rider_latitude = lat
    delivery.rider_longitude = lng
    delivery.location_updated_at = timezone.now()
    delivery.save(update_fields=['rider_latitude', 'rider_longitude', 'location_updated_at'])

    return Response({
        "message": "Location updated.",
        "rider_latitude": delivery.rider_latitude,
        "rider_longitude": delivery.rider_longitude,
        "location_updated_at": delivery.location_updated_at.isoformat(),
    }, status=200)


def _can_view_tracking(user, delivery):
    if user.is_staff or user.is_superuser:
        return True
    if delivery.rider_id == user.id:
        return True
    donation = getattr(delivery, 'donation', None)
    if donation:
        if donation.receiver_id == user.id:
            return True
        food = getattr(donation, 'food', None)
        if food and food.donor_id == user.id:
            return True
    return False


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_delivery_tracking(request, delivery_id):
    """GET /api/deliveries/<delivery_id>/tracking/"""
    try:
        delivery = Delivery.objects.select_related(
            'donation', 'donation__food', 'donation__food__donor',
            'donation__receiver', 'rider'
        ).get(id=delivery_id)
    except Delivery.DoesNotExist:
        return Response({"error": "Delivery not found."}, status=404)

    if not _can_view_tracking(request.user, delivery):
        return Response({"error": "Not allowed to view this delivery."}, status=403)

    return Response(DeliverySerializer(delivery, context={'request': request}).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_delivery_tracking_by_food(request, food_id):
    """GET /api/deliveries/tracking/food/<food_id>/ (Donor ke liye)"""
    from donations.models import Donation

    donation = Donation.objects.filter(food_id=food_id).order_by('-id').first()
    if not donation:
        return Response({"error": "No donation for this food listing."}, status=404)

    delivery = getattr(donation, 'delivery', None)
    if not delivery:
        return Response({"error": "No delivery created yet."}, status=404)

    if not _can_view_tracking(request.user, delivery):
        return Response({"error": "Not allowed to view this delivery."}, status=403)

    return Response(DeliverySerializer(delivery, context={'request': request}).data)





































# # from django.shortcuts import render

# # # Create your views here.




# # from rest_framework import generics, permissions, status
# # from rest_framework.response import Response
# # from rest_framework.views import APIView
# # from .models import Delivery
# # from .serializers import DeliverySerializer


# from django.utils import timezone
# from rest_framework.decorators import api_view, permission_classes
# from rest_framework.permissions import IsAuthenticated
# from rest_framework.response import Response
# from rest_framework import status
# from .models import Delivery
# from .serializers import DeliverySerializer




# # ✅ 1. Available Deliveries (Rider ko unassigned deliveries dikhana)
# class AvailableDeliveriesView(generics.ListAPIView):
#     serializer_class = DeliverySerializer
#     permission_classes = [permissions.IsAuthenticated]

#     def get_queryset(self):
#         # Sirf woh deliveries jinka koi rider nahi hai aur jo pending/unassigned hain
#         return Delivery.objects.filter(status='unassigned')

# # ✅ 2. Accept Delivery (Rider delivery accept kare)
# class AcceptDeliveryView(APIView):
#     permission_classes = [permissions.IsAuthenticated]

#     def post(self, request, pk):
#         try:
#             # Delivery dhoondein jo abhi unassigned ho
#             delivery = Delivery.objects.get(pk=pk, status='unassigned')
            
#             # Rider assign karein aur status update karein
#             delivery.rider = request.user
#             delivery.status = 'assigned'
#             delivery.save()

#             return Response(
#                 {"message": "Delivery accepted successfully!", "delivery_id": delivery.id}, 
#                 status=status.HTTP_200_OK
#             )
#         except Delivery.DoesNotExist:
#             return Response(
#                 {"error": "Delivery not found or already assigned to someone else."}, 
#                 status=status.HTTP_404_NOT_FOUND
#             )

# # ✅ 3. My Deliveries (Rider apni accepted deliveries dekhe)
# class MyDeliveriesView(generics.ListAPIView):
#     serializer_class = DeliverySerializer
#     permission_classes = [permissions.IsAuthenticated]

#     def get_queryset(self):
#         return Delivery.objects.filter(rider=self.request.user)

# # ✅ 4. Update Delivery Status (Rider status change kare: picked_up, delivered)
# class UpdateDeliveryStatusView(APIView):
#     permission_classes = [permissions.IsAuthenticated]

#     def patch(self, request, pk):
#         try:
#             # Check karein ke delivery usi rider ki hai
#             delivery = Delivery.objects.get(pk=pk, rider=request.user)
#             new_status = request.data.get('status')

#             # Allowed statuses (jo rider change kar sakta hai)
#             if new_status in ['picked_up', 'out_for_delivery', 'delivered']:
#                 delivery.status = new_status
                
#                 # Agar delivered ho gaya, toh delivery_time save karein
#                 if new_status == 'delivered':
#                     from django.utils import timezone
#                     delivery.delivery_time = timezone.now()
                    
#                     # ✅ Donation ka status bhi 'completed' kar dein
#                     delivery.donation.status = 'completed'
#                     delivery.donation.save()

#                 delivery.save()
#                 return Response({"message": f"Status updated to {new_status}"}, status=status.HTTP_200_OK)
            
#             return Response({"error": "Invalid status update."}, status=status.HTTP_400_BAD_REQUEST)

#         except Delivery.DoesNotExist:
#             return Response({"error": "Delivery not found or unauthorized."}, status=status.HTTP_404_NOT_FOUND)
        













# # ================= LIVE LOCATION TRACKING =================
# ACTIVE_TRACKING_STATUSES = [
#     'assigned', 'picked_up', 'out_for_delivery',
#     'Assigned', 'PickedUp', 'InTransit', 'OutForDelivery', 'picked up', 'out for delivery'
# ]


# @api_view(['PATCH'])
# @permission_classes([IsAuthenticated])
# def update_delivery_location(request, delivery_id):
#     """PATCH /api/deliveries/<delivery_id>/location/"""
#     try:
#         delivery = Delivery.objects.select_related(
#             'donation', 'donation__food', 'donation__receiver', 'rider'
#         ).get(id=delivery_id)
#     except Delivery.DoesNotExist:
#         return Response({"error": "Delivery not found."}, status=404)

#     if not delivery.rider or delivery.rider_id != request.user.id:
#         return Response(
#             {"error": "Only the assigned rider can update location."},
#             status=403
#         )

#     current_status = (delivery.status or '').strip()
#     if current_status not in ACTIVE_TRACKING_STATUSES:
#         return Response(
#             {"error": "Location sharing only allowed during active delivery."},
#             status=400
#         )

#     latitude = request.data.get('latitude')
#     longitude = request.data.get('longitude')

#     try:
#         lat = float(latitude)
#         lng = float(longitude)
#     except (TypeError, ValueError):
#         return Response({"error": "Valid latitude and longitude required."}, status=400)

#     if not (-90 <= lat <= 90) or not (-180 <= lng <= 180):
#         return Response({"error": "Coordinates out of range."}, status=400)

#     delivery.rider_latitude = lat
#     delivery.rider_longitude = lng
#     delivery.location_updated_at = timezone.now()
#     delivery.save(update_fields=['rider_latitude', 'rider_longitude', 'location_updated_at'])

#     return Response({
#         "message": "Location updated.",
#         "rider_latitude": delivery.rider_latitude,
#         "rider_longitude": delivery.rider_longitude,
#         "location_updated_at": delivery.location_updated_at.isoformat(),
#     }, status=200)


# def _can_view_tracking(user, delivery):
#     if user.is_staff or user.is_superuser:
#         return True
#     if delivery.rider_id == user.id:
#         return True
#     donation = getattr(delivery, 'donation', None)
#     if donation:
#         if donation.receiver_id == user.id:
#             return True
#         food = getattr(donation, 'food', None)
#         if food and food.donor_id == user.id:
#             return True
#     return False


# @api_view(['GET'])
# @permission_classes([IsAuthenticated])
# def get_delivery_tracking(request, delivery_id):
#     """GET /api/deliveries/<delivery_id>/tracking/"""
#     try:
#         delivery = Delivery.objects.select_related(
#             'donation', 'donation__food', 'donation__food__donor',
#             'donation__receiver', 'rider'
#         ).get(id=delivery_id)
#     except Delivery.DoesNotExist:
#         return Response({"error": "Delivery not found."}, status=404)

#     if not _can_view_tracking(request.user, delivery):
#         return Response({"error": "Not allowed to view this delivery."}, status=403)

#     return Response(DeliverySerializer(delivery, context={'request': request}).data)


# @api_view(['GET'])
# @permission_classes([IsAuthenticated])
# def get_delivery_tracking_by_food(request, food_id):
#     """GET /api/deliveries/tracking/food/<food_id>/ (Donor ke liye)"""
#     from donations.models import Donation

#     donation = Donation.objects.filter(food_id=food_id).order_by('-id').first()
#     if not donation:
#         return Response({"error": "No donation for this food listing."}, status=404)

#     delivery = getattr(donation, 'delivery', None)
#     if not delivery:
#         return Response({"error": "No delivery created yet."}, status=404)

#     if not _can_view_tracking(request.user, delivery):
#         return Response({"error": "Not allowed to view this delivery."}, status=403)

#     return Response(DeliverySerializer(delivery, context={'request': request}).data)