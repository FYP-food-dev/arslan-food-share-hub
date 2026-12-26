from rest_framework import serializers
from django.utils import timezone
from .models import Feedback, FoodListing, Notification,Donation


from django.utils import timezone

class FoodListingSerializer(serializers.ModelSerializer):
    donor_name = serializers.CharField(source='donor.username', read_only=True)
    donor_email = serializers.CharField(source='donor.email', read_only=True)
    donor_username = serializers.ReadOnlyField(source='donor.username')

    class Meta:
        model = FoodListing
        fields = [
            'id',
            'donor',
            'donor_name',
            'donor_email',
            'donor_username',
            'food_name',
            'food_type',
            'description',
            'quantity',
            'quantity_unit',
            'address',
            'latitude',
            'longitude',
            'pickup_time',
            'image',
            'expiration_date',
            'status',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'donor', 'status', 'created_at', 'updated_at']

    # ✅ Image ko writable rakhein aur response mein full HTTPS URL return karein
    def to_representation(self, instance):
        rep = super().to_representation(instance)
        request = self.context.get('request')
        if instance.image:
            try:
                url = instance.image.url
                if request:
                    url = request.build_absolute_uri(url)
                rep['image'] = url.replace("http://", "https://")
            except ValueError:
                rep['image'] = ""
        else:
            rep['image'] = ""
        return rep

    # ✅ Location validations
    def validate_latitude(self, value):
        if value is not None and not (-90 <= value <= 90):
            raise serializers.ValidationError("Latitude must be between -90 and 90.")
        return value

    def validate_longitude(self, value):
        if value is not None and not (-180 <= value <= 180):
            raise serializers.ValidationError("Longitude must be between -180 and 180.")
        return value

    # ✅ Purani validations barqarar
    def validate_quantity(self, value):
        if value <= 0:
            raise serializers.ValidationError("Quantity must be greater than 0.")
        return value

    def validate_pickup_time(self, value):
        if value < timezone.now():
            raise serializers.ValidationError("Pickup time cannot be in the past.")
        return value

    def validate_expiration_date(self, value):
        if value < timezone.now():
            raise serializers.ValidationError("Expiration date cannot be in the past.")
        return value

    def validate(self, data):
        pickup_time = data.get('pickup_time')
        expiration_date = data.get('expiration_date')

        if pickup_time and expiration_date:
            if pickup_time > expiration_date:
                raise serializers.ValidationError(
                    "Pickup time cannot be after expiration date."
                )
        return data

















# class FoodListingSerializer(serializers.ModelSerializer):
#     donor_name = serializers.CharField(source='donor.username', read_only=True)
#     donor_email = serializers.CharField(source='donor.email', read_only=True)

#     class Meta:
#         model = FoodListing
#         fields = [
#             'id',
#             'donor',
#             'donor_name',
#             'donor_email',
#             'food_name',
#             'food_type',
#             'description',
#             'quantity',
#             'quantity_unit',
#             'address',
#             'pickup_time',
#             'image',
#             'expiration_date',
#             'status',
#             'created_at',
#             'updated_at',
#         ]
#         read_only_fields = ['id', 'donor', 'status', 'created_at', 'updated_at']

#     def validate_quantity(self, value):
#         if value <= 0:
#             raise serializers.ValidationError(
#                 "Quantity must be greater than 0."
#             )
#         return value

#     def validate_pickup_time(self, value):
#         if value < timezone.now():
#             raise serializers.ValidationError(
#                 "Pickup time cannot be in the past."
#             )
#         return value

#     def validate_expiration_date(self, value):
#         if value < timezone.now():
#             raise serializers.ValidationError(
#                 "Expiration date cannot be in the past."
#             )
#         return value

#     def validate(self, data):
#         pickup_time = data.get('pickup_time')
#         expiration_date = data.get('expiration_date')

#         if pickup_time and expiration_date:
#             if pickup_time > expiration_date:
#                 raise serializers.ValidationError(
#                     "Pickup time cannot be after expiration date."
#                 )
#         return data
    

class NotificationSerializer(serializers.ModelSerializer):
    # Sender ka naam nikalne ke liye (Agar sender null ho toh "System" dikhaye)
    sender_name = serializers.CharField(source='sender.username', read_only=True, default="System")

    class Meta:
        model = Notification
        fields = [
            'id', 'title', 'message', 'notification_type', 
            'is_read', 'created_at', 'sender_name'
        ]

class DonationSerializer(serializers.ModelSerializer):
    delivery = serializers.SerializerMethodField()
    food_name = serializers.CharField(source='food.food_name', read_only=True)
    donor_name = serializers.CharField(source='food.donor.username', read_only=True)
    receiver_name = serializers.CharField(source='receiver.username', read_only=True)
    food_image = serializers.SerializerMethodField()

    class Meta:
        model = Donation
        fields = [
            'id',
            'food',
            'food_name',
            'donor_name',
            'receiver',
            'receiver_name',
            'quantity',
            'status',
            'created_at',
            'delivery',
            'food_image',
        ]
        read_only_fields = ['id', 'receiver', 'status', 'created_at']

    def get_food_image(self, obj):
        food = getattr(obj, 'food', None)
        if food and food.image:
            try:
                request = self.context.get('request')
                url = food.image.url
                if request:
                    url = request.build_absolute_uri(url)
                return url.replace("http://", "https://")
            except ValueError:
                return ""
        return ""

    def get_delivery(self, obj):
        delivery = getattr(obj, 'delivery', None)
        if not delivery:
            return None

        food = getattr(obj, 'food', None)
        receiver = getattr(obj, 'receiver', None)
        rider = getattr(delivery, 'rider', None)

        return {
            'id': delivery.id,
            'status': delivery.status,
            'rider': rider.id if rider else None,
            'rider_username': rider.username if rider else None,
            'rider_phone': getattr(rider, 'phone', '') if rider else None,
            'delivery_time': delivery.delivery_time,
            'food_location': delivery.food_location,
            'cancellation_reason': delivery.cancellation_reason,
            'rider_latitude': delivery.rider_latitude,
            'rider_longitude': delivery.rider_longitude,
            'location_updated_at': delivery.location_updated_at,
            'pickup_latitude': food.latitude if food else None,
            'pickup_longitude': food.longitude if food else None,
            'receiver_latitude': receiver.latitude if receiver else None,
            'receiver_longitude': receiver.longitude if receiver else None,
        }






class FeedbackSerializer(serializers.ModelSerializer):
    reviewer_name = serializers.CharField(source='reviewer.username', read_only=True)
    recipient_name = serializers.CharField(source='recipient.username', read_only=True)
    food_name = serializers.CharField(source='donation.food.food_name', read_only=True)

    class Meta:
        model = Feedback
        fields = [
            'id', 'donation', 'reviewer', 'reviewer_name', 
            'recipient', 'recipient_name', 'food_name', 
            'rating', 'comments', 'feedback_date'
        ]
        read_only_fields = ['id', 'reviewer', 'feedback_date','donation']








from .models import ContactMessage

class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ['id', 'name', 'email', 'phone', 'category', 'subject', 'message', 'created_at']
        read_only_fields = ['id', 'created_at']