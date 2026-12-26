import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import dilogue from "../assets/images/hero/dilogs-removebg-preview.png";
import { useApp } from "../context/AppContext";
import { AnimatedCounter, useRevealOnScroll } from "./BikeOverview";

const STYLE_LABELS = {
  Superbike: "Flagship Velocity",
  Sport: "Track & Aero",
  Street: "Urban Agility",
  Cruiser: "Long-Road Thump",
  Adventure: "Trail & Touring",
  Scooter: "Daily Smart Ride",
  Electric: "Zero Emissions",
};

export default function Hero() {
  const { bikes, savedIds, toggleSave, isSaved } = useApp();
  const navigate = useNavigate();
  const [demoOpen, setDemoOpen] = useState(false);
  const [heroScrollY, setHeroScrollY] = useState(0);
  const showcaseRef = useRef(null);

  useEffect(() => {
    function handleScroll() {
      if (window.scrollY <= window.innerHeight * 1.1) {
        setHeroScrollY(window.scrollY);
      }
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const [catRef, catVisible] = useRevealOnScroll(0.15);
  const [featRef, featVisible] = useRevealOnScroll(0.15);
  const [whyRef, whyVisible] = useRevealOnScroll(0.15);

  const categoryCards = useMemo(() => {
    const map = new Map();
    bikes.forEach((bike) => {
      if (!bike.category) return;
      if (!map.has(bike.category)) {
        map.set(bike.category, {
          name: bike.category,
          subtitle: STYLE_LABELS[bike.category] || "Featured Range",
          count: 1,
          cover: bike.img,
          topPrice: bike.price,
        });
      } else {
        map.get(bike.category).count += 1;
      }
    });
    return Array.from(map.values());
  }, [bikes]);

  const featuredBikes = useMemo(() => {
    return [...bikes]
      .sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating))
      .slice(0, 4);
  }, [bikes]);

  const topRating = useMemo(() => {
    if (bikes.length === 0) return 4.7;
    return Math.max(...bikes.map((b) => parseFloat(b.rating) || 4.0));
  }, [bikes]);

  useEffect(() => {
    if (!demoOpen) return;
    function onKeyDown(e) {
      if (e.key === "Escape") setDemoOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [demoOpen]);

  return (
    <div className="w-full overflow-x-clip">
      {/* ===== ABOVE-THE-FOLD HERO (leaves center-right bike in bike_bg.png unobstructed!) ===== */}
      <section className="relative flex min-h-[calc(100vh-5rem)] w-full flex-col justify-between overflow-hidden">
        {/* Directional dark scrim ONLY on left + subtle bottom fade so the hero bike glows bright */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

        {/* Main Hero Content */}
        <div
          className="relative z-10 mx-auto my-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 py-12 lg:px-10 will-change-transform"
          style={{
            transform: `translate3d(0, ${heroScrollY * -0.18}px, 0)`,
            opacity: Math.max(0.2, 1 - heroScrollY / 620),
          }}
        >
          <div className="max-w-xl">
            {/* Live Showroom Badge */}
            <div
              className="hero-rise inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/95 backdrop-blur-md"
              style={{ animationDelay: "0.05s" }}
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-80" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-600" />
              </span>
              {bikes.length}+ Showroom Models • 2026 Lineup
            </div>

            {/* Eyebrow */}
            <p
              className="hero-rise mt-6 pl-0.5 text-xs font-bold uppercase tracking-[0.35em] text-red-400 drop-shadow sm:text-sm"
              style={{ animationDelay: "0.12s" }}
            >
              Ride Your Dream
            </p>

            {/* Bold Editorial Headline */}
            <h1
              className="hero-rise mt-2 text-5xl font-black leading-[1.02] tracking-tight text-white drop-shadow-[0_6px_30px_rgba(0,0,0,0.7)] sm:text-6xl lg:text-7xl"
              style={{ animationDelay: "0.2s" }}
            >
              Premium Bike
              <br />
              <span className="bg-gradient-to-r from-red-500 via-red-600 to-orange-400 bg-clip-text text-transparent">
                Collection
              </span>
            </h1>

            <p
              className="hero-rise mt-5 max-w-md text-base leading-relaxed text-white/85 drop-shadow sm:text-lg"
              style={{ animationDelay: "0.3s" }}
            >
              Explore super-refined motorcycles, compare full specs in motion, and book your next ride with instant OTP verification.
            </p>

            {/* CTA Buttons */}
            <div
              className="hero-rise mt-8 flex flex-wrap items-center gap-4"
              style={{ animationDelay: "0.4s" }}
            >
              <Link
                to="/collection"
                className="btn-sheen flex items-center gap-2.5 rounded-xl bg-red-600 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-[0_12px_35px_rgba(220,38,38,0.45)] transition duration-300 hover:bg-red-700 hover:scale-[1.03]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                Explore Collection
              </Link>

              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="flex items-center gap-2 rounded-xl border border-white/40 bg-black/35 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white backdrop-blur-md transition duration-300 hover:border-white hover:bg-white hover:text-black cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
                Watch Demo
              </button>
            </div>
          </div>
        </div>

        {/* Bottom HUD Row: Minimal Glass Stats (left) + Scroll Cue (center) + Script Graphic (right) */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 px-6 pb-8 sm:flex-row sm:items-end lg:px-10">
          {/* Stats Bar */}
          <div
            className="hero-rise flex flex-wrap items-center gap-6 rounded-2xl border border-white/15 bg-black/45 px-5 py-3.5 backdrop-blur-md"
            style={{ animationDelay: "0.5s" }}
          >
            <div>
              <p className="text-2xl font-black leading-none text-white">
                <AnimatedCounter value={bikes.length} duration={1100} />+
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-white/65">
                Models
              </p>
            </div>
            <span className="h-7 w-[1px] bg-white/15" />
            <div>
              <p className="text-2xl font-black leading-none text-red-500">
                <AnimatedCounter value={topRating} decimals={1} duration={1200} />★
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-white/65">
                Top Rated
              </p>
            </div>
            <span className="h-7 w-[1px] bg-white/15" />
            <div>
              <p className="text-2xl font-black leading-none text-white">
                <AnimatedCounter value={categoryCards.length} duration={900} />
              </p>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-widest text-white/65">
                Categories
              </p>
            </div>
          </div>

          {/* Centered Scroll Prompt */}
          <button
            type="button"
            onClick={() => showcaseRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="scroll-indicator-bounce hidden flex-col items-center gap-1.5 text-white/75 transition hover:text-red-400 lg:flex cursor-pointer"
          >
            <span className="text-[10px] font-bold uppercase tracking-[0.28em]">
              Scroll
            </span>
            <span className="flex h-8 w-5 items-start justify-center rounded-full border border-white/40 p-1">
              <span className="h-2 w-1 rounded-full bg-red-500" />
            </span>
          </button>

          {/* Ride More / Explore More Graphic */}
          <img
            src={dilogue}
            alt="Ride More Explore More"
            className="hero-rise hidden h-auto w-44 self-end object-contain drop-shadow-[0_10px_28px_rgba(0,0,0,0.85)] sm:block lg:w-56"
            style={{ animationDelay: "0.55s" }}
          />
        </div>
      </section>

      {/* ===== BELOW THE FOLD: DARK GLASS SHOWCASE SECTIONS ===== */}
      <div
        ref={showcaseRef}
        className="w-full bg-gradient-to-b from-black/88 via-zinc-950/92 to-black/95"
      >
        {/* Browse by Riding Style */}
        <section ref={catRef} className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
          <div
            className={`scroll-reveal flex flex-wrap items-end justify-between gap-4 ${
              catVisible ? "is-visible" : ""
            }`}
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-500">
                Categories
              </p>
              <h2 className="mt-1.5 text-3xl font-black text-white sm:text-4xl">
                Choose Your <span className="text-red-600">Riding Style</span>
              </h2>
            </div>
            <Link
              to="/collection"
              className="text-sm font-bold text-white/80 transition hover:text-red-400"
            >
              View All {bikes.length} Bikes →
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categoryCards.map((cat, idx) => (
              <Link
                key={cat.name}
                to="/collection"
                className={`scroll-reveal-flip group relative h-52 overflow-hidden rounded-2xl border border-white/15 bg-black/50 transition duration-500 hover:border-red-500/70 ${
                  catVisible ? "is-visible" : ""
                }`}
                style={{ transitionDelay: `${idx * 85}ms` }}
              >
                <img
                  src={cat.cover}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover opacity-75 transition duration-700 group-hover:scale-110 group-hover:opacity-95"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-red-400">
                      {cat.count} {cat.count === 1 ? "Model" : "Models"}
                    </p>
                    <h3 className="mt-0.5 text-2xl font-black text-white">{cat.name}</h3>
                    <p className="text-xs text-white/75">{cat.subtitle}</p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/50 text-white transition duration-300 group-hover:border-red-500 group-hover:bg-red-600">
                    →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Featured Top-Rated Bikes */}
        <section ref={featRef} className="mx-auto max-w-7xl px-6 pb-20 lg:px-10">
          <div
            className={`scroll-reveal flex flex-wrap items-end justify-between gap-4 ${
              featVisible ? "is-visible" : ""
            }`}
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-500">
                Top Rated
              </p>
              <h2 className="mt-1.5 text-3xl font-black text-white sm:text-4xl">
                Featured <span className="text-red-600">Machines</span>
              </h2>
            </div>
            <Link
              to="/collection"
              className="rounded-lg border border-white/25 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:border-red-500 hover:bg-red-600"
            >
              Explore Full Garage
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredBikes.map((bike, idx) => {
              const saved = isSaved(bike.id);
              return (
                <div
                  key={bike.id}
                  className={`scroll-reveal-zoom group flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-white/5 backdrop-blur-md transition duration-300 hover:border-red-500/60 hover:-translate-y-1 ${
                    featVisible ? "is-visible" : ""
                  }`}
                  style={{ transitionDelay: `${idx * 95}ms` }}
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={bike.img}
                      alt={bike.name}
                      loading="lazy"
                      onClick={() => navigate(`/shop/${bike.id}`)}
                      className="h-full w-full cursor-pointer object-cover transition duration-700 group-hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                      ⭐ {bike.rating}
                    </span>
                    <button
                      type="button"
                      aria-label={saved ? `Remove ${bike.name} from saved` : `Save ${bike.name}`}
                      onClick={() => toggleSave(bike.id)}
                      className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition cursor-pointer ${
                        saved
                          ? "border-red-500 bg-red-600 text-white"
                          : "border-white/30 bg-black/55 text-white hover:border-red-500 hover:text-red-400"
                      }`}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill={saved ? "currentColor" : "none"}
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-red-400">
                      {bike.brand} • {bike.category}
                    </p>
                    <h3 className="mt-1 text-lg font-bold text-white">{bike.name}</h3>
                    <p className="mt-1 text-base font-black text-white/95">{bike.price}</p>
                    <button
                      type="button"
                      onClick={() => navigate(`/shop/${bike.id}`)}
                      className="mt-auto pt-4 w-full text-center"
                    >
                      <span className="block w-full rounded-lg bg-red-600 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-700 cursor-pointer">
                        View Overview →
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Why BikeHub */}
        <section ref={whyRef} className="mx-auto max-w-7xl px-6 pb-20 lg:px-10">
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                num: "01",
                title: "Cinematic Bike Overview",
                desc: "Inspect animated gauges, engine callouts, top speed, mileage, and color options before you decide.",
              },
              {
                num: "02",
                title: "OTP-Verified Booking",
                desc: "Every purchase is protected with instant 6-digit OTP verification and live order tracking.",
              },
              {
                num: "03",
                title: "Saved Bikes & Smart Cart",
                desc: "Shortlist favorites, compare rides side by side, and manage your garage across sessions.",
              },
            ].map((item, idx) => (
              <div
                key={item.num}
                className={`scroll-reveal rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-md ${
                  whyVisible ? "is-visible" : ""
                }`}
                style={{ transitionDelay: `${idx * 90}ms` }}
              >
                <span className="text-3xl font-black text-red-600">{item.num}</span>
                <h3 className="mt-3 text-xl font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Watch Demo Modal */}
      {demoOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setDemoOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-white/20 bg-zinc-950/90 p-6 text-white shadow-2xl backdrop-blur-xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-red-500">
                  BikeHub Quick Tour
                </p>
                <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
                  Your Dream Ride in 4 Steps
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setDemoOpen(false)}
                className="rounded-lg border border-white/20 px-2.5 py-1 text-sm font-bold text-white hover:bg-red-600 hover:border-red-600 transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-lg font-bold text-red-500">01. Browse {bikes.length}+ Models</p>
                <p className="mt-1 text-sm text-gray-300">
                  Filter sport bikes, cruisers, adventure tourers, scooters, and electric rides.
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-lg font-bold text-red-500">02. Animated Overview</p>
                <p className="mt-1 text-sm text-gray-300">
                  Explore gauges, specs, callouts, power &amp; mileage stats, and colors on every bike.
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-lg font-bold text-red-500">03. Save Favorites</p>
                <p className="mt-1 text-sm text-gray-300">
                  Tap the heart icon to shortlist bikes ({savedIds.length} saved currently).
                </p>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-lg font-bold text-red-500">04. OTP Checkout</p>
                <p className="mt-1 text-sm text-gray-300">
                  Add to cart or buy now with secure 6-digit OTP verification.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setDemoOpen(false)}
                className="rounded-lg border border-white/25 px-5 py-2.5 text-sm font-bold text-white hover:bg-white/10 transition cursor-pointer"
              >
                Close
              </button>
              <Link
                to="/collection"
                onClick={() => setDemoOpen(false)}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 transition"
              >
                Explore Collection
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
