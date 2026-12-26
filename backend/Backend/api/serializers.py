from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Bike, CartItem, ContactMessage, Order, OrderItem, SavedBike


class BikeSerializer(serializers.ModelSerializer):
    numericPrice = serializers.IntegerField(source="numeric_price")
    fuelCapacity = serializers.CharField(source="fuel_capacity")
    topSpeed = serializers.CharField(source="top_speed")

    class Meta:
        model = Bike
        fields = [
            "id",
            "name",
            "brand",
            "category",
            "price",
            "numericPrice",
            "rating",
            "img",
            "engine",
            "power",
            "torque",
            "mileage",
            "weight",
            "fuelCapacity",
            "transmission",
            "topSpeed",
            "colors",
            "description",
        ]


class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "name", "email", "phone"]

    def get_name(self, obj):
        return obj.first_name or obj.username

    def get_phone(self, obj):
        profile = getattr(obj, "profile", None)
        return profile.phone if profile else ""


class SavedBikeSerializer(serializers.ModelSerializer):
    bike = BikeSerializer(read_only=True)

    class Meta:
        model = SavedBike
        fields = ["id", "bike", "created_at"]


class CartItemSerializer(serializers.ModelSerializer):
    bike = BikeSerializer(read_only=True)

    class Meta:
        model = CartItem
        fields = ["id", "bike", "quantity", "color", "updated_at"]


class OrderItemSerializer(serializers.ModelSerializer):
    numericPrice = serializers.IntegerField(source="numeric_price")

    class Meta:
        model = OrderItem
        fields = [
            "bike_id",
            "name",
            "img",
            "price",
            "numericPrice",
            "quantity",
            "color",
        ]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ["id", "status", "total_amount", "created_at", "items"]


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "name", "email", "phone", "subject", "message", "created_at"]
