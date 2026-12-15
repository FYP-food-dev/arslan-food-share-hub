from django.shortcuts import render
from rest_framework.decorators import api_view,permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

# from Backend.donations.models import Donation
from .models import User,DonorProfile,ReceiverProfile,RiderProfile
from .serializer import RegisterSerializer,LoginSerializer,UserSerializer,ReceiverProfileSerializer,DonorProfileSerializer,RiderProfileSerializer
# Create your views here.


from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from donations.models import Donation, FoodListing



@api_view(['POST'])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid(raise_exception=True):
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def login(request):
    serializer = LoginSerializer(
        data=request.data,
        context={'request': request}
    )

    serializer.is_valid(raise_exception=True)

    user = serializer.validated_data["user"]

    return Response({
        "user": UserSerializer(user).data,
        "roles": serializer.validated_data["roles"],
        "access": serializer.validated_data["access"],
        "refresh": serializer.validated_data["refresh"],
    })
@api_view(['GET','POST','PATCH'])
@permission_classes([IsAuthenticated])
def profile(request):
    print("Method:", request.method)
    print("User:", request.user)
    print("Authenticated:", request.user.is_authenticated)
    role = request.query_params.get('role')
    if not role:
         return Response(
             {"detail":"Role is required"},
             status=400
        )
    if not request.user.roles.filter(name=role).exists():
        return Response(
            {'detail':"You do not have this role"},
            status=403
        )
    
    profile_map = {
        "Donor": (DonorProfile, DonorProfileSerializer),
        "Receiver": (ReceiverProfile, ReceiverProfileSerializer),
        "Rider": (RiderProfile, RiderProfileSerializer),
    }
    if role not in profile_map:
        return Response(
            {"detail":"Invalid profile role"},
            status=400
        )
    profile_model,profile_serializer=profile_map[role]
    empty_profile_data = {
    "Donor": {
        "organization": "",
        "organization_address": "",
    },

    "Receiver": {},

    "Rider": {
        "vehicle_type": "",
        "vehicle_number": "",
        "availability": False,
        "approval_status": "PENDING",  # <--- Yeh add karein
        "admin_remarks": "",           # <--- Yeh add karein
    }
}
    if request.method=="GET":
        try:
            profile=profile_model.objects.get(user=request.user)
            user_data=UserSerializer(request.user).data
            profile_data=profile_serializer(profile).data
            response_data={
                **user_data,
                **profile_data
            }
            return Response({
                "exists":True,
                'profile':response_data
            })
        except profile_model.DoesNotExist:
            user_data=UserSerializer(request.user).data
            profile_data=empty_profile_data[role]
            response_data={
                **user_data,
                **profile_data
            }
            return Response({
                 "exists":False,
                 'profile':response_data
            })
    if request.method == "POST":
          # ✅ YEH 3 LINES ADD KAREIN (Crash rokne ke liye)
        if profile_model.objects.filter(user=request.user).exists():
            return Response({"detail": "Profile already exists. Please update via PATCH."}, status=400)

        user_serializer = UserSerializer(
        request.user,
        data=request.data,
        partial=True
    )

        profile_serializer_instance = profile_serializer(
        data=request.data
    )

        user_serializer.is_valid(raise_exception=True)
        profile_serializer_instance.is_valid(raise_exception=True)

        user_serializer.save()

        profile = profile_model.objects.create(
        user=request.user,
        **profile_serializer_instance.validated_data
    )

        return Response({
        "exists": True,
        "profile": {
            **UserSerializer(request.user).data,
            **profile_serializer(profile).data
        }
        }, status=201)
    if request.method == 'PATCH':
        profile=profile_model.objects.get(user=request.user)
        user_serializer=UserSerializer(
            request.user,
            data=request.data,
            partial=True
        )
        profile_serializer_instance = profile_serializer(
                profile,
                data=request.data,
                partial=True
            )
        user_serializer.is_valid(raise_exception=True)
        profile_serializer_instance.is_valid(raise_exception=True)
        user_serializer.save()
        profile_serializer_instance.save()
        return Response(
            {
            'exists':True,
            'profile':{
            **UserSerializer(request.user).data,
            **profile_serializer(profile).data
            }
            }
        )

    





# admin works

@api_view(['GET'])
@permission_classes([IsAdminUser]) # Sirf Admin access kar sakta hai
def admin_dashboard_stats(request):
    # Data count karein
    total_donors = User.objects.filter(roles__name='Donor').count()
    total_receivers = User.objects.filter(roles__name='Receiver').count()
    active_riders = RiderProfile.objects.filter(approval_status='APPROVED').count()
    pending_riders = RiderProfile.objects.filter(approval_status='PENDING').count()

    return Response({
        "total_donors": total_donors,
        "total_receivers": total_receivers,
        "active_riders": active_riders,
        "pending_riders": pending_riders,
    })




# 1. Saare Riders ki list nikalne ke liye
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_get_riders(request):
    # Hum har rider ke sath uske user ki details bhi bhejenge
    riders = RiderProfile.objects.all().order_by('-id')
    
    data = []
    for rider in riders:
        data.append({
            "id": rider.id,
            "username": rider.user.username,
            "email": rider.user.email,
            "vehicle_type": rider.vehicle_type,
            "vehicle_number": rider.vehicle_number,
            "status": rider.approval_status,
        })
    return Response(data)

# 2. Rider ka status update karne ke liye (Approve/Reject)
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def admin_update_rider_status(request, rider_id):
    try:
        rider = RiderProfile.objects.get(id=rider_id)
        new_status = request.data.get('status')
        
        if new_status in ['APPROVED', 'REJECTED', 'PENDING']:
            rider.approval_status = new_status
            rider.save()
            return Response({"message": f"Rider status updated to {new_status}"})
        return Response({"error": "Invalid status"}, status=400)
    except RiderProfile.DoesNotExist:
        return Response({"error": "Rider not found"}, status=404)







@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_get_users(request):
    users = User.objects.all().order_by('-id')
    data = []
    for user in users:
        # User ke tamam roles nikalne ke liye
        roles = list(user.roles.values_list('name', flat=True))
        
        data.append({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "is_active": user.is_active,
            "roles": roles,
        })
    return Response(data)







# Agar aapke paas donations app hai to uske models import karein
# from donations.models import FoodListing, Donation

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_get_listings(request):
    # Aapke model ke hisaab se fields adjust kar lein
    listings = FoodListing.objects.all().order_by('-id')
    data = []
    for item in listings:
        data.append({
            "id": item.id,
            "food_type": item.food_type, # e.g., "Biryani"
            "quantity": item.quantity,   # e.g., "5 kg"
            "donor": item.donor.username,
            "status": item.status,       # e.g., AVAILABLE, CLAIMED
            "created_at": item.created_at.strftime("%Y-%m-%d"),
        })
    return Response(data)

@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_get_deliveries(request):
    # Aapke Donation/Delivery model ke hisaab se
    deliveries = Donation.objects.all().order_by('-id')
    data = []
    for d in deliveries:
        data.append({
            "id": d.id,
            "food_item": d.food.food_type,
            "receiver": d.receiver.username,
            "rider": d.rider.username if d.rider else "Not Assigned",
            "status": d.status, # e.g., PENDING, COMPLETED
        })
    return Response(data)



