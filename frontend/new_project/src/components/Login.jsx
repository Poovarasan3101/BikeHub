import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function Login() {
  const { user, login, register, logout } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const isSignUp = location.pathname.toLowerCase() === "/register";

  // Sign In state
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Sign Up state
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [showRegPw, setShowRegPw] = useState(false);
  const [regError, setRegError] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  const switchMode = (mode) => {
    setLoginError("");
    setRegError("");
    navigate(mode === "signup" ? "/register" : "/login");
  };

  const handleLoginChange = (e) => {
    setLoginForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setLoginError("");
  };

  const handleRegChange = (e) => {
    setRegForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setRegError("");
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!loginForm.email.trim() || !loginForm.password) {
      setLoginError("Please enter your email and password.");
      return;
    }
    setLoginLoading(true);
    const res = await login(loginForm);
    setLoginLoading(false);
    if (res.ok) {
      navigate("/collection");
    } else {
      setLoginError(res.error || "Login failed.");
    }
  };

  const handleRegSubmit = async (e) => {
    e.preventDefault();
    if (!regForm.name.trim() || !regForm.email.trim() || !regForm.password) {
      setRegError("Please fill in your name, email, and password.");
      return;
    }
    if (regForm.password.length < 6) {
      setRegError("Password must be at least 6 characters long.");
      return;
    }
    if (regForm.phone && regForm.phone.replace(/\D/g, "").length < 10) {
      setRegError("Please enter a valid 10-digit phone number.");
      return;
    }
    setRegLoading(true);
    const res = await register(regForm);
    setRegLoading(false);
    if (res.ok) {
      navigate("/collection");
    } else {
      setRegError(res.error || "Registration failed.");
    }
  };

  if (user) {
    return (
      <section className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-4xl items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center text-black shadow-2xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-700 text-2xl font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h1 className="mt-4 text-2xl font-bold">Welcome, {user.name}!</h1>
          <p className="mt-1 text-sm text-gray-600">{user.email}</p>
          {user.phone && <p className="text-sm text-gray-600">{user.phone}</p>}

          <div className="mt-6 grid grid-cols-2 gap-3">
            <Link
              to="/saved"
              className="rounded-lg bg-red-100 py-2.5 text-sm font-bold text-red-800 hover:bg-red-200 transition"
            >
              Saved Bikes
            </Link>
            <Link
              to="/cart"
              className="rounded-lg bg-red-100 py-2.5 text-sm font-bold text-red-800 hover:bg-red-200 transition"
            >
              My Cart
            </Link>
            <Link
              to="/orders"
              className="rounded-lg bg-red-100 py-2.5 text-sm font-bold text-red-800 hover:bg-red-200 transition"
            >
              My Orders
            </Link>
            <Link
              to="/collection"
              className="rounded-lg bg-red-100 py-2.5 text-sm font-bold text-red-800 hover:bg-red-200 transition"
            >
              Collection
            </Link>
          </div>

          <button
            type="button"
            onClick={logout}
            className="mt-6 w-full rounded-lg bg-red-600 py-2.5 font-bold text-white shadow-lg transition hover:bg-red-700 cursor-pointer"
          >
            Logout
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="flex min-h-[calc(100vh-5rem)] w-full items-center justify-center bg-gradient-to-b from-black/55 via-black/45 to-zinc-950/75 px-4 py-8">
      {/* Desktop: Compact Equal 50/50 Split Container with Smooth Sliding Red Overlay */}
      <div className="hero-rise relative hidden h-[440px] w-full max-w-[780px] overflow-hidden rounded-3xl border border-white/20 bg-white shadow-[0_30px_90px_rgba(0,0,0,0.65)] md:block">
        {/* LEFT HALF: Sign In Form */}
        <form
          onSubmit={handleLoginSubmit}
          aria-hidden={isSignUp}
          className={`absolute left-0 top-0 z-10 flex h-full w-1/2 flex-col items-center justify-center gap-3 px-8 text-black transition-all duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
            isSignUp
              ? "pointer-events-none translate-x-10 opacity-0"
              : "pointer-events-auto translate-x-0 opacity-100"
          }`}
        >
          <div className="text-center">
            <h1 className="text-2xl font-bold">Sign In</h1>
            <p className="mt-0.5 text-xs text-gray-500">Use your BikeHub account</p>
          </div>

          {loginError && (
            <p className="w-full max-w-[270px] rounded-md border border-red-400 bg-red-50 px-3 py-1.5 text-center text-xs font-semibold text-red-700">
              {loginError}
            </p>
          )}

          <input
            id="login-email"
            name="email"
            type="email"
            value={loginForm.email}
            onChange={handleLoginChange}
            placeholder="Email"
            autoComplete="email"
            tabIndex={isSignUp ? -1 : 0}
            className="w-full max-w-[270px] rounded-md border border-gray-100 bg-red-300 px-3.5 py-2 text-sm text-black placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
          />

          <div className="relative w-full max-w-[270px]">
            <input
              id="login-password"
              name="password"
              type={showLoginPw ? "text" : "password"}
              value={loginForm.password}
              onChange={handleLoginChange}
              placeholder="Password"
              autoComplete="current-password"
              tabIndex={isSignUp ? -1 : 0}
              className="w-full rounded-md border border-gray-100 bg-red-300 px-3.5 py-2 pr-12 text-sm text-black placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="button"
              tabIndex={isSignUp ? -1 : 0}
              onClick={() => setShowLoginPw((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-800 hover:text-red-800 cursor-pointer"
            >
              {showLoginPw ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            disabled={loginLoading}
            tabIndex={isSignUp ? -1 : 0}
            className="btn-sheen mt-1 w-full max-w-[270px] rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white shadow-lg transition duration-300 hover:bg-red-700 disabled:opacity-60 cursor-pointer"
          >
            {loginLoading ? "Signing In..." : "Sign In"}
          </button>

          <p className="text-xs text-gray-500">
            New to BikeHub?{" "}
            <button
              type="button"
              tabIndex={isSignUp ? -1 : 0}
              onClick={() => switchMode("signup")}
              className="font-bold text-red-600 hover:underline cursor-pointer"
            >
              Create an account
            </button>
          </p>
        </form>

        {/* RIGHT HALF: Sign Up Form */}
        <form
          onSubmit={handleRegSubmit}
          aria-hidden={!isSignUp}
          className={`absolute right-0 top-0 z-10 flex h-full w-1/2 flex-col items-center justify-center gap-2.5 px-8 text-black transition-all duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
            isSignUp
              ? "pointer-events-auto translate-x-0 opacity-100"
              : "pointer-events-none -translate-x-10 opacity-0"
          }`}
        >
          <div className="text-center">
            <h1 className="text-2xl font-bold">Sign Up</h1>
            <p className="mt-0.5 text-xs text-gray-500">Create your BikeHub account</p>
          </div>

          {regError && (
            <p className="w-full max-w-[270px] rounded-md border border-red-400 bg-red-50 px-3 py-1.5 text-center text-xs font-semibold text-red-700">
              {regError}
            </p>
          )}

          <input
            id="register-name"
            name="name"
            type="text"
            value={regForm.name}
            onChange={handleRegChange}
            placeholder="Name"
            autoComplete="name"
            tabIndex={isSignUp ? 0 : -1}
            className="w-full max-w-[270px] rounded-md border border-gray-100 bg-red-300 px-3.5 py-2 text-sm text-black placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
          />

          <input
            id="register-email"
            name="email"
            type="email"
            value={regForm.email}
            onChange={handleRegChange}
            placeholder="Email"
            autoComplete="email"
            tabIndex={isSignUp ? 0 : -1}
            className="w-full max-w-[270px] rounded-md border border-gray-100 bg-red-300 px-3.5 py-2 text-sm text-black placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
          />

          <input
            id="register-phone"
            name="phone"
            type="tel"
            value={regForm.phone}
            onChange={handleRegChange}
            placeholder="Phone Number"
            autoComplete="tel"
            tabIndex={isSignUp ? 0 : -1}
            className="w-full max-w-[270px] rounded-md border border-gray-100 bg-red-300 px-3.5 py-2 text-sm text-black placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
          />

          <div className="relative w-full max-w-[270px]">
            <input
              id="register-password"
              name="password"
              type={showRegPw ? "text" : "password"}
              value={regForm.password}
              onChange={handleRegChange}
              placeholder="Password (min 6 chars)"
              autoComplete="new-password"
              tabIndex={isSignUp ? 0 : -1}
              className="w-full rounded-md border border-gray-100 bg-red-300 px-3.5 py-2 pr-12 text-sm text-black placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <button
              type="button"
              tabIndex={isSignUp ? 0 : -1}
              onClick={() => setShowRegPw((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-800 hover:text-red-800 cursor-pointer"
            >
              {showRegPw ? "Hide" : "Show"}
            </button>
          </div>

          <button
            type="submit"
            disabled={regLoading}
            tabIndex={isSignUp ? 0 : -1}
            className="btn-sheen mt-1 w-full max-w-[270px] rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white shadow-lg transition duration-300 hover:bg-red-700 disabled:opacity-60 cursor-pointer"
          >
            {regLoading ? "Creating Account..." : "Sign Up"}
          </button>

          <p className="text-xs text-gray-500">
            Already registered?{" "}
            <button
              type="button"
              tabIndex={isSignUp ? 0 : -1}
              onClick={() => switchMode("signin")}
              className="font-bold text-red-600 hover:underline cursor-pointer"
            >
              Sign in here
            </button>
          </p>
        </form>

        {/* SLIDING RED OVERLAY PANEL (Exactly 50% width, glides smoothly left ↔ right) */}
        <div
          className={`absolute left-0 top-0 z-20 h-full w-1/2 overflow-hidden bg-red-700 shadow-2xl transition-all duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
            isSignUp
              ? "translate-x-0 rounded-tl-none rounded-bl-none rounded-tr-[7pc] rounded-br-[7pc]"
              : "translate-x-full rounded-tr-none rounded-br-none rounded-tl-[7pc] rounded-bl-[7pc]"
          }`}
        >
          {/* Double-width inner sliding track for smooth text swap */}
          <div
            className={`flex h-full w-[200%] transition-transform duration-700 ease-[cubic-bezier(0.77,0,0.175,1)] ${
              isSignUp ? "translate-x-0" : "-translate-x-1/2"
            }`}
          >
            {/* Left Overlay Content (shown when Sign Up is active) */}
            <div className="flex h-full w-1/2 flex-col items-center justify-center gap-3 px-8 text-center">
              <h2 className="text-2xl font-bold text-white">Welcome Back!</h2>
              <p className="max-w-[240px] text-xs leading-relaxed font-bold text-white/95">
                Already have an account? Please sign in to access your saved bikes and cart.
              </p>
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className="mt-3 w-full max-w-[210px] rounded-lg bg-white px-4 py-2 text-sm font-bold text-black shadow-lg transition duration-300 hover:bg-gray-200 cursor-pointer"
              >
                Sign In
              </button>
            </div>

            {/* Right Overlay Content (shown when Sign In is active) */}
            <div className="flex h-full w-1/2 flex-col items-center justify-center gap-3 px-8 text-center">
              <h2 className="text-2xl font-bold text-white">Hello, Friend!</h2>
              <p className="max-w-[240px] text-xs leading-relaxed font-bold text-white/95">
                Register with your personal details to use all of BikeHub&apos;s features.
              </p>
              <button
                type="button"
                onClick={() => switchMode("signup")}
                className="mt-3 w-full max-w-[210px] rounded-lg bg-white px-4 py-2 text-sm font-bold text-black shadow-lg transition duration-300 hover:bg-gray-200 cursor-pointer"
              >
                Sign Up
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: Stacked Card with Equal Height & Smooth Red Toggle Header */}
      <div className="w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl md:hidden">
        <div className="relative flex bg-red-700 p-1.5">
          <div
            className={`absolute bottom-1.5 top-1.5 w-[calc(50%-0.375rem)] rounded-xl bg-white shadow transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)] ${
              isSignUp ? "translate-x-[calc(100%+0.375rem)]" : "translate-x-0"
            }`}
          />
          <button
            type="button"
            onClick={() => switchMode("signin")}
            className={`relative z-10 flex-1 py-2 text-sm font-bold transition-colors duration-300 cursor-pointer ${
              !isSignUp ? "text-red-700" : "text-white"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`relative z-10 flex-1 py-2 text-sm font-bold transition-colors duration-300 cursor-pointer ${
              isSignUp ? "text-red-700" : "text-white"
            }`}
          >
            Sign Up
          </button>
        </div>

        <div className="overflow-hidden">
          <div
            className={`flex h-[360px] w-[200%] transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)] ${
              isSignUp ? "-translate-x-1/2" : "translate-x-0"
            }`}
          >
            {/* Mobile Sign In */}
            <form onSubmit={handleLoginSubmit} className="flex h-full w-1/2 flex-col justify-center gap-3 p-6 text-black">
              <div className="text-center">
                <h1 className="text-2xl font-bold">Sign In</h1>
                <p className="text-xs text-gray-500">Use your BikeHub account</p>
              </div>
              {loginError && (
                <p className="rounded-md border border-red-400 bg-red-50 px-3 py-1.5 text-center text-xs font-semibold text-red-700">
                  {loginError}
                </p>
              )}
              <input
                name="email"
                type="email"
                value={loginForm.email}
                onChange={handleLoginChange}
                placeholder="Email"
                className="w-full rounded-md bg-red-300 px-3.5 py-2 text-sm text-black placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <input
                name="password"
                type="password"
                value={loginForm.password}
                onChange={handleLoginChange}
                placeholder="Password"
                className="w-full rounded-md bg-red-300 px-3.5 py-2 text-sm text-black placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <button
                type="submit"
                disabled={loginLoading}
                className="mt-1 w-full rounded-lg bg-red-600 py-2 text-sm font-bold text-white shadow-lg hover:bg-red-700 cursor-pointer"
              >
                {loginLoading ? "Signing In..." : "Sign In"}
              </button>
            </form>

            {/* Mobile Sign Up */}
            <form onSubmit={handleRegSubmit} className="flex h-full w-1/2 flex-col justify-center gap-2.5 p-6 text-black">
              <div className="text-center">
                <h1 className="text-2xl font-bold">Sign Up</h1>
                <p className="text-xs text-gray-500">Create your BikeHub account</p>
              </div>
              {regError && (
                <p className="rounded-md border border-red-400 bg-red-50 px-3 py-1.5 text-center text-xs font-semibold text-red-700">
                  {regError}
                </p>
              )}
              <input
                name="name"
                type="text"
                value={regForm.name}
                onChange={handleRegChange}
                placeholder="Name"
                className="w-full rounded-md bg-red-300 px-3.5 py-2 text-sm text-black placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <input
                name="email"
                type="email"
                value={regForm.email}
                onChange={handleRegChange}
                placeholder="Email"
                className="w-full rounded-md bg-red-300 px-3.5 py-2 text-sm text-black placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <input
                name="phone"
                type="tel"
                value={regForm.phone}
                onChange={handleRegChange}
                placeholder="Phone Number"
                className="w-full rounded-md bg-red-300 px-3.5 py-2 text-sm text-black placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <input
                name="password"
                type="password"
                value={regForm.password}
                onChange={handleRegChange}
                placeholder="Password (min 6 chars)"
                className="w-full rounded-md bg-red-300 px-3.5 py-2 text-sm text-black placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <button
                type="submit"
                disabled={regLoading}
                className="mt-1 w-full rounded-lg bg-red-600 py-2 text-sm font-bold text-white shadow-lg hover:bg-red-700 cursor-pointer"
              >
                {regLoading ? "Creating Account..." : "Sign Up"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
