from django.contrib import admin
from .models import Bike, CartItem, ContactMessage, Order, OrderItem, OrderOTP, SavedBike, UserProfile

admin.site.register(Bike)
admin.site.register(UserProfile)
admin.site.register(SavedBike)
admin.site.register(CartItem)
admin.site.register(Order)
admin.site.register(OrderItem)
admin.site.register(OrderOTP)
admin.site.register(ContactMessage)
