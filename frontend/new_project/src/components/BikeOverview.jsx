import { useEffect, useRef, useState } from "react";

export function useRevealOnScroll(threshold = 0.2) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, visible];
}

export function extractNumber(str, fallback = 0) {
  if (!str) return fallback;
  const match = String(str).replace(/,/g, "").match(/(\d+(\.\d+)?)/);
  return match ? parseFloat(match[1]) : fallback;
}

export function extractUnit(str, fallback = "") {
  if (!str) return fallback;
  const match = String(str).match(/[0-9.,]+\s*(.+)$/);
  return match ? match[1].trim() : fallback;
}

export function AnimatedCounter({ value, decimals = 0, duration = 1200, start = true }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!start) return;
    let rafId;
    const startTime = performance.now();

    function tick(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value, duration, start]);

  return <>{decimals > 0 ? display.toFixed(decimals) : Math.round(display)}</>;
}

export function RadialGauge({ label, value, max, unit, decimals = 0, active = true }) {
  const size = 96;
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(1, Math.max(0.05, value / max));
  const arcLength = circumference * 0.78;
  const dashOffset = active ? arcLength * (1 - ratio) : arcLength;

  return (
    <div className="flex flex-col items-center rounded-2xl border border-white/15 bg-black/55 px-3 py-2.5 backdrop-blur-md">
      <div className="relative flex h-[96px] w-[96px] items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="rotate-[130deg]"
        >
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth={stroke}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />
          {/* Progress */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#dc2626"
            strokeWidth={stroke}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            style={{
              transition: "stroke-dashoffset 1.3s cubic-bezier(0.22, 1, 0.36, 1) 0.7s",
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xl font-black leading-none text-white">
            <AnimatedCounter value={value} decimals={decimals} duration={1300} start={active} />
          </span>
          <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-red-400">
            {unit}
          </span>
        </div>
      </div>
      <span className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-white/75">
        {label}
      </span>
    </div>
  );
}

export function BikeIntroOverlay({ bikeName, onDone }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const startTime = performance.now();
    let rafId;

    function tick(now) {
      const progress = Math.min(1, (now - startTime) / 720);
      setCount(Math.round(progress * 100));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    }
    rafId = requestAnimationFrame(tick);

    const timer = setTimeout(() => {
      onDone?.();
    }, 1080);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
    };
  }, [onDone]);

  return (
    <div
      onClick={onDone}
      className="bike-intro-curtain fixed inset-0 z-[60] flex cursor-pointer flex-col items-center justify-center bg-[#090909] px-6"
    >
      <div className="flex w-full max-w-4xl flex-col items-start">
        <div className="flex w-full items-baseline justify-between">
          <span className="text-7xl font-black tracking-tighter text-red-600 sm:text-8xl lg:text-9xl">
            {String(count).padStart(2, "0")}
          </span>
          <span className="text-right text-xs font-bold uppercase tracking-[0.25em] text-white/50 sm:text-sm">
            {bikeName}
          </span>
        </div>

        {/* Animated Wireframe Motorcycle Outline */}
        <svg
          viewBox="0 0 640 260"
          className="bike-wireframe-draw mx-auto mt-2 w-full max-w-2xl"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Wheels */}
          <circle cx="145" cy="185" r="56" />
          <circle cx="145" cy="185" r="36" strokeOpacity="0.6" />
          <circle cx="145" cy="185" r="10" />
          <circle cx="495" cy="185" r="56" />
          <circle cx="495" cy="185" r="36" strokeOpacity="0.6" />
          <circle cx="495" cy="185" r="10" />
          {/* Frame & Body */}
          <path d="M145 185 L235 120 L355 118 L430 90 L495 185" />
          <path d="M235 120 L210 105 L165 110 L135 135" />
          <path d="M250 118 C275 88 335 80 390 95 L425 118" />
          <path d="M210 128 L295 185 L395 185 L430 122" />
          <path d="M145 185 L295 185" />
          {/* Exhaust & Handlebar */}
          <path d="M295 185 L205 170 L105 172" stroke="#dc2626" strokeWidth="3.5" />
          <path d="M430 90 L410 62 L385 62" />
          <path d="M438 98 L462 112 L455 128 L432 120" />
          <line x1="255" y1="145" x2="355" y2="145" strokeOpacity="0.5" />
          <line x1="270" y1="160" x2="345" y2="160" strokeOpacity="0.5" />
        </svg>
      </div>
    </div>
  );
}

export function ScrollProgressRail() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function handleScroll() {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / scrollable)));
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="pointer-events-none fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 lg:flex xl:right-6">
      <div className="relative h-44 w-[2px] rounded-full bg-white/20">
        <div
          className="absolute left-0 top-0 w-full rounded-full bg-red-600 transition-all duration-150"
          style={{ height: `${progress * 100}%` }}
        />
        <span
          className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_12px_rgba(220,38,38,0.9)] transition-all duration-150"
          style={{ top: `${progress * 100}%` }}
        />
      </div>
    </div>
  );
}
