import { Link } from "react-router-dom";
import Logo from "../assets/images/nav/bike-logo.png";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-white/70 sm:flex-row lg:px-10">
        <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white">
          <img src={Logo} alt="BikeHub Logo" className="h-7 w-auto" />
          <span>
            Bike<span className="text-red-600">Hub</span>
          </span>
        </Link>
        <div className="flex flex-wrap justify-center gap-6 text-xs font-bold uppercase tracking-wider">
          <Link to="/" className="hover:text-red-400 transition">Home</Link>
          <Link to="/collection" className="hover:text-red-400 transition">Collections</Link>
          <Link to="/saved" className="hover:text-red-400 transition">Saved</Link>
          <Link to="/cart" className="hover:text-red-400 transition">Cart</Link>
          <Link to="/orders" className="hover:text-red-400 transition">Orders</Link>
          <Link to="/contact" className="hover:text-red-400 transition">Contact</Link>
        </div>
        <p className="text-xs text-white/50">© 2026 BikeHub. Ride Your Dream.</p>
      </div>
    </footer>
  );
}
