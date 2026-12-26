import { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { formatINR } from "../data/bikes";

export default function OtpModal({ isOpen, onClose, items = [], onVerified }) {
  const { user, sendOrderOtp, verifyOrderOtp } = useApp();
  const [step, setStep] = useState("contact"); // "contact" | "verify"
  const [contact, setContact] = useState("");
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [otpMeta, setOtpMeta] = useState(null);
  const [expiresLeft, setExpiresLeft] = useState(0);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  const totalAmount = items.reduce(
    (sum, item) => sum + item.bike.numericPrice * item.quantity,
    0
  );
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!isOpen) return;
    setStep("contact");
    setContact(user?.phone || user?.email || "");
    setDigits(["", "", "", "", "", ""]);
    setOtpMeta(null);
    setExpiresLeft(0);
    setResendCooldown(0);
    setError("");
    setLoading(false);
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || step !== "verify") return;
    const timer = setInterval(() => {
      setExpiresLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, step]);

  if (!isOpen) return null;

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setError("");
    setLoading(true);
    const res = await sendOrderOtp(contact);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || "Failed to send OTP.");
      return;
    }
    setOtpMeta(res);
    setExpiresLeft(res.expiresIn || 300);
    setResendCooldown(30);
    setDigits(["", "", "", "", "", ""]);
    setStep("verify");
    setTimeout(() => inputRefs.current[0]?.focus(), 80);
  };

  const handleDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, "");
    setError("");

    if (clean.length > 1) {
      // Handle pasting full OTP
      const next = [...digits];
      clean.slice(0, 6).split("").forEach((ch, i) => {
        if (index + i < 6) next[index + i] = ch;
      });
      setDigits(next);
      const focusIdx = Math.min(5, index + clean.length);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length < 6) {
      setError("Please enter all 6 digits of the OTP.");
      return;
    }
    setError("");
    setLoading(true);
    const res = await verifyOrderOtp({
      otpId: otpMeta?.otpId,
      code,
      mode: otpMeta?.mode,
    });
    if (!res.ok) {
      setLoading(false);
      setError(res.error || "Invalid OTP.");
      return;
    }
    const orderRes = await onVerified(res.otpId);
    setLoading(false);
    if (orderRes && !orderRes.ok) {
      setError(orderRes.error || "Could not complete order.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl border border-white/20 bg-zinc-950/95 p-6 text-white shadow-2xl backdrop-blur-xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-red-500">
              Secure Checkout
            </p>
            <h2 className="mt-1 text-2xl font-bold">OTP Verification</h2>
          </div>
          <button
            type="button"
            aria-label="Close OTP modal"
            onClick={onClose}
            className="rounded-lg border border-white/20 px-2.5 py-1 text-sm font-bold text-white transition hover:border-red-600 hover:bg-red-600 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Mini Order Summary */}
        <div className="mt-4 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="truncate font-semibold text-white/90">
              {items.length === 1
                ? `${items[0].bike.name}${items[0].color ? ` (${items[0].color})` : ""}`
                : `${totalQty} bikes in your order`}
            </span>
            <span className="shrink-0 font-bold text-red-400">
              {formatINR(totalAmount)}
            </span>
          </div>
        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-red-500/50 bg-red-950/70 px-3.5 py-2 text-center text-xs font-semibold text-red-200">
            {error}
          </p>
        )}

        {step === "contact" ? (
          <form onSubmit={handleSendOtp} className="mt-5 flex flex-col gap-4">
            <div>
              <label
                htmlFor="otp-contact"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-white/80"
              >
                Phone Number or Email
              </label>
              <input
                id="otp-contact"
                type="text"
                value={contact}
                onChange={(e) => {
                  setContact(e.target.value);
                  setError("");
                }}
                placeholder="e.g. 9876543210 or you@example.com"
                autoFocus
                className="w-full rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white placeholder-white/50 outline-none focus:border-red-500"
              />
              <p className="mt-1.5 text-xs text-white/60">
                We&apos;ll send a 6-digit one-time password to confirm your purchase.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-white/25 py-2.5 text-sm font-bold text-white transition hover:bg-white/10 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white shadow-lg transition hover:bg-red-700 disabled:opacity-60 cursor-pointer"
              >
                {loading ? "Sending..." : "Send OTP"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="mt-5 flex flex-col gap-4">
            <div className="text-center">
              <p className="text-xs text-white/80">
                Enter the 6-digit code sent to{" "}
                <span className="font-bold text-white">{otpMeta?.contact}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setStep("contact");
                  setError("");
                }}
                className="mt-1 text-xs font-bold text-red-400 hover:underline cursor-pointer"
              >
                Change phone / email
              </button>
            </div>

            {/* Demo OTP Helper Banner (visible in dev/local mode) */}
            {otpMeta?.demoOtp && (
              <div className="flex items-center justify-between rounded-xl border border-red-500/40 bg-red-600/15 px-3.5 py-2 text-xs">
                <span className="text-white/85">
                  Demo OTP:{" "}
                  <strong className="tracking-widest text-white">{otpMeta.demoOtp}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setDigits(otpMeta.demoOtp.split(""));
                    setError("");
                  }}
                  className="font-bold text-red-400 hover:text-red-300 cursor-pointer"
                >
                  Auto-fill
                </button>
              </div>
            )}

            {/* 6-digit OTP Boxes */}
            <div className="flex justify-center gap-2 sm:gap-2.5">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  aria-label={`OTP digit ${index + 1}`}
                  value={digit}
                  onChange={(e) => handleDigitChange(index, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(index, e)}
                  className="h-12 w-11 rounded-xl border border-white/25 bg-white/10 text-center text-xl font-bold text-white outline-none transition focus:border-red-500 focus:bg-red-600/20 sm:h-13 sm:w-12"
                />
              ))}
            </div>

            {/* Timer & Resend */}
            <div className="flex items-center justify-between text-xs text-white/70">
              <span>
                {expiresLeft > 0 ? (
                  <>
                    Expires in <strong className="text-white">{formatTimer(expiresLeft)}</strong>
                  </>
                ) : (
                  <span className="font-bold text-red-400">OTP expired</span>
                )}
              </span>
              <button
                type="button"
                disabled={resendCooldown > 0 || loading}
                onClick={handleSendOtp}
                className="font-bold text-red-400 transition hover:text-red-300 disabled:text-white/40 cursor-pointer disabled:cursor-not-allowed"
              >
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend OTP"}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || expiresLeft === 0}
              className="w-full rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white shadow-lg transition hover:bg-red-700 disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Verifying..." : "Verify & Confirm Order"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
