from django.urls import path
from . import views
from accounts.views import register, login, profile
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    # ================= AUTH & PROFILE =================
    path('register/', register, name='register'),
    path('login/', login, name='login'),
    path('profile/', profile, name='profile'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),

    # ================= ADMIN DASHBOARD =================
    path('admin/stats/', views.admin_dashboard_stats, name='admin-stats'),

    # ================= ADMIN - RIDER MANAGEMENT =================
    path('admin/riders/', views.admin_get_riders, name='admin-riders'),
    path('admin/riders/create/', views.admin_create_rider, name='admin-create-rider'),
    path('admin/riders/<int:rider_id>/status/', views.admin_update_rider_status, name='admin-update-rider'),
    path('admin/riders/<int:rider_id>/delete/', views.admin_delete_rider, name='admin-delete-rider'),

    # ================= ADMIN - USERS & ROLES =================
    path('admin/users/', views.admin_get_users, name='admin-users'),
    path('admin/users/create/', views.admin_create_user, name='admin-create-user'),
    path('admin/users/<int:user_id>/update/', views.admin_update_user, name='admin-update-user'),
    path('admin/users/<int:user_id>/delete/', views.admin_delete_user, name='admin-delete-user'),

    # ================= ADMIN - FOOD LISTINGS =================
    path('admin/listings/', views.admin_get_listings, name='admin-listings'),
    path('admin/listings/create/', views.admin_create_listing, name='admin-create-listing'),
    path('admin/listings/<int:listing_id>/update/', views.admin_update_listing, name='admin-update-listing'),
    path('admin/listings/<int:listing_id>/delete/', views.admin_delete_listing, name='admin-delete-listing'),

    # ================= ADMIN - DELIVERIES =================
    path('admin/deliveries/', views.admin_get_deliveries, name='admin-deliveries'),
    path('admin/deliveries/meta/', views.admin_deliveries_meta, name='admin-deliveries-meta'),
    path('admin/deliveries/create/', views.admin_create_delivery, name='admin-create-delivery'),
    path('admin/deliveries/<int:delivery_id>/update/', views.admin_update_delivery, name='admin-update-delivery'),
    path('admin/deliveries/<int:delivery_id>/delete/', views.admin_delete_delivery, name='admin-delete-delivery'),

    path('admin/profile/', views.admin_get_update_profile, name='admin-profile'),
]