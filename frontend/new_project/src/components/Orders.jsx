import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { formatINR } from "../data/bikes";

export default function Orders() {
  const { orders } = useApp();

  return (
    <div className="min-h-[calc(100vh-5rem)] w-full bg-gradient-to-b from-black/65 via-black/75 to-zinc-950/92">
      <section className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-6 lg:px-10">
        <div className="hero-rise mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/95 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-green-400" />
              Order History • {orders.length} {orders.length === 1 ? "Booking" : "Bookings"}
            </div>
            <h1 className="mt-4 text-4xl font-black tracking-tight text-white drop-shadow-lg sm:text-5xl">
              My{" "}
              <span className="bg-gradient-to-r from-red-500 via-red-600 to-orange-400 bg-clip-text text-transparent">
                Orders
              </span>
            </h1>
            <p className="mt-2 text-base text-white/80">
              Review all your OTP-verified BikeHub bookings in one place.
            </p>
          </div>
          <Link
            to="/collection"
            className="btn-sheen rounded-xl bg-red-600 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-700"
          >
            Shop More →
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="hero-rise rounded-3xl border border-white/15 bg-white/[0.06] p-14 text-center backdrop-blur-xl">
            <h2 className="text-2xl font-black text-white">No orders yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/75">
              Once you complete an OTP-verified booking from a bike overview or your cart, it will appear here.
            </p>
            <Link
              to="/collection"
              className="btn-sheen mt-7 inline-block rounded-xl bg-red-600 px-7 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_28px_rgba(220,38,38,0.4)] transition hover:bg-red-700"
            >
              Browse Bikes
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-3xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-xl transition hover:border-red-500/45 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
                  <div>
                    <p className="text-sm font-black tracking-wide text-red-400">
                      Order #{order.id}
                    </p>
                    <p className="text-xs text-white/65">
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full border border-green-400/40 bg-green-500/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-green-300">
                      {order.status || "Confirmed"}
                    </span>
                    <span className="text-xl font-black text-white">
                      {formatINR(order.total_amount)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  {(order.items || []).map((item, index) => (
                    <div
                      key={`${order.id}-${index}`}
                      className="flex items-center gap-4 rounded-2xl border border-white/10 bg-black/40 p-3"
                    >
                      <img
                        src={item.img || item.bike?.img}
                        alt={item.name || item.bike?.name}
                        className="h-16 w-24 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-white">
                          {item.name || item.bike?.name}
                        </p>
                        <p className="text-xs text-white/70">
                          Qty: {item.quantity}
                          {item.color ? ` • ${item.color}` : ""}
                        </p>
                      </div>
                      <p className="text-sm font-black text-red-400 sm:text-base">
                        {item.price || item.bike?.price}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
