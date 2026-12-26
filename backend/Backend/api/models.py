from django.contrib.auth.models import User
from django.db import models


class Bike(models.Model):
    name = models.CharField(max_length=120)
    brand = models.CharField(max_length=80)
    category = models.CharField(max_length=60)
    price = models.CharField(max_length=40)
    numeric_price = models.PositiveIntegerField()
    rating = models.CharField(max_length=10, default="4.0")
    img = models.CharField(max_length=500)
    engine = models.CharField(max_length=120, blank=True)
    power = models.CharField(max_length=120, blank=True)
    torque = models.CharField(max_length=120, blank=True)
    mileage = models.CharField(max_length=120, blank=True)
    weight = models.CharField(max_length=60, blank=True)
    fuel_capacity = models.CharField(max_length=60, blank=True)
    transmission = models.CharField(max_length=120, blank=True)
    top_speed = models.CharField(max_length=60, blank=True)
    colors = models.JSONField(default=list, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return f"{self.brand} {self.name}"


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    phone = models.CharField(max_length=25, blank=True)

    def __str__(self):
        return self.user.username


class SavedBike(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="saved_bikes")
    bike = models.ForeignKey(Bike, on_delete=models.CASCADE, related_name="saved_by")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "bike")
        ordering = ["-created_at"]


class CartItem(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="cart_items")
    bike = models.ForeignKey(Bike, on_delete=models.CASCADE, related_name="cart_entries")
    quantity = models.PositiveIntegerField(default=1)
    color = models.CharField(max_length=80, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("user", "bike", "color")
        ordering = ["-updated_at"]


class Order(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="orders")
    total_amount = models.PositiveIntegerField()
    status = models.CharField(max_length=40, default="Confirmed")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    bike = models.ForeignKey(Bike, on_delete=models.SET_NULL, null=True)
    name = models.CharField(max_length=120)
    img = models.CharField(max_length=500, blank=True)
    price = models.CharField(max_length=40)
    numeric_price = models.PositiveIntegerField()
    quantity = models.PositiveIntegerField(default=1)
    color = models.CharField(max_length=80, blank=True)


class ContactMessage(models.Model):
    name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=25, blank=True)
    subject = models.CharField(max_length=160, blank=True)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.name} - {self.subject or 'Inquiry'}"


class OrderOTP(models.Model):
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="order_otps", null=True, blank=True
    )
    contact = models.CharField(max_length=160)
    code_hash = models.CharField(max_length=64)
    attempts = models.PositiveSmallIntegerField(default=0)
    is_verified = models.BooleanField(default=False)
    is_used = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"OTP for {self.contact} (verified={self.is_verified}, used={self.is_used})"
