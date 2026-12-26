import { Routes, Route } from "react-router-dom";
import Navbar from "./components/nav";
import Hero from "./components/hero";
import Collection from "./components/Collectioon";
import Shop from "./components/Shop";
import Contact from "./components/Contact";
import Login from "./components/Login";
import Register from "./components/register";
import SavedBikes from "./components/SavedBikes";
import Cart from "./components/Cart";
import Orders from "./components/Orders";
import Toast from "./components/Toast";
import Footer from "./components/Footer";
import { ScrollProgressBar } from "./components/ScrollEffects";

export default function App() {
  return (
    <div className="flex min-h-screen w-full flex-col overflow-x-hidden">
      <Navbar />
      <ScrollProgressBar />
      <main className="flex-1 pt-20">
        <Routes>
          <Route path="/" element={<Hero />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/shop/:id" element={<Shop />} />
          <Route path="/saved" element={<SavedBikes />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Hero />} />
        </Routes>
      </main>
      <Footer />
      <Toast />
    </div>
  );
}
