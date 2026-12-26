import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

/**
 * Thin glowing red scroll-progress bar pinned along the bottom edge of the navbar.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);
  const { pathname } = useLocation();

  useEffect(() => {
    function update() {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100)));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-20 z-50 h-[2.5px] bg-white/5"
    >
      <div
        className="h-full bg-gradient-to-r from-red-700 via-red-500 to-orange-400 shadow-[0_0_12px_rgba(239,68,68,0.85)] transition-[width] duration-100 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

/**
 * Reusable scroll-triggered reveal wrapper supporting:
 * variant: "up" | "left" | "right" | "zoom" | "flip"
 */
export function ScrollReveal({
  children,
  variant = "up",
  delay = 0,
  threshold = 0.12,
  className = "",
}) {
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

  const variantClass =
    variant === "left"
      ? "scroll-reveal-left"
      : variant === "right"
        ? "scroll-reveal-right"
        : variant === "zoom"
          ? "scroll-reveal-zoom"
          : variant === "flip"
            ? "scroll-reveal-flip"
            : "scroll-reveal";

  return (
    <div
      ref={ref}
      className={`${variantClass} ${visible ? "is-visible" : ""} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}
