import { useState } from "react";
import { useApp } from "../context/AppContext";

export default function Contact() {
  const { user, submitContact } = useApp();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    subject: "",
    message: "",
  });
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
    setSent(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in your name, email, and message.");
      return;
    }
    setSubmitting(true);
    const res = await submitContact(form);
    setSubmitting(false);
    if (res.ok) {
      setSent(true);
      setForm({
        name: user?.name || "",
        email: user?.email || "",
        phone: user?.phone || "",
        subject: "",
        message: "",
      });
    } else {
      setError(res.error || "Could not send message. Please try again.");
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] w-full bg-gradient-to-b from-black/65 via-black/75 to-zinc-950/92">
      <section className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-10">
        <div className="hero-rise mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/95 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-green-400" />
            </span>
            Showroom Open Daily • 9:30 AM – 8:30 PM
          </div>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-white drop-shadow-lg sm:text-5xl">
            Contact{" "}
            <span className="bg-gradient-to-r from-red-500 via-red-600 to-orange-400 bg-clip-text text-transparent">
              BikeHub
            </span>
          </h1>
          <p className="mt-2 max-w-xl text-base text-white/80 sm:text-lg">
            Book a test ride, ask about pricing or colors, or speak with our showroom team.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Showroom Info */}
          <div className="flex flex-col gap-5 rounded-3xl border border-white/15 bg-white/[0.06] p-6 backdrop-blur-xl sm:p-7 lg:col-span-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-red-400">
                Visit Us
              </p>
              <h2 className="mt-1 text-2xl font-black text-white">Showroom Details</h2>
            </div>

            <div className="space-y-3.5 text-sm text-white/90">
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4 transition hover:border-red-500/45">
                <p className="text-[11px] font-bold uppercase tracking-widest text-red-400">
                  Address
                </p>
                <p className="mt-1 font-medium">
                  128 Anna Salai, Guindy, Chennai, Tamil Nadu 600032
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4 transition hover:border-red-500/45">
                <p className="text-[11px] font-bold uppercase tracking-widest text-red-400">
                  Phone
                </p>
                <p className="mt-1 font-medium">+91 98765 43210</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4 transition hover:border-red-500/45">
                <p className="text-[11px] font-bold uppercase tracking-widest text-red-400">
                  Email
                </p>
                <p className="mt-1 font-medium">support@bikehub.in</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/40 p-4 transition hover:border-red-500/45">
                <p className="text-[11px] font-bold uppercase tracking-widest text-red-400">
                  Opening Hours
                </p>
                <p className="mt-1 font-medium">Mon – Sun: 9:30 AM – 8:30 PM</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-4 rounded-3xl border border-white/15 bg-black/50 p-6 shadow-[0_20px_50px_rgba(0,0,0,0.4)] backdrop-blur-xl sm:p-8 lg:col-span-3"
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-red-400">
                Direct Inquiry
              </p>
              <h2 className="mt-1 text-2xl font-black text-white">Send a Message</h2>
            </div>

            {error && (
              <p className="rounded-xl border border-red-500/50 bg-red-950/60 px-4 py-2.5 text-sm font-semibold text-red-200">
                {error}
              </p>
            )}
            {sent && (
              <p className="rounded-xl border border-green-500/50 bg-green-950/60 px-4 py-2.5 text-sm font-semibold text-green-200">
                Thanks! Your message has been sent successfully.
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/75">
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/45 outline-none transition focus:border-red-500"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/75">
                  Email *
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/45 outline-none transition focus:border-red-500"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-phone" className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/75">
                  Phone
                </label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/45 outline-none transition focus:border-red-500"
                />
              </div>
              <div>
                <label htmlFor="contact-subject" className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/75">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Book a test ride"
                  className="w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/45 outline-none transition focus:border-red-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-white/75">
                Message *
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={5}
                value={form.message}
                onChange={handleChange}
                placeholder="Tell us which bike you're interested in..."
                className="w-full resize-none rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/45 outline-none transition focus:border-red-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-sheen mt-2 w-full rounded-xl bg-red-600 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_28px_rgba(220,38,38,0.4)] transition hover:bg-red-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Sending..." : "Send Message →"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
