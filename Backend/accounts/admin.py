from django.contrib import admin

from accounts.models import  Role, User,DonorProfile,ReceiverProfile,RiderProfile


# Register your models here.
admin.site.register(User)
admin.site.register(Role)
admin.site.register(DonorProfile)
admin.site.register(ReceiverProfile)
admin.site.register(RiderProfile)



# class RiderProfileAdmin(admin.ModelAdmin):
#     list_display = ('user', 'vehicle_type', 'vehicle_number', 'approval_status', 'availability')
#     list_filter = ('approval_status', 'vehicle_type')
#     search_fields = ('user__username', 'vehicle_number')
#     list_editable = ('approval_status',) # Direct list se status change kar sakenge


