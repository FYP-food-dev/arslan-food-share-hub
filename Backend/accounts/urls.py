from django.urls import path
from . import views
from accounts.views import register,login,profile
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('register/', register, name='register'),
    path('login/', login, name='login'),
    path('profile/', profile, name='profile'),
    path("token/refresh/", TokenRefreshView.as_view()),
    path('admin/stats/', views.admin_dashboard_stats, name='admin-stats'),
    # ... purane paths
    path('admin/riders/', views.admin_get_riders, name='admin-riders'),
    path('admin/riders/<int:rider_id>/status/', views.admin_update_rider_status, name='admin-update-rider'),
    path('admin/users/', views.admin_get_users, name='admin-users'),
    path('admin/listings/', views.admin_get_listings, name='admin-listings'),
    path('admin/deliveries/', views.admin_get_deliveries, name='admin-deliveries'),

]