import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function SavedBikes() {
  const { savedBikes, toggleSave, addToCart, setSelectedBikeId } = useApp();
  const navigate = useNavigate();

  const handleViewDetails = (bike) => {
    setSelectedBikeId(bike.id);
    navigate(`/shop/${bike.id}`);
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] w-full bg-gradient-to-b from-black/65 via-black/75 to-zinc-950/92">
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-10">
        <div className="hero-rise mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/95 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-red-600" />
              Your Garage • {savedBikes.length} Shortlisted
            </div>
            <h1 className="mt-4 text-4xl font-black tracking-tight text-white drop-shadow-lg sm:text-5xl">
              Saved{" "}
              <span className="bg-gradient-to-r from-red-500 via-red-600 to-orange-400 bg-clip-text text-transparent">
                Bikes
              </span>
            </h1>
            <p className="mt-2 text-base text-white/80">
              Keep track of your favorite machines and jump straight into booking.
            </p>
          </div>
          <Link
            to="/collection"
            className="rounded-xl border border-white/25 bg-white/5 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-md transition hover:border-red-500 hover:bg-red-600"
          >
            Explore More Bikes →
          </Link>
        </div>

        {savedBikes.length === 0 ? (
          <div className="hero-rise rounded-3xl border border-white/15 bg-white/[0.06] p-14 text-center backdrop-blur-xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-black/40 text-3xl text-red-500">
              ♡
            </div>
            <h2 className="mt-5 text-2xl font-black text-white">No saved bikes yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/75">
              Tap the heart icon on any bike in the collection to shortlist it here for quick comparison and booking.
            </p>
            <Link
              to="/collection"
              className="btn-sheen mt-7 inline-block rounded-xl bg-red-600 px-7 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_28px_rgba(220,38,38,0.4)] transition hover:bg-red-700"
            >
              Browse Collection
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {savedBikes.map((bike) => (
              <div
                key={bike.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-md transition duration-300 hover:-translate-y-1.5 hover:border-red-500/65 hover:shadow-[0_18px_45px_rgba(0,0,0,0.55)]"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={bike.img}
                    alt={bike.name}
                    onClick={() => handleViewDetails(bike)}
                    className="h-full w-full cursor-pointer object-cover transition duration-700 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                    ⭐ {bike.rating}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${bike.name} from saved`}
                    title="Remove from Saved"
                    onClick={() => toggleSave(bike.id)}
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-red-500 bg-red-600 text-xs font-bold text-white shadow transition hover:bg-red-700 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-[11px] font-bold uppercase tracking-widest text-red-400">
                    {bike.brand} • {bike.category}
                  </p>
                  <h2
                    onClick={() => handleViewDetails(bike)}
                    className="mt-1 cursor-pointer text-lg font-bold text-white transition hover:text-red-400"
                  >
                    {bike.name}
                  </h2>
                  <p className="mt-1 text-base font-black text-white/95">{bike.price}</p>
                  <div className="mt-auto flex gap-2 pt-4">
                    <button
                      type="button"
                      onClick={() => handleViewDetails(bike)}
                      className="flex-1 rounded-xl border border-white/25 bg-white/10 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-black cursor-pointer"
                    >
                      Overview
                    </button>
                    <button
                      type="button"
                      onClick={() => addToCart(bike.id, 1, bike.colors?.[0])}
                      className="btn-sheen flex-1 rounded-xl bg-red-600 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-700 cursor-pointer"
                    >
                      Add Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
