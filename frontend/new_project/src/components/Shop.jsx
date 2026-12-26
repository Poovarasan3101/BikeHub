import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { formatINR } from "../data/bikes";
import OtpModal from "./OtpModal";
import {
  AnimatedCounter,
  BikeIntroOverlay,
  RadialGauge,
  ScrollProgressRail,
  extractNumber,
  extractUnit,
  useRevealOnScroll,
} from "./BikeOverview";

const CATEGORY_TAGLINES = {
  Superbike: "PURE ADRENALINE",
  Sport: "LEAN INTO IT",
  Street: "RULE THE STREETS",
  Cruiser: "CRUISE FOREVER",
  Adventure: "GO ANYWHERE",
  Scooter: "RIDE SMART",
  Electric: "FUTURE ELECTRIC",
};

export default function Shop() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    bikes,
    selectedBike,
    setSelectedBikeId,
    toggleSave,
    isSaved,
    addToCart,
    placeOrder,
  } = useApp();

  const bike = useMemo(() => {
    if (id) {
      return bikes.find((b) => String(b.id) === String(id)) || null;
    }
    return selectedBike || null;
  }, [bikes, id, selectedBike]);

  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [otpOpen, setOtpOpen] = useState(false);
  const [orderConfirmation, setOrderConfirmation] = useState(null);
  const [showIntro, setShowIntro] = useState(true);
  const [tilt, setTilt] = useState({ x: 0, y: 0, rx: 0, ry: 0, gx: 50, gy: 50 });

  const [perfRef, perfVisible] = useRevealOnScroll(0.2);
  const [engRef, engVisible] = useRevealOnScroll(0.18);
  const [buyRef, buyVisible] = useRevealOnScroll(0.15);

  const handleIntroDone = useCallback(() => {
    setShowIntro(false);
  }, []);

  useEffect(() => {
    if (bike) {
      setSelectedBikeId(bike.id);
      setSelectedColor(bike.colors?.[0] || "");
      setQuantity(1);
      setShowIntro(true);
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [bike?.id, setSelectedBikeId]);

  const relatedBikes = useMemo(() => {
    if (!bike) return [];
    return bikes
      .filter((item) => item.category === bike.category && item.id !== bike.id)
      .slice(0, 4);
  }, [bikes, bike]);

  if (!bike) {
    return (
      <section className="mx-auto flex min-h-[70vh] max-w-4xl flex-col items-center justify-center px-6 py-16 text-center">
        <div className="w-full max-w-lg rounded-2xl border border-white/20 bg-white/10 p-10 shadow-[0_0_20px_5px_rgba(255,255,255,0.1)] backdrop-blur-[10px]">
          <h2 className="text-3xl font-bold text-white">Select a Bike</h2>
          <p className="mt-3 text-white/85">
            Pick any motorcycle or scooter from our collection to experience its animated
            overview, full specifications, and instant OTP checkout.
          </p>
          <Link
            to="/collection"
            className="mt-6 inline-block rounded-lg bg-red-600 px-6 py-3 font-bold text-white shadow-lg transition hover:bg-red-700"
          >
            Browse Collection
          </Link>
        </div>
      </section>
    );
  }

  const saved = isSaved(bike.id);
  const tagline = CATEGORY_TAGLINES[bike.category] || "RIDE YOUR DREAM";
  const topSpeedNum = extractNumber(bike.topSpeed, 120);
  const topSpeedUnit = extractUnit(bike.topSpeed, "km/h");
  const mileageNum = extractNumber(bike.mileage, 40);
  const mileageUnit = bike.category === "Electric" ? "km range" : extractUnit(bike.mileage, "kmpl");
  const ratingNum = parseFloat(bike.rating) || 4.0;
  const powerNum = extractNumber(bike.power, 20);
  const isElectric = bike.category === "Electric";

  const specItems = [
    { label: "Engine / Motor", value: bike.engine },
    { label: "Max Power", value: bike.power },
    { label: "Max Torque", value: bike.torque },
    { label: "Mileage / Range", value: bike.mileage },
    { label: "Kerb Weight", value: bike.weight },
    { label: "Fuel / Battery", value: bike.fuelCapacity },
    { label: "Transmission", value: bike.transmission },
    { label: "Top Speed", value: bike.topSpeed },
  ].filter((item) => Boolean(item.value));

  const pendingOrderItems = [
    {
      bike,
      quantity,
      color: selectedColor || bike.colors?.[0] || "",
    },
  ];

  const handleBuyNow = () => {
    setOtpOpen(true);
  };

  const handleOtpVerified = async (otpId) => {
    const res = await placeOrder(pendingOrderItems, otpId);
    if (res.ok) {
      setOtpOpen(false);
      setOrderConfirmation(res.order);
    }
    return res;
  };

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      x: (nx - 0.5) * 18,
      y: (ny - 0.5) * 12,
      rx: (0.5 - ny) * 14,
      ry: (nx - 0.5) * 18,
      gx: nx * 100,
      gy: ny * 100,
    });
  };

  const scrollToConfigure = () => {
    buyRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="relative w-full overflow-x-clip">
      {/* Stage 0: Intro Wireframe Wipe Reveal */}
      {showIntro && (
        <BikeIntroOverlay key={bike.id} bikeName={bike.name} onDone={handleIntroDone} />
      )}

      {/* Vertical Scroll Progress Track (Right Edge) */}
      <ScrollProgressRail />

      {/* ===== STAGE 1: CINEMATIC HERO OVERVIEW ===== */}
      <section
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setTilt({ x: 0, y: 0, rx: 0, ry: 0, gx: 50, gy: 50 })}
        className="relative flex min-h-[calc(100vh-5rem)] w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-black/80 via-black/65 to-zinc-950/90 px-4 pb-8 pt-6 sm:px-6 lg:px-10"
      >
        {/* Top Bar: Breadcrumb + Replay Intro */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/75 sm:text-sm">
            <Link to="/" className="hover:text-red-500 transition">
              Home
            </Link>
            <span>/</span>
            <Link to="/collection" className="hover:text-red-500 transition">
              Collection
            </Link>
            <span>/</span>
            <span className="text-red-500">{bike.name}</span>
          </div>

          <button
            type="button"
            onClick={() => setShowIntro(true)}
            className="rounded-full border border-white/25 bg-black/50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white/85 backdrop-blur-md transition hover:border-red-500 hover:text-red-400 cursor-pointer"
          >
            ↻ Replay Intro
          </button>
        </div>

        {/* Center Stage: Giant Backdrop Headline + Overlapping Bike + Callout Lines */}
        <div className="relative mx-auto my-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center py-6">
          {/* Massive Bold Red Wordmark Behind Bike */}
          <h2
            aria-hidden="true"
            className="bike-wordmark-reveal pointer-events-none select-none text-center font-black uppercase leading-[0.88] text-red-600/95 drop-shadow-[0_10px_40px_rgba(220,38,38,0.45)]"
            style={{ fontSize: "clamp(3.2rem, 11.5vw, 10.5rem)" }}
          >
            {tagline}
          </h2>

          {/* Overlapping Dramatic 3D Tilt Bike Frame with Specular Glare */}
          <div
            className="bike-hero-image-enter relative z-10 -mt-10 w-full max-w-[340px] sm:-mt-16 sm:max-w-[520px] lg:-mt-24 lg:max-w-[640px]"
            style={{
              perspective: "1200px",
            }}
          >
            <div
              className="bike-float-slow relative overflow-hidden rounded-3xl border border-white/25 bg-black/55 shadow-[0_35px_100px_rgba(0,0,0,0.9)]"
              style={{
                transform: `translate3d(${tilt.x}px, ${tilt.y}px, 0) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transformStyle: "preserve-3d",
                transition: "transform 0.22s ease-out",
              }}
            >
              <img
                src={bike.img}
                alt={bike.name}
                className="h-[260px] w-full scale-[1.03] object-cover sm:h-[350px] lg:h-[405px]"
              />
              {/* Interactive 3D specular light glare following cursor */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mix-blend-screen opacity-65 transition-opacity duration-300"
                style={{
                  background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.28) 0%, rgba(220,38,38,0.12) 28%, transparent 62%)`,
                }}
              />
              {/* Top-right 3D View Badge */}
              <span
                className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/25 bg-black/60 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white backdrop-blur-md"
                style={{ transform: "translateZ(26px)" }}
              >
                ✦ 3D Interactive View
              </span>
              {/* Bottom studio vignette for depth */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10" />
              <div
                className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2"
                style={{ transform: "translateZ(30px)" }}
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-red-400">
                    {bike.brand} • {bike.category}
                  </p>
                  <h1 className="text-2xl font-black text-white drop-shadow sm:text-3xl">
                    {bike.name}
                  </h1>
                </div>
                <button
                  type="button"
                  aria-label={saved ? "Remove from saved bikes" : "Save bike"}
                  onClick={() => toggleSave(bike.id)}
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border backdrop-blur-md transition cursor-pointer ${
                    saved
                      ? "border-red-500 bg-red-600 text-white"
                      : "border-white/30 bg-black/55 text-white hover:border-red-500 hover:text-red-400"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill={saved ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Shifting 3D Ambient red floor glow */}
            <div
              className="pointer-events-none mx-auto -mt-3 h-7 w-4/5 rounded-full bg-red-600/45 blur-2xl"
              style={{
                transform: `translate3d(${-tilt.x * 1.1}px, 0, 0)`,
                transition: "transform 0.28s ease-out",
              }}
            />

            {/* Desktop Floating Spec Callouts (inspired by reference video) */}
            <div className="callout-reveal pointer-events-none absolute -left-48 top-12 hidden origin-right items-center gap-2 xl:flex">
              <div className="rounded-lg border border-white/15 bg-black/65 px-3 py-1.5 text-right backdrop-blur-md">
                <p className="text-[10px] font-bold uppercase tracking-widest text-red-400">
                  Engine
                </p>
                <p className="text-xs font-bold text-white whitespace-nowrap">{bike.engine}</p>
              </div>
              <span className="h-[1px] w-10 bg-white/55" />
              <span className="relative flex h-3 w-3">
                <span className="callout-dot-ring absolute inset-0 rounded-full bg-red-500" />
                <span className="relative h-3 w-3 rounded-full border-2 border-white bg-red-600" />
              </span>
            </div>

            <div className="callout-reveal pointer-events-none absolute -left-44 bottom-24 hidden origin-right items-center gap-2 xl:flex">
              <div className="rounded-lg border border-white/15 bg-black/65 px-3 py-1.5 text-right backdrop-blur-md">
                <p className="text-[10px] font-bold uppercase tracking-widest text-red-400">
                  Torque
                </p>
                <p className="text-xs font-bold text-white whitespace-nowrap">{bike.torque}</p>
              </div>
              <span className="h-[1px] w-10 bg-white/55" />
              <span className="relative flex h-3 w-3">
                <span className="callout-dot-ring absolute inset-0 rounded-full bg-red-500" />
                <span className="relative h-3 w-3 rounded-full border-2 border-white bg-red-600" />
              </span>
            </div>

            <div className="callout-reveal pointer-events-none absolute -right-48 top-16 hidden origin-left items-center gap-2 xl:flex">
              <span className="relative flex h-3 w-3">
                <span className="callout-dot-ring absolute inset-0 rounded-full bg-red-500" />
                <span className="relative h-3 w-3 rounded-full border-2 border-white bg-red-600" />
              </span>
              <span className="h-[1px] w-10 bg-white/55" />
              <div className="rounded-lg border border-white/15 bg-black/65 px-3 py-1.5 text-left backdrop-blur-md">
                <p className="text-[10px] font-bold uppercase tracking-widest text-red-400">
                  {isElectric ? "Range" : "Mileage"}
                </p>
                <p className="text-xs font-bold text-white whitespace-nowrap">{bike.mileage}</p>
              </div>
            </div>

            <div className="callout-reveal pointer-events-none absolute -right-44 bottom-20 hidden origin-left items-center gap-2 xl:flex">
              <span className="relative flex h-3 w-3">
                <span className="callout-dot-ring absolute inset-0 rounded-full bg-red-500" />
                <span className="relative h-3 w-3 rounded-full border-2 border-white bg-red-600" />
              </span>
              <span className="h-[1px] w-10 bg-white/55" />
              <div className="rounded-lg border border-white/15 bg-black/65 px-3 py-1.5 text-left backdrop-blur-md">
                <p className="text-[10px] font-bold uppercase tracking-widest text-red-400">
                  Gearbox
                </p>
                <p className="text-xs font-bold text-white whitespace-nowrap">
                  {bike.transmission}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom HUD Row: Gauges (left) + Scroll Cue (center) + Quick Actions (right) */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-5 md:flex-row md:items-end">
          {/* Two Animated Radial Gauges */}
          <div className="flex items-center gap-3">
            <RadialGauge
              label="Top Speed"
              value={topSpeedNum}
              max={Math.max(200, Math.ceil(topSpeedNum / 50) * 50)}
              unit={topSpeedUnit}
              active={!showIntro}
            />
            <RadialGauge
              label="Power"
              value={powerNum}
              max={Math.max(60, Math.ceil(powerNum / 20) * 20)}
              decimals={powerNum % 1 !== 0 ? 1 : 0}
              unit={isElectric ? "PS peak" : "PS"}
              active={!showIntro}
            />
          </div>

          {/* Animated Scroll Indicator */}
          <button
            type="button"
            onClick={() => perfRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="scroll-indicator-bounce hidden flex-col items-center gap-1 text-white/75 hover:text-red-400 transition lg:flex cursor-pointer"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 text-[10px] font-bold uppercase tracking-widest">
              Scroll
            </span>
            <span className="text-sm">↓</span>
          </button>

          {/* Price + Quick Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-white/20 bg-black/55 px-4 py-3 backdrop-blur-md">
            <div className="mr-2 text-center sm:text-left">
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">
                Starting Price
              </p>
              <p className="text-xl font-black text-red-500">{bike.price}</p>
            </div>
            <button
              type="button"
              onClick={() => addToCart(bike.id, 1, selectedColor)}
              className="rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-sm font-bold text-white transition hover:bg-white hover:text-black cursor-pointer"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="rounded-xl bg-red-600 px-5 py-2 text-sm font-bold text-white shadow-lg transition hover:bg-red-700 cursor-pointer"
            >
              Buy Now
            </button>
          </div>
        </div>
      </section>

      {/* ===== STAGE 2: PERFORMANCE SPLIT SHOWCASE ===== */}
      <section
        ref={perfRef}
        className="relative flex min-h-[75vh] w-full flex-col justify-between overflow-hidden bg-gradient-to-b from-zinc-950/90 via-black/80 to-zinc-950/85 px-4 py-20 sm:px-6 lg:px-10"
      >
        {/* Warm studio ambient glow behind bike */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-700/20 blur-[120px]" />

        <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl items-center gap-8 lg:grid-cols-3">
          {/* Left Performance Stat */}
          <div
            className={`scroll-reveal-left text-center lg:text-left ${
              perfVisible ? "is-visible" : ""
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-500">
              Performance
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-widest text-white/65">
              Top Speed
            </p>
            <p className="mt-1 text-5xl font-black uppercase tracking-tight text-white sm:text-6xl">
              <AnimatedCounter value={topSpeedNum} duration={1100} start={perfVisible} />
              <span className="ml-2 text-2xl font-black text-red-500">{topSpeedUnit}</span>
            </p>
            <p className="mt-3 text-sm text-white/75">{bike.power}</p>
          </div>

          {/* Center Zoomed Bike Image */}
          <div
            className={`scroll-reveal-zoom mx-auto w-full max-w-md ${
              perfVisible ? "is-visible" : ""
            }`}
          >
            <div className="overflow-hidden rounded-3xl border border-white/20 bg-black/50 shadow-[0_25px_70px_rgba(220,38,38,0.2)]">
              <img
                src={bike.img}
                alt={`${bike.name} performance view`}
                className="h-72 w-full object-cover transition duration-700 hover:scale-105 sm:h-96"
              />
            </div>
          </div>

          {/* Right Performance Stat */}
          <div
            className={`scroll-reveal-right text-center lg:text-right ${
              perfVisible ? "is-visible" : ""
            }`}
          >
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-red-500">
              {isElectric ? "Range" : "Efficiency"}
            </p>
            <p className="mt-2 text-xs font-bold uppercase tracking-widest text-white/65">
              {isElectric ? "TrueRange per charge" : "Fuel Mileage"}
            </p>
            <p className="mt-1 text-5xl font-black uppercase tracking-tight text-white sm:text-6xl">
              <AnimatedCounter value={mileageNum} duration={1100} start={perfVisible} />
              <span className="ml-2 text-2xl font-black text-red-500">{mileageUnit}</span>
            </p>
            <p className="mt-3 text-sm text-white/75">{bike.fuelCapacity}</p>
          </div>
        </div>

        {/* Bottom Split Brand / Model Watermark */}
        <div className="relative z-10 mx-auto mt-12 flex w-full max-w-7xl items-center justify-between border-t border-white/10 pt-5 text-xs font-black uppercase tracking-[0.35em] text-white/45 sm:text-sm">
          <span>{bike.brand}</span>
          <span>{bike.name}</span>
        </div>
      </section>

      {/* ===== STAGE 3: ENGINEERING GLASS CARDS ===== */}
      <section
        ref={engRef}
        className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10"
      >
        <div className="grid items-stretch gap-6 lg:grid-cols-2">
          {/* Left Glass Card: Rating & Story */}
          <div
            className={`scroll-reveal-left flex flex-col justify-between rounded-3xl border border-white/20 bg-black/50 p-7 backdrop-blur-xl sm:p-8 ${
              engVisible ? "is-visible" : ""
            }`}
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500">
                Rider Overview
              </p>
              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-6xl font-black text-white">
                  <AnimatedCounter
                    value={ratingNum}
                    decimals={1}
                    duration={1000}
                    start={engVisible}
                  />
                </span>
                <span className="text-xl font-bold text-red-500">/ 5.0 ★</span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base">
                {bike.description}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-white">
                {bike.brand}
              </span>
              <span className="rounded-full border border-red-500/40 bg-red-600/20 px-3 py-1 text-xs font-bold text-red-300">
                {bike.category}
              </span>
              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-bold text-white">
                {bike.weight}
              </span>
            </div>
          </div>

          {/* Right Glass Card: Powerful & Refined */}
          <div
            className={`scroll-reveal-right flex flex-col justify-between rounded-3xl border border-white/20 bg-black/50 p-7 backdrop-blur-xl sm:p-8 ${
              engVisible ? "is-visible" : ""
            }`}
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-500">
                Engineering
              </p>
              <h3 className="mt-2 text-3xl font-black uppercase tracking-tight text-white">
                {isElectric ? "Powerful & Silent" : "Powerful & Refined"}
              </h3>
              <p className="mt-2 text-sm text-white/75">
                {bike.engine} paired with {bike.transmission}.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              {specItems.slice(0, 4).map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl border border-white/10 bg-white/5 p-3.5"
                >
                  <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">
                    {spec.label}
                  </p>
                  <p className="mt-1 text-sm font-bold text-white">{spec.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== CONFIGURE & ORDER PANEL + FULL SPECS ===== */}
      <section
        ref={buyRef}
        className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 lg:px-10"
      >
        <div
          className={`scroll-reveal rounded-3xl border border-white/20 bg-white/10 p-6 shadow-[0_0_25px_5px_rgba(255,255,255,0.08)] backdrop-blur-[12px] sm:p-8 ${
            buyVisible ? "is-visible" : ""
          }`}
        >
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="flex-1">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-red-400">
                Configure Your Ride
              </p>
              <h2 className="mt-1 text-3xl font-bold text-white">
                {bike.name} — <span className="text-red-500">{bike.price}</span>
              </h2>

              {/* Colors */}
              {bike.colors?.length > 0 && (
                <div className="mt-5">
                  <p className="text-sm font-bold text-white">
                    Color: <span className="text-red-400">{selectedColor}</span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {bike.colors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`rounded-lg border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                          selectedColor === color
                            ? "border-red-500 bg-red-600 text-white"
                            : "border-white/25 bg-white/10 text-white hover:border-red-400"
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity & Total */}
              <div className="mt-5 flex flex-wrap items-center gap-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white/75">
                    Quantity
                  </p>
                  <div className="mt-1.5 inline-flex items-center rounded-lg border border-white/25 bg-black/40">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3.5 py-1.5 text-lg font-bold text-white hover:text-red-400 cursor-pointer"
                    >
                      −
                    </button>
                    <span className="min-w-10 text-center text-base font-bold text-white">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="px-3.5 py-1.5 text-lg font-bold text-white hover:text-red-400 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white/75">
                    Estimated Total
                  </p>
                  <p className="mt-1.5 text-2xl font-bold text-white">
                    {formatINR(bike.numericPrice * quantity)}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 sm:flex-row lg:w-72 lg:flex-col">
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full rounded-xl bg-red-600 px-6 py-3 font-bold text-white shadow-xl transition hover:bg-red-700 cursor-pointer"
              >
                Buy Now (OTP Verified)
              </button>
              <button
                type="button"
                onClick={() => addToCart(bike.id, quantity, selectedColor)}
                className="w-full rounded-xl border border-white bg-white/10 px-6 py-3 font-bold text-white transition hover:bg-white hover:text-black cursor-pointer"
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() => toggleSave(bike.id)}
                className={`w-full rounded-xl border px-5 py-2.5 font-bold transition cursor-pointer ${
                  saved
                    ? "border-red-500 bg-red-600/30 text-red-200"
                    : "border-white/30 bg-white/10 text-white hover:border-red-500 hover:text-red-400"
                }`}
              >
                {saved ? "Saved ♥" : "Save Bike ♡"}
              </button>
            </div>
          </div>

          {/* Full 8-Spec Grid */}
          <div className="mt-8 border-t border-white/15 pt-6">
            <h3 className="text-xl font-bold text-white">
              Full <span className="text-red-500">Specifications</span>
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {specItems.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-xl border border-white/15 bg-black/35 p-4"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-white/65">
                    {spec.label}
                  </p>
                  <p className="mt-1 text-sm font-bold text-white">{spec.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related Bikes */}
        {relatedBikes.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-white">
                More in <span className="text-red-600">{bike.category}</span>
              </h2>
              <button
                type="button"
                onClick={scrollToConfigure}
                className="text-xs font-bold uppercase tracking-wider text-white/65 hover:text-red-400 transition cursor-pointer"
              >
                ↑ Configure
              </button>
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedBikes.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/shop/${item.id}`)}
                  className="cursor-pointer overflow-hidden rounded-2xl border border-white/20 bg-white/10 backdrop-blur-[10px] transition duration-300 hover:scale-[1.03]"
                >
                  <img
                    src={item.img}
                    alt={item.name}
                    className="h-44 w-full object-cover"
                  />
                  <div className="p-4">
                    <p className="font-bold text-white">{item.name}</p>
                    <div className="mt-1 flex items-center justify-between text-sm font-bold text-white/90">
                      <span>{item.price}</span>
                      <span>⭐ {item.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* OTP Verification Modal */}
      <OtpModal
        isOpen={otpOpen}
        onClose={() => setOtpOpen(false)}
        items={pendingOrderItems}
        onVerified={handleOtpVerified}
      />

      {/* Order Confirmation Modal */}
      {orderConfirmation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setOrderConfirmation(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-white/20 bg-zinc-950/95 p-6 text-center text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-600 text-2xl font-bold">
              ✓
            </div>
            <h3 className="mt-4 text-2xl font-bold">Booking Confirmed!</h3>
            <p className="mt-2 text-sm text-gray-300">
              Order ID: <span className="font-bold text-red-400">{orderConfirmation.id}</span>
            </p>
            <p className="mt-1 text-sm text-gray-300">
              Total:{" "}
              <span className="font-bold text-white">
                {formatINR(orderConfirmation.total_amount)}
              </span>
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setOrderConfirmation(null)}
                className="rounded-lg border border-white/25 px-4 py-2 text-sm font-bold text-white hover:bg-white/10 cursor-pointer"
              >
                Continue Browsing
              </button>
              <Link
                to="/orders"
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white hover:bg-red-700"
              >
                View Orders
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
