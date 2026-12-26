from rest_framework import serializers
from .models import Delivery

# class DeliverySerializer(serializers.ModelSerializer):
#     # ✅ Donation ke andar se zaroori details nikalne ke liye
#     food_name = serializers.CharField(source='donation.food.food_name', read_only=True)
#     donor_name = serializers.CharField(source='donation.food.donor.username', read_only=True)
#     receiver_name = serializers.CharField(source='donation.receiver.username', read_only=True)
#     pickup_address = serializers.CharField(source='donation.food.address', read_only=True)
#     receiver_address = serializers.CharField(source='donation.receiver.address', read_only=True)

#     class Meta:
#         model = Delivery
#         fields = [
#             'id', 
#             'donation', 
#             'food_name', 
#             'donor_name', 
#             'receiver_name', 
#             'pickup_address', 
#             'receiver_address',
#             'rider', 
#             'status', 
#             'created_at', 
#             'delivery_time', 
#             'food_location'
#         ]
#         # Rider aur status user khud change nahi kar sakta (Backend handle karega)
#         read_only_fields = ['id', 'rider', 'created_at', 'delivery_time']





class DeliverySerializer(serializers.ModelSerializer):
    # ✅ Donation ke andar se zaroori details
    food_name = serializers.CharField(source='donation.food.food_name', read_only=True)
    food_type = serializers.CharField(source='donation.food.food_type', read_only=True)
    donor_name = serializers.CharField(source='donation.food.donor.username', read_only=True)
    receiver_name = serializers.CharField(source='donation.receiver.username', read_only=True)
    pickup_address = serializers.CharField(source='donation.food.address', read_only=True)
    receiver_address = serializers.CharField(source='donation.receiver.address', read_only=True)

    # ✅ Pickup & Drop coordinates (Map markers ke liye)
    pickup_latitude = serializers.FloatField(source='donation.food.latitude', read_only=True, allow_null=True)
    pickup_longitude = serializers.FloatField(source='donation.food.longitude', read_only=True, allow_null=True)
    receiver_latitude = serializers.FloatField(source='donation.receiver.latitude', read_only=True, allow_null=True)
    receiver_longitude = serializers.FloatField(source='donation.receiver.longitude', read_only=True, allow_null=True)

    # ✅ Rider details (display ke liye)
    rider_username = serializers.CharField(source='rider.username', read_only=True, allow_null=True)
    rider_phone = serializers.CharField(source='rider.phone', read_only=True, allow_null=True)

    class Meta:
        model = Delivery
        fields = [
            'id',
            'donation',
            'food_name',
            'food_type',
            'donor_name',
            'receiver_name',
            'pickup_address',
            'receiver_address',
            'pickup_latitude',
            'pickup_longitude',
            'receiver_latitude',
            'receiver_longitude',
            'rider',
            'rider_username',
            'rider_phone',
            'status',
            'created_at',
            'delivery_time',
            'cancellation_reason',
            'food_location',
            # ✅ Rider live location fields
            'rider_latitude',
            'rider_longitude',
            'location_updated_at',
        ]
        # Rider aur status ko direct general PATCH se change hone se bachayein
        read_only_fields = [
            'id',
            'rider',
            'created_at',
            'delivery_time',
            'rider_latitude',
            'rider_longitude',
            'location_updated_at',
        ]