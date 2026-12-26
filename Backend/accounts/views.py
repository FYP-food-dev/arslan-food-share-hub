from django.shortcuts import render
from rest_framework.decorators import api_view,permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.db.models import Avg

from deliveries.models import Delivery

# from Backend.donations.models import Donation
from .models import User,DonorProfile,ReceiverProfile,RiderProfile , Role
from .serializer import RegisterSerializer,LoginSerializer,UserSerializer,ReceiverProfileSerializer,DonorProfileSerializer,RiderProfileSerializer
# Create your views here.


from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from rest_framework.response import Response
from donations.models import ContactMessage, Donation, FoodListing, Feedback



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


@api_view(['GET', 'POST', 'PATCH'])
@permission_classes([IsAuthenticated])
def profile(request):
    role = request.query_params.get('role')
    if not role:
        return Response({"detail": "Role is required"}, status=400)

    if not request.user.roles.filter(name=role).exists():
        return Response({"detail": "You do not have this role"}, status=403)

    profile_map = {
        "Donor": (DonorProfile, DonorProfileSerializer),
        "Receiver": (ReceiverProfile, ReceiverProfileSerializer),
        "Rider": (RiderProfile, RiderProfileSerializer),
    }

    if role not in profile_map:
        return Response({"detail": "Invalid profile role"}, status=400)

    profile_model, profile_serializer = profile_map[role]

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
            "approval_status": "PENDING",
            "admin_remarks": "",
        },
    }

    # ✅ GET
    if request.method == "GET":
        try:
            profile = profile_model.objects.get(user=request.user)
            user_data = UserSerializer(request.user, context={'request': request}).data
            profile_data = profile_serializer(profile, context={'request': request}).data
            response_data = {**user_data, **profile_data}
            return Response({
                "exists": True,
                "profile": response_data
            })
        except profile_model.DoesNotExist:
            user_data = UserSerializer(request.user, context={'request': request}).data
            profile_data = empty_profile_data[role]
            response_data = {**user_data, **profile_data}
            return Response({
                "exists": False,
                "profile": response_data
            })

    # ✅ POST (Create Profile)
    if request.method == "POST":
        if profile_model.objects.filter(user=request.user).exists():
            return Response(
                {"detail": "Profile already exists. Please update via PATCH."},
                status=400
            )

        user_serializer = UserSerializer(
            request.user,
            data=request.data,
            partial=True,
            context={'request': request}
        )
        profile_serializer_instance = profile_serializer(data=request.data)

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
                **UserSerializer(request.user, context={'request': request}).data,
                **profile_serializer(profile, context={'request': request}).data
            }
        }, status=201)

    # ✅ PATCH (Update Profile - safe if profile doesn't exist)
    if request.method == "PATCH":
        try:
            profile = profile_model.objects.get(user=request.user)
        except profile_model.DoesNotExist:
            return Response(
                {"detail": "Profile not found. Use POST to create profile first."},
                status=404
            )

        user_serializer = UserSerializer(
            request.user,
            data=request.data,
            partial=True,
            context={'request': request}
        )
        profile_serializer_instance = profile_serializer(
            profile,
            data=request.data,
            partial=True,
            context={'request': request}
        )

        user_serializer.is_valid(raise_exception=True)
        profile_serializer_instance.is_valid(raise_exception=True)

        user_serializer.save()
        profile_serializer_instance.save()

        return Response({
            "exists": True,
            "profile": {
                **UserSerializer(request.user, context={'request': request}).data,
                **profile_serializer_instance.data
            }
        })
















# @api_view(['GET','POST','PATCH'])
# @permission_classes([IsAuthenticated])
# def profile(request):
#     print("Method:", request.method)
#     print("User:", request.user)
#     print("Authenticated:", request.user.is_authenticated)
#     role = request.query_params.get('role')
#     if not role:
#          return Response(
#              {"detail":"Role is required"},
#              status=400
#         )
#     if not request.user.roles.filter(name=role).exists():
#         return Response(
#             {'detail':"You do not have this role"},
#             status=403
#         )
    
#     profile_map = {
#         "Donor": (DonorProfile, DonorProfileSerializer),
#         "Receiver": (ReceiverProfile, ReceiverProfileSerializer),
#         "Rider": (RiderProfile, RiderProfileSerializer),
#     }
#     if role not in profile_map:
#         return Response(
#             {"detail":"Invalid profile role"},
#             status=400
#         )
#     profile_model,profile_serializer=profile_map[role]
#     empty_profile_data = {
#     "Donor": {
#         "organization": "",
#         "organization_address": "",
#     },

#     "Receiver": {},

#     "Rider": {
#         "vehicle_type": "",
#         "vehicle_number": "",
#         "availability": False,
#         "approval_status": "PENDING",  # <--- Yeh add karein
#         "admin_remarks": "",           # <--- Yeh add karein
#     }
# }
#     if request.method=="GET":
#         try:
#             profile=profile_model.objects.get(user=request.user)
#             user_data=UserSerializer(request.user).data
#             profile_data=profile_serializer(profile).data
#             response_data={
#                 **user_data,
#                 **profile_data
#             }
#             return Response({
#                 "exists":True,
#                 'profile':response_data
#             })
#         except profile_model.DoesNotExist:
#             user_data=UserSerializer(request.user).data
#             profile_data=empty_profile_data[role]
#             response_data={
#                 **user_data,
#                 **profile_data
#             }
#             return Response({
#                  "exists":False,
#                  'profile':response_data
#             })
#     if request.method == "POST":
#           # ✅ YEH 3 LINES ADD KAREIN (Crash rokne ke liye)
#         if profile_model.objects.filter(user=request.user).exists():
#             return Response({"detail": "Profile already exists. Please update via PATCH."}, status=400)

#         user_serializer = UserSerializer(
#         request.user,
#         data=request.data,
#         partial=True
#     )

#         profile_serializer_instance = profile_serializer(
#         data=request.data
#     )

#         user_serializer.is_valid(raise_exception=True)
#         profile_serializer_instance.is_valid(raise_exception=True)

#         user_serializer.save()

#         profile = profile_model.objects.create(
#         user=request.user,
#         **profile_serializer_instance.validated_data
#     )

#         return Response({
#         "exists": True,
#         "profile": {
#             **UserSerializer(request.user).data,
#             **profile_serializer(profile).data
#         }
#         }, status=201)
#     if request.method == 'PATCH':
#         profile=profile_model.objects.get(user=request.user)
#         user_serializer=UserSerializer(
#             request.user,
#             data=request.data,
#             partial=True
#         )
#         profile_serializer_instance = profile_serializer(
#                 profile,
#                 data=request.data,
#                 partial=True
#             )
#         user_serializer.is_valid(raise_exception=True)
#         profile_serializer_instance.is_valid(raise_exception=True)
#         user_serializer.save()
#         profile_serializer_instance.save()
#         return Response(
#             {
#             'exists':True,
#             'profile':{
#             **UserSerializer(request.user).data,
#             **profile_serializer(profile).data
#             }
#             }
#         )

    





# admin works

# @api_view(['GET'])
# @permission_classes([IsAdminUser]) # Sirf Admin access kar sakta hai
# def admin_dashboard_stats(request):
#     # Data count karein
#     total_donors = User.objects.filter(roles__name='Donor').count()
#     total_receivers = User.objects.filter(roles__name='Receiver').count()
#     active_riders = RiderProfile.objects.filter(approval_status='APPROVED').count()
#     pending_riders = RiderProfile.objects.filter(approval_status='PENDING').count()

#     return Response({
#         "total_donors": total_donors,
#         "total_receivers": total_receivers,
#         "active_riders": active_riders,
#         "pending_riders": pending_riders,
#     })


#Admin dashboard stats, riders, users, listings, deliveries ke liye views neeche diye gaye hain. Ye sirf admin access kar sakta hai.
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_dashboard_stats(request):
    # 1. Users & Roles (distinct() duplicate count se bachata hai)
    total_users = User.objects.count()
    active_users = User.objects.filter(is_active=True).count()
    blocked_users = User.objects.filter(is_active=False).count()

    total_donors = User.objects.filter(roles__name='Donor').distinct().count()
    total_receivers = User.objects.filter(roles__name='Receiver').distinct().count()

    # 2. Riders
    active_riders = RiderProfile.objects.filter(approval_status='APPROVED').count()
    pending_riders = RiderProfile.objects.filter(approval_status='PENDING').count()
    rejected_riders = RiderProfile.objects.filter(approval_status='REJECTED').count()

    # 3. Food Listings
    total_listings = FoodListing.objects.count()
    available_listings = FoodListing.objects.filter(status='available').count()
    claimed_listings = FoodListing.objects.filter(status='claimed').count()
    completed_listings = FoodListing.objects.filter(status='completed').count()

    # 4. Donations / Claims
    total_donations = Donation.objects.count()

    # 5. Deliveries (safe check)
    total_deliveries = 0
    unassigned_deliveries = 0
    in_progress_deliveries = 0
    completed_deliveries = 0
    cancelled_deliveries = 0

    if Delivery is not None:
        total_deliveries = Delivery.objects.count()
        unassigned_deliveries = Delivery.objects.filter(status__iexact='UnAssigned').count()
        in_progress_deliveries = Delivery.objects.filter(
            status__in=['Assigned', 'assigned', 'PickedUp', 'InTransit', 'pickedup', 'intransit']
        ).count()
        completed_deliveries = Delivery.objects.filter(
            status__in=['Delivered', 'delivered', 'Completed', 'completed']
        ).count()
        cancelled_deliveries = Delivery.objects.filter(
            status__in=['Cancelled', 'cancelled']
        ).count()

    # 6. Feedback & Contact
    total_feedbacks = Feedback.objects.count()
    avg_rating_raw = Feedback.objects.aggregate(avg=Avg('rating'))['avg']
    avg_rating = round(avg_rating_raw, 1) if avg_rating_raw is not None else 0

    total_contacts = ContactMessage.objects.count()
    unresolved_contacts = ContactMessage.objects.filter(is_resolved=False).count()

    # # 7. Recent Activity (Dashboard preview ke liye)
    # recent_listings = []
    # for item in FoodListing.objects.select_related('donor').order_by('-id')[:5]:
    #     recent_listings.append({
    #         "id": item.id,
    #         "food_name": item.food_name,
    #         "food_type": item.food_type,
    #         "quantity": item.quantity,
    #         "quantity_unit": item.quantity_unit or "kg",
    #         "donor": item.donor.username if item.donor else "—",
    #         "status": item.status,
    #         "created_at": item.created_at.strftime("%Y-%m-%d %H:%M") if item.created_at else "",
    #     })


        # 7. Recent Activity (Dashboard preview ke liye)
    recent_listings = []
    for item in FoodListing.objects.select_related('donor').order_by('-id')[:5]:
        img_url = ""
        if item.image:
            try:
                img_url = request.build_absolute_uri(item.image.url).replace("http://", "https://")
            except ValueError:
                img_url = ""
        recent_listings.append({
            "id": item.id,
            "food_name": item.food_name,
            "food_type": item.food_type,
            "quantity": item.quantity,
            "quantity_unit": item.quantity_unit or "kg",
            "donor": item.donor.username if item.donor else "—",
            "status": item.status,
            "image": img_url,
            "created_at": item.created_at.strftime("%Y-%m-%d %H:%M") if item.created_at else "",
        })

    recent_deliveries = []
    if Delivery is not None:
        for d in Delivery.objects.select_related('donation__food', 'donation__receiver', 'rider').order_by('-id')[:5]:
            food = getattr(d.donation, 'food', None) if getattr(d, 'donation', None) else None
            receiver = getattr(d.donation, 'receiver', None) if getattr(d, 'donation', None) else None
            recent_deliveries.append({
                "id": d.id,
                "food_item": getattr(food, 'food_name', 'Unknown'),
                "receiver": receiver.username if receiver else "—",
                "rider": d.rider.username if getattr(d, 'rider', None) else "Not Assigned",
                "status": getattr(d, 'status', 'UnAssigned'),
            })

    recent_riders = []
    for r in RiderProfile.objects.select_related('user').order_by('-id')[:5]:
        recent_riders.append({
            "id": r.id,
            "username": r.user.username,
            "email": r.user.email,
            "vehicle_type": r.vehicle_type,
            "vehicle_number": r.vehicle_number,
            "status": r.approval_status,
        })

    recent_contacts = []
    for c in ContactMessage.objects.order_by('-id')[:5]:
        recent_contacts.append({
            "id": c.id,
            "name": c.name,
            "email": c.email,
            "category": c.category,
            "subject": c.subject or "—",
            "is_resolved": c.is_resolved,
            "created_at": c.created_at.strftime("%Y-%m-%d %H:%M") if c.created_at else "",
        })

    return Response({
        # Users
        "total_users": total_users,
        "active_users": active_users,
        "blocked_users": blocked_users,
        # Roles
        "total_donors": total_donors,
        "total_receivers": total_receivers,
        "active_riders": active_riders,
        "pending_riders": pending_riders,
        "rejected_riders": rejected_riders,
        # Listings
        "total_listings": total_listings,
        "available_listings": available_listings,
        "claimed_listings": claimed_listings,
        "completed_listings": completed_listings,
        # Donations & Deliveries
        "total_donations": total_donations,
        "total_deliveries": total_deliveries,
        "unassigned_deliveries": unassigned_deliveries,
        "in_progress_deliveries": in_progress_deliveries,
        "completed_deliveries": completed_deliveries,
        "cancelled_deliveries": cancelled_deliveries,
        # Feedback & Contacts
        "total_feedbacks": total_feedbacks,
        "avg_rating": avg_rating,
        "total_contacts": total_contacts,
        "unresolved_contacts": unresolved_contacts,
        # Recent
        "recent_listings": recent_listings,
        "recent_deliveries": recent_deliveries,
        "recent_riders": recent_riders,
        "recent_contacts": recent_contacts,
    })





























# # 1. Saare Riders ki list nikalne ke liye
# @api_view(['GET'])
# @permission_classes([IsAdminUser])
# def admin_get_riders(request):
#     # Hum har rider ke sath uske user ki details bhi bhejenge
#     riders = RiderProfile.objects.all().order_by('-id')
    
#     data = []
#     for rider in riders:
#         data.append({
#             "id": rider.id,
#             "username": rider.user.username,
#             "email": rider.user.email,
#             "vehicle_type": rider.vehicle_type,
#             "vehicle_number": rider.vehicle_number,
#             "status": rider.approval_status,
#         })
#     return Response(data)

# # 2. Rider ka status update karne ke liye (Approve/Reject)
# @api_view(['PATCH'])
# @permission_classes([IsAdminUser])
# def admin_update_rider_status(request, rider_id):
#     try:
#         rider = RiderProfile.objects.get(id=rider_id)
#         new_status = request.data.get('status')
        
#         if new_status in ['APPROVED', 'REJECTED', 'PENDING']:
#             rider.approval_status = new_status
#             rider.save()
#             return Response({"message": f"Rider status updated to {new_status}"})
#         return Response({"error": "Invalid status"}, status=400)
#     except RiderProfile.DoesNotExist:
#         return Response({"error": "Rider not found"}, status=404)




# 1. Saare Riders ki list nikalne ke liye (Full Details ke sath)
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_get_riders(request):
    riders = RiderProfile.objects.select_related('user').all().order_by('-id')
    data = []
    for rider in riders:
        data.append({
            "id": rider.id,
            "user_id": rider.user.id,
            "username": rider.user.username,
            "email": rider.user.email,
            "phone": getattr(rider.user, "phone", ""),
             # ⬇️ YAHAN ADD KAREIN
            "latitude": rider.user.latitude,
            "longitude": rider.user.longitude,
            # ⬆️ YAHAN TAK
            "vehicle_type": rider.vehicle_type,
            "vehicle_number": rider.vehicle_number,
            "availability": rider.availability,
            "status": rider.approval_status,
            "admin_remarks": rider.admin_remarks or "",
        })
    return Response(data)


# 2. Naya Rider Profile banane ke liye (Admin Add Rider Profile)
@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_create_rider(request):
    user_id = request.data.get('user')
    vehicle_type = request.data.get('vehicle_type')
    vehicle_number = request.data.get('vehicle_number')
    availability = request.data.get('availability', False)
    approval_status = request.data.get('approval_status', 'PENDING')
    admin_remarks = request.data.get('admin_remarks', '')

    if not user_id or not vehicle_type or not vehicle_number:
        return Response({"error": "User, vehicle type and vehicle number are required."}, status=400)

    if RiderProfile.objects.filter(user_id=user_id).exists():
        return Response({"error": "Rider profile already exists for this user."}, status=400)

    if RiderProfile.objects.filter(vehicle_number__iexact=vehicle_number).exists():
        return Response({"error": "This vehicle number is already registered."}, status=400)

    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"error": "Selected user not found."}, status=404)

    rider = RiderProfile.objects.create(
        user=user,
        vehicle_type=vehicle_type,
        vehicle_number=vehicle_number,
        availability=availability,
        approval_status=approval_status,
        admin_remarks=admin_remarks
    )

    return Response({
        "message": "Rider profile created successfully.",
        "id": rider.id
    }, status=201)


# 3. Rider Profile Edit / Status Update (Approve/Reject + Remarks + Vehicle)
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def admin_update_rider_status(request, rider_id):
    try:
        rider = RiderProfile.objects.get(id=rider_id)
    except RiderProfile.DoesNotExist:
        return Response({"error": "Rider not found"}, status=404)

    if 'status' in request.data or 'approval_status' in request.data:
        new_status = request.data.get('status') or request.data.get('approval_status')
        if new_status in ['APPROVED', 'REJECTED', 'PENDING']:
            rider.approval_status = new_status
        else:
            return Response({"error": "Invalid status"}, status=400)

    if 'vehicle_type' in request.data:
        rider.vehicle_type = request.data.get('vehicle_type')

    if 'vehicle_number' in request.data:
        new_num = request.data.get('vehicle_number')
        if RiderProfile.objects.filter(vehicle_number__iexact=new_num).exclude(id=rider.id).exists():
            return Response({"error": "Vehicle number already in use."}, status=400)
        rider.vehicle_number = new_num

    if 'availability' in request.data:
        rider.availability = bool(request.data.get('availability'))

    if 'admin_remarks' in request.data:
        rider.admin_remarks = request.data.get('admin_remarks')

    rider.save()
    return Response({
        "message": "Rider profile updated successfully.",
        "status": rider.approval_status,
        "admin_remarks": rider.admin_remarks or ""
    })


# 4. Rider Profile Delete karne ke liye
@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def admin_delete_rider(request, rider_id):
    try:
        rider = RiderProfile.objects.get(id=rider_id)
        rider.delete()
        return Response({"message": "Rider profile deleted."}, status=200)
    except RiderProfile.DoesNotExist:
        return Response({"error": "Rider not found"}, status=404)















#user roles only admin can access these views

# 1. Saare Users ki list (Full Details ke sath)
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_get_users(request):
    users = User.objects.prefetch_related('roles').all().order_by('-id')
    data = []
    for user in users:
        roles = list(user.roles.values_list('name', flat=True))
        if (user.is_staff or user.is_superuser) and "Admin" not in roles:
            roles.insert(0, "Admin")

        data.append({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "first_name": user.first_name or "",
            "last_name": user.last_name or "",
            "phone": getattr(user, "phone", "") or "",
            "address": getattr(user, "address", "") or "",
            "is_active": user.is_active,
            "is_staff": user.is_staff,
            "is_superuser": user.is_superuser,
            "roles": roles,
            "date_joined": user.date_joined.strftime("%Y-%m-%d %H:%M") if user.date_joined else "",
            "last_login": user.last_login.strftime("%Y-%m-%d %H:%M") if user.last_login else "Never",
        })
    return Response(data)


# 2. Naya User Create karein
@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_create_user(request):
    username = (request.data.get('username') or '').strip()
    email = (request.data.get('email') or '').strip()
    password = request.data.get('password') or ''
    first_name = request.data.get('first_name', '')
    last_name = request.data.get('last_name', '')
    phone = request.data.get('phone', '')
    address = request.data.get('address', '')
    is_active = request.data.get('is_active', True)
    is_staff = request.data.get('is_staff', False)
    roles = request.data.get('roles', [])

    if not username or not email or not password:
        return Response({"error": "Username, email and password are required."}, status=400)

    if User.objects.filter(username__iexact=username).exists():
        return Response({"error": "Username already exists."}, status=400)

    if User.objects.filter(email__iexact=email).exists():
        return Response({"error": "Email already exists."}, status=400)

    try:
        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            phone=phone,
            address=address,
            is_active=bool(is_active),
            is_staff=bool(is_staff),
        )

        # Roles assign karein
        if isinstance(roles, list):
            for role_name in roles:
                if role_name and role_name != "Admin":
                    role_obj, _ = Role.objects.get_or_create(name=role_name)
                    user.roles.add(role_obj)

        return Response({"message": "User created successfully.", "id": user.id}, status=201)

    except Exception as e:
        return Response({"error": str(e)}, status=400)


# 3. User Update / Block-Unblock / Roles Change
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def admin_update_user(request, user_id):
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    # Khud ko block ya delete nahi kar sakta
    if user.id == request.user.id and request.data.get('is_active') is False:
        return Response({"error": "You cannot block your own account."}, status=400)

    if 'username' in request.data:
        new_username = (request.data.get('username') or '').strip()
        if User.objects.filter(username__iexact=new_username).exclude(id=user.id).exists():
            return Response({"error": "Username already in use."}, status=400)
        user.username = new_username

    if 'email' in request.data:
        new_email = (request.data.get('email') or '').strip()
        if User.objects.filter(email__iexact=new_email).exclude(id=user.id).exists():
            return Response({"error": "Email already in use."}, status=400)
        user.email = new_email

    if 'first_name' in request.data:
        user.first_name = request.data.get('first_name', '')
    if 'last_name' in request.data:
        user.last_name = request.data.get('last_name', '')
    if 'phone' in request.data:
        user.phone = request.data.get('phone', '')
    if 'address' in request.data:
        user.address = request.data.get('address', '')
    if 'is_active' in request.data:
        user.is_active = bool(request.data.get('is_active'))
    if 'is_staff' in request.data:
        user.is_staff = bool(request.data.get('is_staff'))
    if 'is_superuser' in request.data:
        user.is_superuser = bool(request.data.get('is_superuser'))

    # Agar naya password diya gaya hai to update karein
    new_password = request.data.get('password')
    if new_password:
        user.set_password(new_password)

    user.save()

    # Roles update
    if 'roles' in request.data and isinstance(request.data.get('roles'), list):
        user.roles.clear()
        for role_name in request.data.get('roles'):
            if role_name and role_name != "Admin":
                role_obj, _ = Role.objects.get_or_create(name=role_name)
                user.roles.add(role_obj)

    return Response({"message": "User updated successfully."})


# 4. User Delete karein
@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def admin_delete_user(request, user_id):
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    if user.id == request.user.id:
        return Response({"error": "You cannot delete your own account."}, status=400)

    user.delete()
    return Response({"message": "User deleted successfully."}, status=200)


























#food listings and deliveries only admin can access these views


# 1. Saari Food Listings ki list (Full Details ke sath)
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_get_listings(request):
    listings = FoodListing.objects.select_related('donor').all().order_by('-id')
    data = []
    for item in listings:
        image_url = ""
        if item.image:
            try:
                image_url = request.build_absolute_uri(item.image.url).replace("http://", "https://")
            except ValueError:
                image_url = ""

        data.append({
            "id": item.id,
            "food_name": item.food_name,
            "food_type": item.food_type,
            "description": item.description or "",
            "quantity": item.quantity,
            "quantity_unit": item.quantity_unit or "kg",
            "address": item.address or "",

             # ⬇️ YAHAN ADD KAREIN (2 lines)
            "latitude": item.latitude,
            "longitude": item.longitude,

            
            "pickup_time": item.pickup_time.isoformat() if item.pickup_time else None,
            "expiration_date": item.expiration_date.isoformat() if item.expiration_date else None,
            "image": image_url,
            "status": item.status,
            "donor_id": item.donor.id,
            "donor": item.donor.username,
            "created_at": item.created_at.strftime("%Y-%m-%d %H:%M") if item.created_at else "",
        })
    return Response(data)


# 2. Naya Food Listing Create karein (Admin Add Food Listing)
@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_create_listing(request):
    food_name = (request.data.get('food_name') or '').strip()
    food_type = (request.data.get('food_type') or '').strip()
    description = request.data.get('description', '')
    quantity = request.data.get('quantity')
    quantity_unit = request.data.get('quantity_unit', 'kg')
    address = (request.data.get('address') or '').strip()
    pickup_time = request.data.get('pickup_time')
    expiration_date = request.data.get('expiration_date')
    status_val = request.data.get('status', 'available')
    donor_id = request.data.get('donor')
    image = request.FILES.get('image')
     # ⬇️ YAHAN ADD KAREIN (Lat/Lng validation block)
    latitude = request.data.get('latitude')
    longitude = request.data.get('longitude')

    lat_val = None
    lng_val = None
    if latitude not in (None, ''):
        try:
            lat_val = float(latitude)
            if not (-90 <= lat_val <= 90):
                return Response({"error": "Latitude must be between -90 and 90."}, status=400)
        except (TypeError, ValueError):
            return Response({"error": "Invalid latitude."}, status=400)

    if longitude not in (None, ''):
        try:
            lng_val = float(longitude)
            if not (-180 <= lng_val <= 180):
                return Response({"error": "Longitude must be between -180 and 180."}, status=400)
        except (TypeError, ValueError):
            return Response({"error": "Invalid longitude."}, status=400)
    # ⬆️ YAHAN TAK

    if not food_name or not food_type or not address or not pickup_time or not expiration_date or not donor_id:
        return Response({"error": "Food name, type, address, pickup/expiration time and donor are required."}, status=400)

    if status_val not in ['available', 'claimed', 'completed']:
        return Response({"error": "Invalid status value."}, status=400)

    try:
        quantity_int = int(quantity)
        if quantity_int <= 0:
            raise ValueError
    except (TypeError, ValueError):
        return Response({"error": "Quantity must be a positive number."}, status=400)

    try:
        donor = User.objects.get(id=donor_id)
    except User.DoesNotExist:
        return Response({"error": "Selected donor not found."}, status=404)

    listing = FoodListing.objects.create(
        food_name=food_name,
        food_type=food_type,
        description=description,
        quantity=quantity_int,
        quantity_unit=quantity_unit,
        address=address,
         # ⬇️ YAHAN ADD KAREIN (2 lines)
        latitude=lat_val,
        longitude=lng_val,
        # ⬆️ YAHAN TAK
        pickup_time=pickup_time,
        expiration_date=expiration_date,
        status=status_val,
        donor=donor,
        image=image if image else None

    )

    return Response({
        "message": "Food listing created successfully.",
        "id": listing.id
    }, status=201)


# 3. Food Listing Update karein (Edit / Status Change)
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def admin_update_listing(request, listing_id):
    try:
        listing = FoodListing.objects.get(id=listing_id)
    except FoodListing.DoesNotExist:
        return Response({"error": "Food listing not found"}, status=404)

    if 'food_name' in request.data:
        listing.food_name = request.data.get('food_name')
    if 'food_type' in request.data:
        listing.food_type = request.data.get('food_type')
    if 'description' in request.data:
        listing.description = request.data.get('description')
    if 'quantity' in request.data:
        try:
            q = int(request.data.get('quantity'))
            if q <= 0:
                raise ValueError
            listing.quantity = q
        except (TypeError, ValueError):
            return Response({"error": "Quantity must be a positive number."}, status=400)
    if 'quantity_unit' in request.data:
        listing.quantity_unit = request.data.get('quantity_unit')
    if 'address' in request.data:
        listing.address = request.data.get('address')
     # ⬇️ YAHAN ADD KAREIN (Lat/Lng update block)
    if 'latitude' in request.data:
        val = request.data.get('latitude')
        if val in (None, ''):
            listing.latitude = None
        else:
            try:
                f = float(val)
                if not (-90 <= f <= 90):
                    return Response({"error": "Latitude must be between -90 and 90."}, status=400)
                listing.latitude = f
            except (TypeError, ValueError):
                return Response({"error": "Invalid latitude."}, status=400)

    if 'longitude' in request.data:
        val = request.data.get('longitude')
        if val in (None, ''):
            listing.longitude = None
        else:
            try:
                f = float(val)
                if not (-180 <= f <= 180):
                    return Response({"error": "Longitude must be between -180 and 180."}, status=400)
                listing.longitude = f
            except (TypeError, ValueError):
                return Response({"error": "Invalid longitude."}, status=400)
    # ⬆️ YAHAN TAK
    if 'pickup_time' in request.data and request.data.get('pickup_time'):
        listing.pickup_time = request.data.get('pickup_time')
    if 'expiration_date' in request.data and request.data.get('expiration_date'):
        listing.expiration_date = request.data.get('expiration_date')
    if 'status' in request.data:
        st = request.data.get('status')
        if st in ['available', 'claimed', 'completed']:
            listing.status = st
        else:
            return Response({"error": "Invalid status value."}, status=400)
    if 'donor' in request.data and request.data.get('donor'):
        try:
            listing.donor = User.objects.get(id=request.data.get('donor'))
        except User.DoesNotExist:
            return Response({"error": "Selected donor not found."}, status=404)

    if 'image' in request.FILES:
        listing.image = request.FILES.get('image')

    listing.save()

    return Response({
        "message": "Food listing updated successfully.",
        "status": listing.status
    })


# 4. Food Listing Delete karein
@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def admin_delete_listing(request, listing_id):
    try:
        listing = FoodListing.objects.get(id=listing_id)
        listing.delete()
        return Response({"message": "Food listing deleted successfully."}, status=200)
    except FoodListing.DoesNotExist:
        return Response({"error": "Food listing not found"}, status=404)


















#delivery models only admin can access these views

# 1. Saari Deliveries ki list (Full Details ke sath)
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_get_deliveries(request):
    if Delivery is None:
        return Response({"error": "Delivery model not found"}, status=500)

    deliveries = Delivery.objects.select_related(
        'donation', 'donation__food', 'donation__receiver', 'rider'
    ).all().order_by('-id')

    data = []
    for d in deliveries:
        donation = getattr(d, 'donation', None)
        food = getattr(donation, 'food', None) if donation else None
        receiver = getattr(donation, 'receiver', None) if donation else None
        rider = getattr(d, 'rider', None)

        delivery_time = getattr(d, 'delivery_time', None)
        data.append({
            "id": d.id,
            "donation_id": donation.id if donation else None,
            "food_item": getattr(food, 'food_name', None) or getattr(food, 'food_type', "Unknown Food"),
            "food_type": getattr(food, 'food_type', "") if food else "",
            "donor": food.donor.username if (food and hasattr(food, 'donor') and food.donor) else "—",
            "receiver": receiver.username if receiver else "—",
            "receiver_address": getattr(receiver, 'address', '') if receiver else "",
            "rider_id": rider.id if rider else None,
            "rider": rider.username if rider else "Not Assigned",
            "status": getattr(d, 'status', 'UnAssigned'),
            "delivery_time": delivery_time.isoformat() if delivery_time else None,
            "cancellation_reason": getattr(d, 'cancellation_reason', '') or "",
            "food_location": getattr(d, 'food_location', '') or (getattr(food, 'address', '') if food else ""),
            # ⬇️ YAHAN ADD KAREIN (7 lines)
            "pickup_latitude": food.latitude if food else None,
            "pickup_longitude": food.longitude if food else None,
            "receiver_latitude": receiver.latitude if receiver else None,
            "receiver_longitude": receiver.longitude if receiver else None,
            "rider_latitude": getattr(d, "rider_latitude", None),
            "rider_longitude": getattr(d, "rider_longitude", None),
            "location_updated_at": d.location_updated_at.isoformat() if getattr(d, "location_updated_at", None) else None,
            # ⬆️ YAHAN TAK
        })
    return Response(data)


# 2. Naya Delivery Create karein (Admin Add Delivery)
@api_view(['POST'])
@permission_classes([IsAdminUser])
def admin_create_delivery(request):
    if Delivery is None:
        return Response({"error": "Delivery model not found"}, status=500)

    donation_id = request.data.get('donation')
    rider_id = request.data.get('rider')
    status_val = request.data.get('status', 'UnAssigned')
    delivery_time = request.data.get('delivery_time')
    cancellation_reason = request.data.get('cancellation_reason', '')
    food_location = request.data.get('food_location', '')

    if not donation_id:
        return Response({"error": "Donation is required."}, status=400)

    try:
        donation = Donation.objects.get(id=donation_id)
    except Donation.DoesNotExist:
        return Response({"error": "Selected donation not found."}, status=404)

    rider = None
    if rider_id:
        try:
            rider = User.objects.get(id=rider_id)
        except User.DoesNotExist:
            return Response({"error": "Selected rider not found."}, status=404)

    delivery = Delivery.objects.create(
        donation=donation,
        rider=rider,
        status=status_val,
        delivery_time=delivery_time if delivery_time else None,
        cancellation_reason=cancellation_reason,
        food_location=food_location,
    )

    return Response({
        "message": "Delivery created successfully.",
        "id": delivery.id
    }, status=201)


# 3. Delivery Update karein (Edit / Status Change / Assign Rider)
@api_view(['PATCH'])
@permission_classes([IsAdminUser])
def admin_update_delivery(request, delivery_id):
    if Delivery is None:
        return Response({"error": "Delivery model not found"}, status=500)

    try:
        delivery = Delivery.objects.get(id=delivery_id)
    except Delivery.DoesNotExist:
        return Response({"error": "Delivery not found"}, status=404)

    if 'donation' in request.data and request.data.get('donation'):
        try:
            delivery.donation = Donation.objects.get(id=request.data.get('donation'))
        except Donation.DoesNotExist:
            return Response({"error": "Donation not found."}, status=404)

    if 'rider' in request.data:
        rider_val = request.data.get('rider')
        if rider_val:
            try:
                delivery.rider = User.objects.get(id=rider_val)
            except User.DoesNotExist:
                return Response({"error": "Rider not found."}, status=404)
        else:
            delivery.rider = None

    if 'status' in request.data:
        delivery.status = request.data.get('status')

    if 'delivery_time' in request.data:
        delivery.delivery_time = request.data.get('delivery_time') or None

    if 'cancellation_reason' in request.data:
        delivery.cancellation_reason = request.data.get('cancellation_reason')

    if 'food_location' in request.data:
        delivery.food_location = request.data.get('food_location')

    delivery.save()
    return Response({
        "message": "Delivery updated successfully.",
        "status": delivery.status
    })


# 4. Delivery Delete karein
@api_view(['DELETE'])
@permission_classes([IsAdminUser])
def admin_delete_delivery(request, delivery_id):
    if Delivery is None:
        return Response({"error": "Delivery model not found"}, status=500)

    try:
        delivery = Delivery.objects.get(id=delivery_id)
        delivery.delete()
        return Response({"message": "Delivery deleted successfully."}, status=200)
    except Delivery.DoesNotExist:
        return Response({"error": "Delivery not found"}, status=404)


# 5. Modal Dropdowns ke liye Donations & Riders Meta
@api_view(['GET'])
@permission_classes([IsAdminUser])
def admin_deliveries_meta(request):
    donations_data = []
    for don in Donation.objects.select_related('food', 'receiver').all().order_by('-id'):
        food = getattr(don, 'food', None)
        receiver = getattr(don, 'receiver', None)
        donations_data.append({
            "id": don.id,
            "label": f"Donation #{don.id} - {getattr(food, 'food_name', 'Food')} (Receiver: {receiver.username if receiver else 'N/A'})"
        })

    riders_data = []
    for rider_prof in RiderProfile.objects.select_related('user').filter(approval_status='APPROVED'):
        riders_data.append({
            "id": rider_prof.user.id,
            "username": rider_prof.user.username,
            "vehicle": f"{rider_prof.vehicle_type} ({rider_prof.vehicle_number})"
        })

    return Response({
        "donations": donations_data,
        "riders": riders_data
    })
















    # ================= ADMIN PROFILE VIEW =================
@api_view(['GET', 'PATCH'])
@permission_classes([IsAdminUser])
def admin_get_update_profile(request):
    user = request.user

    if request.method == 'GET':
        picture_url = ""
        if getattr(user, 'profile_picture', None):
            try:
                picture_url = request.build_absolute_uri(user.profile_picture.url).replace("http://", "https://")
            except ValueError:
                picture_url = ""

        return Response({
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "first_name": user.first_name or "",
            "last_name": user.last_name or "",
            "phone": getattr(user, "phone", "") or "",
            "address": getattr(user, "address", "") or "",
             # ⬇️ YAHAN ADD KAREIN (2 lines)
            "latitude": user.latitude,
            "longitude": user.longitude,
            # ⬆️ YAHAN TAK
            "profile_picture": picture_url,
            "is_staff": user.is_staff,
            "is_superuser": user.is_superuser,
            "date_joined": user.date_joined.strftime("%Y-%m-%d %H:%M") if user.date_joined else "",
            "last_login": user.last_login.strftime("%Y-%m-%d %H:%M") if user.last_login else "Never",
        })

    if request.method == 'PATCH':
        if 'username' in request.data:
            new_username = (request.data.get('username') or '').strip()
            if not new_username:
                return Response({"error": "Username cannot be empty."}, status=400)
            if User.objects.filter(username__iexact=new_username).exclude(id=user.id).exists():
                return Response({"error": "Username already in use."}, status=400)
            user.username = new_username

        if 'email' in request.data:
            new_email = (request.data.get('email') or '').strip()
            if not new_email:
                return Response({"error": "Email cannot be empty."}, status=400)
            if User.objects.filter(email__iexact=new_email).exclude(id=user.id).exists():
                return Response({"error": "Email already in use."}, status=400)
            user.email = new_email

        if 'first_name' in request.data:
            user.first_name = request.data.get('first_name', '')
        if 'last_name' in request.data:
            user.last_name = request.data.get('last_name', '')
        if 'phone' in request.data:
            user.phone = request.data.get('phone', '')
        if 'address' in request.data:
            user.address = request.data.get('address', '')

         # ⬇️ YAHAN ADD KAREIN
        if 'latitude' in request.data:
            val = request.data.get('latitude')
            if val in (None, ''):
                user.latitude = None
            else:
                try:
                    user.latitude = float(val)
                except (TypeError, ValueError):
                    return Response({"error": "Invalid latitude."}, status=400)

        if 'longitude' in request.data:
            val = request.data.get('longitude')
            if val in (None, ''):
                user.longitude = None
            else:
                try:
                    user.longitude = float(val)
                except (TypeError, ValueError):
                    return Response({"error": "Invalid longitude."}, status=400)
        # ⬆️ YAHAN TAK

        # Password change (agar diya gaya ho)
        new_password = request.data.get('password')
        if new_password:
            if len(new_password) < 6:
                return Response({"error": "Password must be at least 6 characters."}, status=400)
            user.set_password(new_password)

        # Profile picture upload
        if 'profile_picture' in request.FILES:
            user.profile_picture = request.FILES.get('profile_picture')

        user.save()

        picture_url = ""
        if getattr(user, 'profile_picture', None):
            try:
                picture_url = request.build_absolute_uri(user.profile_picture.url).replace("http://", "https://")
            except ValueError:
                picture_url = ""

        return Response({
            "message": "Admin profile updated successfully.",
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "first_name": user.first_name or "",
                "last_name": user.last_name or "",
                "phone": getattr(user, "phone", "") or "",
                "address": getattr(user, "address", "") or "",

                 # ⬇️ YAHAN ADD KAREIN
                "latitude": user.latitude,
                "longitude": user.longitude,
                # ⬆️ YAHAN TAK
                "profile_picture": picture_url,
            }
        }, status=200)



