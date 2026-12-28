import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Logo from "../assets/images/nav/bike-logo.svg";
import { useApp } from "../context/AppContext";

const navLinks = [
  { to: "/", label: "Home" },
  { to: "/collection", label: "Collections" },
  { to: "/shop", label: "Shop" },
  { to: "/contact", label: "Contact" },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout, cartCount, savedIds } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  const currentPath = location.pathname.toLowerCase();
  const isAuthPage = currentPath === "/login" || currentPath === "/register";
  const isSavedPage = currentPath === "/saved";
  const isCartPage = currentPath === "/cart";

  const isNavActive = (path) => {
    if (path === "/") return currentPath === "/";
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleLogout = async () => {
    setProfileOpen(false);
    await logout();
    navigate("/");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-20 w-full border-b border-white/10 bg-black/50 text-white backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-2.5 text-2xl sm:text-3xl font-bold shrink-0">
          <img
            src={Logo}
            alt="BikeHub Logo"
            className="h-11 w-11 object-contain drop-shadow-[0_0_12px_rgba(239,68,68,0.45)] transition duration-300 group-hover:scale-105"
          />
          <span className="drop-shadow-md tracking-wider">
            Bike<span className="bg-gradient-to-r from-red-500 to-orange-400 bg-clip-text text-transparent">Hub</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`${
                isNavActive(item.to)
                  ? "text-red-600 underline underline-offset-8 decoration-red-600 decoration-4"
                  : "text-white"
              } font-bold hover:text-red-600 transition duration-300`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-4 sm:gap-5">
          {/* Saved Bikes */}
          <Link
            to="/saved"
            aria-label="Saved Bikes"
            title="Saved Bikes"
            className={`relative transition duration-300 hover:text-red-500 ${
              isSavedPage ? "text-red-600" : "text-white"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill={isSavedPage ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
            {savedIds.length > 0 && (
              <span className="absolute -top-2 -right-2.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white shadow">
                {savedIds.length}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            to="/cart"
            aria-label="Shopping Cart"
            title="Shopping Cart"
            className={`relative transition duration-300 hover:text-red-500 ${
              isCartPage ? "text-red-600" : "text-white"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="25"
              height="25"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white shadow">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Profile / Auth */}
          <div className="relative" ref={profileRef}>
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setProfileOpen((open) => !open)}
                  className={`flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-sm font-bold transition duration-300 hover:border-red-500 hover:text-red-400 cursor-pointer ${
                    profileOpen || currentPath === "/orders" ? "text-red-500 border-red-500" : "text-white"
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                  </svg>
                  <span className="hidden sm:inline max-w-28 truncate">{user.name}</span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-3 w-52 overflow-hidden rounded-xl border border-white/20 bg-black/85 py-2 text-sm text-white shadow-2xl backdrop-blur-xl">
                    <div className="border-b border-white/10 px-4 py-2">
                      <p className="font-bold truncate">{user.name}</p>
                      <p className="text-xs text-gray-300 truncate">{user.email}</p>
                    </div>
                    <Link
                      to="/saved"
                      className="block px-4 py-2.5 font-medium hover:bg-red-600/25 hover:text-red-400 transition"
                    >
                      Saved Bikes ({savedIds.length})
                    </Link>
                    <Link
                      to="/cart"
                      className="block px-4 py-2.5 font-medium hover:bg-red-600/25 hover:text-red-400 transition"
                    >
                      My Cart ({cartCount})
                    </Link>
                    <Link
                      to="/orders"
                      className="block px-4 py-2.5 font-medium hover:bg-red-600/25 hover:text-red-400 transition"
                    >
                      My Orders
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full border-t border-white/10 px-4 py-2.5 text-left font-bold text-red-400 hover:bg-red-600/20 hover:text-red-300 transition cursor-pointer"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </>
            ) : (
              <Link
                to="/login"
                aria-label="Login"
                title="Login / Register"
                className={`flex items-center gap-1.5 transition duration-300 hover:text-red-500 ${
                  isAuthPage ? "text-red-600" : "text-white"
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="25"
                  height="25"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                </svg>
                <span className="hidden lg:inline text-sm font-bold">Login</span>
              </Link>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="md:hidden rounded-lg p-1.5 text-white hover:bg-white/10 hover:text-red-500 transition cursor-pointer"
          >
            {menuOpen ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 6h18M3 12h18M3 18h18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-b border-white/15 bg-black/85 px-6 py-4 backdrop-blur-xl">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`py-1.5 text-base font-bold transition ${
                  isNavActive(item.to) ? "text-red-500" : "text-white hover:text-red-400"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link to="/saved" className="py-1.5 text-base font-bold text-white hover:text-red-400">
              Saved Bikes ({savedIds.length})
            </Link>
            <Link to="/cart" className="py-1.5 text-base font-bold text-white hover:text-red-400">
              Cart ({cartCount})
            </Link>
            {user ? (
              <>
                <Link to="/orders" className="py-1.5 text-base font-bold text-white hover:text-red-400">
                  My Orders
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="py-1.5 text-left text-base font-bold text-red-400 cursor-pointer"
                >
                  Logout ({user.name})
                </button>
              </>
            ) : (
              <Link to="/login" className="py-1.5 text-base font-bold text-red-400">
                Login / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
