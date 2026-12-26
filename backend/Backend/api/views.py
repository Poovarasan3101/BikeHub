import hashlib
import hmac
import re
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.db.models import Q
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import Bike, CartItem, Order, OrderItem, OrderOTP, SavedBike, UserProfile
from .serializers import (
    BikeSerializer,
    CartItemSerializer,
    ContactMessageSerializer,
    OrderSerializer,
    SavedBikeSerializer,
    UserSerializer,
)


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def bike_list(request):
    qs = Bike.objects.all()
    search = request.query_params.get("search", "").strip()
    category = request.query_params.get("category", "").strip()
    sort_by = request.query_params.get("sort", "").strip()

    if search:
        qs = qs.filter(
            Q(name__icontains=search)
            | Q(brand__icontains=search)
            | Q(category__icontains=search)
        )
    if category and category.lower() != "all":
        qs = qs.filter(category__iexact=category)

    if sort_by == "price-asc":
        qs = qs.order_by("numeric_price")
    elif sort_by == "price-desc":
        qs = qs.order_by("-numeric_price")
    elif sort_by == "rating":
        qs = qs.order_by("-rating")

    return Response(BikeSerializer(qs, many=True).data)


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def bike_detail(request, pk):
    try:
        bike = Bike.objects.get(pk=pk)
    except Bike.DoesNotExist:
        return Response({"error": "Bike not found."}, status=status.HTTP_404_NOT_FOUND)
    return Response(BikeSerializer(bike).data)


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def register_view(request):
    name = (request.data.get("name") or "").strip()
    email = (request.data.get("email") or "").strip().lower()
    phone = (request.data.get("phone") or "").strip()
    password = request.data.get("password") or ""

    if not name or not email or not password:
        return Response(
            {"error": "Name, email, and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if len(password) < 6:
        return Response(
            {"error": "Password must be at least 6 characters long."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if User.objects.filter(username=email).exists() or User.objects.filter(email=email).exists():
        return Response(
            {"error": "An account with this email already exists."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = User.objects.create_user(
        username=email,
        email=email,
        password=password,
        first_name=name,
    )
    UserProfile.objects.create(user=user, phone=phone)
    token, _ = Token.objects.get_or_create(user=user)
    return Response(
        {"token": token.key, "user": UserSerializer(user).data},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def login_view(request):
    email = (request.data.get("email") or "").strip().lower()
    password = request.data.get("password") or ""

    user = authenticate(username=email, password=password)
    if user is None:
        return Response(
            {"error": "Invalid email or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )
    token, _ = Token.objects.get_or_create(user=user)
    return Response({"token": token.key, "user": UserSerializer(user).data})


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def logout_view(request):
    Token.objects.filter(user=request.user).delete()
    return Response({"message": "Logged out successfully."})


@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def me_view(request):
    return Response(UserSerializer(request.user).data)


@api_view(["GET", "POST"])
@permission_classes([permissions.IsAuthenticated])
def saved_bikes_view(request):
    if request.method == "GET":
        items = SavedBike.objects.filter(user=request.user).select_related("bike")
        return Response(SavedBikeSerializer(items, many=True).data)

    bike_id = request.data.get("bike_id")
    try:
        bike = Bike.objects.get(pk=bike_id)
    except Bike.DoesNotExist:
        return Response({"error": "Bike not found."}, status=status.HTTP_404_NOT_FOUND)

    saved, _ = SavedBike.objects.get_or_create(user=request.user, bike=bike)
    return Response(SavedBikeSerializer(saved).data, status=status.HTTP_201_CREATED)


@api_view(["DELETE"])
@permission_classes([permissions.IsAuthenticated])
def saved_bike_delete(request, bike_id):
    SavedBike.objects.filter(user=request.user, bike_id=bike_id).delete()
    return Response({"message": "Removed from saved bikes."})


@api_view(["GET", "POST"])
@permission_classes([permissions.IsAuthenticated])
def cart_view(request):
    if request.method == "GET":
        items = CartItem.objects.filter(user=request.user).select_related("bike")
        return Response(CartItemSerializer(items, many=True).data)

    bike_id = request.data.get("bike_id")
    quantity = int(request.data.get("quantity", 1))
    color = (request.data.get("color") or "").strip()

    try:
        bike = Bike.objects.get(pk=bike_id)
    except Bike.DoesNotExist:
        return Response({"error": "Bike not found."}, status=status.HTTP_404_NOT_FOUND)

    item, created = CartItem.objects.get_or_create(
        user=request.user,
        bike=bike,
        color=color,
        defaults={"quantity": max(1, quantity)},
    )
    if not created:
        item.quantity += max(1, quantity)
        item.save()

    return Response(CartItemSerializer(item).data, status=status.HTTP_201_CREATED)


@api_view(["PATCH", "DELETE"])
@permission_classes([permissions.IsAuthenticated])
def cart_item_detail(request, bike_id):
    color = (request.data.get("color") if request.method == "PATCH" else request.query_params.get("color")) or ""
    color = color.strip()

    qs = CartItem.objects.filter(user=request.user, bike_id=bike_id, color=color)
    if not qs.exists():
        qs = CartItem.objects.filter(user=request.user, bike_id=bike_id)

    if request.method == "DELETE":
        qs.delete()
        return Response({"message": "Item removed from cart."})

    item = qs.first()
    if not item:
        return Response({"error": "Cart item not found."}, status=status.HTTP_404_NOT_FOUND)

    quantity = int(request.data.get("quantity", item.quantity))
    if quantity <= 0:
        item.delete()
        return Response({"message": "Item removed from cart."})

    item.quantity = quantity
    item.save()
    return Response(CartItemSerializer(item).data)


@api_view(["DELETE"])
@permission_classes([permissions.IsAuthenticated])
def cart_clear(request):
    CartItem.objects.filter(user=request.user).delete()
    return Response({"message": "Cart cleared."})


def _hash_otp(contact, code):
    return hashlib.sha256(f"bikehub-otp:{contact.lower()}:{code}".encode("utf-8")).hexdigest()


def _validate_contact(value):
    clean = (value or "").strip()
    if not clean:
        return None
    if "@" in clean:
        if re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", clean):
            return clean.lower()
        return None
    digits = re.sub(r"\D", "", clean)
    if 10 <= len(digits) <= 15:
        return clean
    return None


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def send_order_otp(request):
    contact = _validate_contact(request.data.get("contact"))
    if not contact:
        return Response(
            {"error": "Please enter a valid 10-digit phone number or email address."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Invalidate previous unused OTPs for this contact
    OrderOTP.objects.filter(contact=contact, is_used=False).update(is_used=True)

    code = f"{secrets.randbelow(900000) + 100000}"
    expires_at = timezone.now() + timedelta(minutes=5)
    otp = OrderOTP.objects.create(
        user=request.user if request.user.is_authenticated else None,
        contact=contact,
        code_hash=_hash_otp(contact, code),
        expires_at=expires_at,
    )

    print(f"[BikeHub OTP] {contact} -> {code} (valid 5 min)")

    payload = {
        "message": f"OTP sent to {contact}.",
        "otp_id": otp.id,
        "contact": contact,
        "expires_in": 300,
    }
    if settings.DEBUG:
        payload["demo_otp"] = code
    return Response(payload, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def verify_order_otp(request):
    otp_id = request.data.get("otp_id")
    code = (str(request.data.get("code") or "")).strip()

    if not otp_id or not re.match(r"^\d{6}$", code):
        return Response(
            {"error": "Please enter the 6-digit OTP code."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        otp = OrderOTP.objects.get(pk=otp_id)
    except OrderOTP.DoesNotExist:
        return Response(
            {"error": "OTP session not found. Please request a new OTP."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if otp.is_used:
        return Response(
            {"error": "This OTP has already been used. Please request a new one."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if timezone.now() > otp.expires_at:
        return Response(
            {"error": "OTP has expired. Please request a new one."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if otp.attempts >= 5:
        otp.is_used = True
        otp.save(update_fields=["is_used"])
        return Response(
            {"error": "Too many wrong attempts. Please request a new OTP."},
            status=status.HTTP_429_TOO_MANY_REQUESTS,
        )

    expected = otp.code_hash
    actual = _hash_otp(otp.contact, code)
    if not hmac.compare_digest(expected, actual):
        otp.attempts += 1
        otp.save(update_fields=["attempts"])
        remaining = max(0, 5 - otp.attempts)
        return Response(
            {"error": f"Invalid OTP. {remaining} attempt(s) remaining."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    otp.is_verified = True
    otp.save(update_fields=["is_verified"])
    return Response({"verified": True, "otp_id": otp.id, "contact": otp.contact})


@api_view(["GET", "POST"])
@permission_classes([permissions.IsAuthenticated])
def orders_view(request):
    if request.method == "GET":
        orders = Order.objects.filter(user=request.user).prefetch_related("items")
        return Response(OrderSerializer(orders, many=True).data)

    otp_id = request.data.get("otp_id")
    if not otp_id:
        return Response(
            {"error": "OTP verification is required before placing an order."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    try:
        otp = OrderOTP.objects.get(pk=otp_id, is_verified=True, is_used=False)
    except OrderOTP.DoesNotExist:
        return Response(
            {"error": "Valid verified OTP not found. Please verify OTP again."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    if timezone.now() > otp.expires_at:
        return Response(
            {"error": "OTP verification expired. Please verify again."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    req_items = request.data.get("items")
    order_entries = []

    if isinstance(req_items, list) and len(req_items) > 0:
        for entry in req_items:
            try:
                bike = Bike.objects.get(pk=entry.get("bike_id"))
            except Bike.DoesNotExist:
                continue
            qty = max(1, int(entry.get("quantity", 1)))
            color = (entry.get("color") or "").strip()
            order_entries.append((bike, qty, color))
    else:
        for cart_item in CartItem.objects.filter(user=request.user).select_related("bike"):
            order_entries.append((cart_item.bike, cart_item.quantity, cart_item.color))

    if not order_entries:
        return Response({"error": "No items to order."}, status=status.HTTP_400_BAD_REQUEST)

    total = sum(bike.numeric_price * qty for bike, qty, _ in order_entries)
    order = Order.objects.create(user=request.user, total_amount=total, status="Confirmed")

    for bike, qty, color in order_entries:
        OrderItem.objects.create(
            order=order,
            bike=bike,
            name=bike.name,
            img=bike.img,
            price=bike.price,
            numeric_price=bike.numeric_price,
            quantity=qty,
            color=color,
        )

    otp.is_used = True
    otp.save(update_fields=["is_used"])

    if not req_items:
        CartItem.objects.filter(user=request.user).delete()

    return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def contact_view(request):
    serializer = ContactMessageSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response({"error": "Invalid contact form data.", "details": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
