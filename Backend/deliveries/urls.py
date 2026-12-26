from django.urls import path

from . import views
from .views import (
    AvailableDeliveriesView, 
    AcceptDeliveryView, 
    MyDeliveriesView, 
    UpdateDeliveryStatusView
)

urlpatterns = [
    path('available/', AvailableDeliveriesView.as_view(), name='available-deliveries'),
    path('<int:pk>/accept/', AcceptDeliveryView.as_view(), name='accept-delivery'),
    path('my-deliveries/', MyDeliveriesView.as_view(), name='my-deliveries'),
    path('<int:pk>/update-status/', UpdateDeliveryStatusView.as_view(), name='update-delivery-status'),
    # ⬇️ YAHAN ADD KAREIN (3 lines - closing ] se pehle)
    path('<int:delivery_id>/location/', views.update_delivery_location, name='delivery-location-update'),
    path('<int:delivery_id>/tracking/', views.get_delivery_tracking, name='delivery-tracking'),
    path('tracking/food/<int:food_id>/', views.get_delivery_tracking_by_food, name='delivery-tracking-by-food'),
    # ⬆️ YAHAN TAK
]