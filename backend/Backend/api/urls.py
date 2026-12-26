from django.urls import path
from . import views

urlpatterns = [
    path("bikes/", views.bike_list, name="bike-list"),
    path("bikes/<int:pk>/", views.bike_detail, name="bike-detail"),
    path("auth/register/", views.register_view, name="register"),
    path("auth/login/", views.login_view, name="login"),
    path("auth/logout/", views.logout_view, name="logout"),
    path("auth/me/", views.me_view, name="me"),
    path("saved/", views.saved_bikes_view, name="saved-bikes"),
    path("saved/<int:bike_id>/", views.saved_bike_delete, name="saved-bike-delete"),
    path("cart/", views.cart_view, name="cart"),
    path("cart/clear/", views.cart_clear, name="cart-clear"),
    path("cart/<int:bike_id>/", views.cart_item_detail, name="cart-item-detail"),
    path("orders/", views.orders_view, name="orders"),
    path("orders/otp/send/", views.send_order_otp, name="order-otp-send"),
    path("orders/otp/verify/", views.verify_order_otp, name="order-otp-verify"),
    path("contact/", views.contact_view, name="contact"),
]
