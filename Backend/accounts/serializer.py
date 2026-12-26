from rest_framework import serializers
from .models import User, Role,DonorProfile,RiderProfile,ReceiverProfile
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(write_only=True)

    role = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'role']

    def create(self, validated_data):
        role_name = validated_data.pop('role')

        if role_name.lower() == 'admin':
            raise serializers.ValidationError(
                {'role': 'Admin registration is not allowed.'}
            )

        try:
            role = Role.objects.get(name__iexact=role_name)
        except Role.DoesNotExist:
            raise serializers.ValidationError(
                {'role': 'Invalid role.'}
            )

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )

        user.roles.add(role)

        return user
class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'phone',
            'address',
            'profile_picture',
            'latitude', 'longitude']

# class LoginSerializer(serializers.Serializer):
#     email = serializers.EmailField()
#     password = serializers.CharField(write_only=True)
#     def validate(self,attrs):
#         email=attrs["email"]
#         password=attrs["password"]
#         user=authenticate(
           
#             email=email,password=password)
#         if not user:
#             raise serializers.ValidationError(
#                 "Invalid email or password."
#             )
#         # ✅ Asal fix: email se user nikala, phir username ke sath authenticate kiya
#         user = authenticate(username=user_obj.username, password=password)

#         if not user:
#             raise serializers.ValidationError("Invalid email or password.")

#         refresh = RefreshToken.for_user(user)
#         roles = user.roles.values_list("name", flat=True)
#          # ✅ YEH 3 LINES ADD KAREIN (Admin check ke liye)
#         roles_list = list(roles)
#         if user.is_staff or user.is_superuser:
#             if "Admin" not in roles_list:
#                 roles_list.insert(0, "Admin")
#         attrs["user"] = user
#         attrs["roles"] = roles_list
#         attrs["refresh"] = str(refresh)
#         attrs["access"] = str(refresh.access_token)
#         return attrs
class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs["email"].strip()
        password = attrs["password"]

        user_obj = User.objects.filter(email__iexact=email).first()
        if not user_obj:
            raise serializers.ValidationError("Invalid email or password.")

        user = authenticate(username=user_obj.username, password=password)
        if not user:
            raise serializers.ValidationError("Invalid email or password.")

        refresh = RefreshToken.for_user(user)
        roles_list = list(user.roles.values_list("name", flat=True))
        if user.is_staff or user.is_superuser:
            if "Admin" not in roles_list:
                roles_list.insert(0, "Admin")

        attrs["user"] = user
        attrs["roles"] = roles_list
        attrs["refresh"] = str(refresh)
        attrs["access"] = str(refresh.access_token)
        return attrs
class DonorProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = DonorProfile
        fields = [
            'organization',
            'organization_address',
        ]
# class RiderProfileSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = RiderProfile
#         fields = [
#             'vehicle_type',
#             'vehicle_number',
#             'availability',
#         ]

class RiderProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = RiderProfile
        fields = ['id', 'user', 'vehicle_type', 'vehicle_number', 'availability', 'approval_status', 'admin_remarks']
        read_only_fields = ['user', 'approval_status', 'admin_remarks'] # Status admin change karega, user nahi

class ReceiverProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReceiverProfile
        fields = []