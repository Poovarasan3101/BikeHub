import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { formatINR } from "../data/bikes";
import OtpModal from "./OtpModal";

export default function Cart() {
  const {
    cartItems,
    cartCount,
    cartTotal,
    updateCartQty,
    removeFromCart,
    clearCart,
    placeOrder,
  } = useApp();
  const [otpOpen, setOtpOpen] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const handleCheckout = () => {
    setOtpOpen(true);
  };

  const handleOtpVerified = async (otpId) => {
    const res = await placeOrder(null, otpId);
    if (res.ok) {
      setOtpOpen(false);
      setPlacedOrder(res.order);
    }
    return res;
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] w-full bg-gradient-to-b from-black/65 via-black/75 to-zinc-950/92">
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-10">
        <div className="hero-rise mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/95 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-red-600" />
              Secure Checkout • OTP Protected
            </div>
            <h1 className="mt-4 text-4xl font-black tracking-tight text-white drop-shadow-lg sm:text-5xl">
              Shopping{" "}
              <span className="bg-gradient-to-r from-red-500 via-red-600 to-orange-400 bg-clip-text text-transparent">
                Cart
              </span>
            </h1>
            <p className="mt-2 text-base text-white/80">
              {cartCount} {cartCount === 1 ? "bike" : "bikes"} ready for OTP-verified booking
            </p>
          </div>
          {cartItems.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="rounded-xl border border-white/25 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md transition hover:border-red-500 hover:bg-red-600/30 cursor-pointer"
            >
              Clear Cart
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className="hero-rise rounded-3xl border border-white/15 bg-white/[0.06] p-14 text-center backdrop-blur-xl">
            <h2 className="text-2xl font-black text-white">Your cart is empty</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/75">
              Explore our showroom collection and add your favorite bikes to your cart.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/collection"
                className="btn-sheen rounded-xl bg-red-600 px-7 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_28px_rgba(220,38,38,0.4)] transition hover:bg-red-700"
              >
                Browse Collection
              </Link>
              <Link
                to="/saved"
                className="rounded-xl border border-white/25 bg-white/5 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white/15"
              >
                View Saved Bikes
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Items List */}
            <div className="flex flex-col gap-4 lg:col-span-2">
              {cartItems.map((item) => (
                <div
                  key={`${item.bikeId}-${item.color}`}
                  className="flex flex-col gap-4 rounded-2xl border border-white/15 bg-white/[0.06] p-4 backdrop-blur-md transition hover:border-red-500/45 sm:flex-row sm:items-center"
                >
                  <Link to={`/shop/${item.bike.id}`} className="shrink-0 overflow-hidden rounded-xl">
                    <img
                      src={item.bike.img}
                      alt={item.bike.name}
                      className="h-36 w-full object-cover transition duration-500 hover:scale-105 sm:h-28 sm:w-40"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-red-400">
                      {item.bike.brand} • {item.bike.category}
                    </p>
                    <Link
                      to={`/shop/${item.bike.id}`}
                      className="text-xl font-bold text-white transition hover:text-red-400"
                    >
                      {item.bike.name}
                    </Link>
                    {item.color && (
                      <p className="mt-0.5 text-xs text-white/70">Color: {item.color}</p>
                    )}
                    <p className="mt-1.5 text-sm font-semibold text-white/90">
                      {item.bike.price} each
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="inline-flex items-center rounded-xl border border-white/20 bg-black/50">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQty(item.bikeId, item.color, -1)}
                        className="px-3 py-1 text-lg font-bold text-white transition hover:text-red-400 cursor-pointer"
                      >
                        −
                      </button>
                      <span className="min-w-8 text-center text-sm font-bold text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateCartQty(item.bikeId, item.color, 1)}
                        className="px-3 py-1 text-lg font-bold text-white transition hover:text-red-400 cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <p className="text-lg font-black text-red-400">
                      {formatINR(item.bike.numericPrice * item.quantity)}
                    </p>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.bikeId, item.color)}
                      className="text-xs font-bold text-white/60 transition hover:text-red-400 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <aside className="h-fit rounded-3xl border border-white/15 bg-black/55 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.45)] backdrop-blur-xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-red-400">
                Checkout
              </p>
              <h2 className="mt-1 text-2xl font-black text-white">Order Summary</h2>
              <div className="mt-5 space-y-3 border-b border-white/15 pb-4 text-sm">
                <div className="flex justify-between text-white/80">
                  <span>Items ({cartCount})</span>
                  <span className="font-bold text-white">{formatINR(cartTotal)}</span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Delivery &amp; Handling</span>
                  <span className="font-bold text-green-400">Free</span>
                </div>
                <div className="flex justify-between text-white/80">
                  <span>Verification</span>
                  <span className="font-bold text-white">6-Digit OTP</span>
                </div>
              </div>
              <div className="mt-4 flex justify-between text-xl font-black text-white">
                <span>Total</span>
                <span className="text-red-500">{formatINR(cartTotal)}</span>
              </div>
              <button
                type="button"
                onClick={handleCheckout}
                className="btn-sheen mt-6 w-full rounded-xl bg-red-600 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_28px_rgba(220,38,38,0.4)] transition hover:bg-red-700 cursor-pointer"
              >
                Place Order (OTP Verify)
              </button>
              <Link
                to="/collection"
                className="mt-3 block w-full rounded-xl border border-white/20 bg-white/5 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white/15"
              >
                Continue Shopping
              </Link>
            </aside>
          </div>
        )}

        {/* OTP Verification Modal */}
        <OtpModal
          isOpen={otpOpen}
          onClose={() => setOtpOpen(false)}
          items={cartItems}
          onVerified={handleOtpVerified}
        />

        {/* Order Placed Modal */}
        {placedOrder && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setPlacedOrder(null)}
          >
            <div
              className="w-full max-w-md rounded-2xl border border-white/20 bg-zinc-950/95 p-6 text-center text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-2xl font-bold">
                ✓
              </div>
              <h3 className="mt-4 text-2xl font-bold">Order Placed!</h3>
              <p className="mt-2 text-sm text-gray-300">
                Order ID: <span className="font-bold text-red-400">{placedOrder.id}</span>
              </p>
              <p className="mt-1 text-sm text-gray-300">
                Total:{" "}
                <span className="font-bold text-white">
                  {formatINR(placedOrder.total_amount)}
                </span>
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPlacedOrder(null)}
                  className="rounded-lg border border-white/25 px-4 py-2 text-sm font-bold text-white hover:bg-white/10 cursor-pointer"
                >
                  Done
                </button>
                <Link
                  to="/orders"
                  className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
                >
                  View My Orders
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
