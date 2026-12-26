import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { bikes as localBikes } from "../data/bikes";
import { apiRequest, getToken, hashPasswordLocal, setToken } from "../services/api";

const AppContext = createContext(null);

const STORAGE = {
  user: "bikehub_user",
  users: "bikehub_users",
  saved: "bikehub_saved_bikes",
  cart: "bikehub_cart",
  orders: "bikehub_orders",
  contacts: "bikehub_contacts",
  selectedBikeId: "bikehub_selected_bike_id",
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [bikes, setBikes] = useState(localBikes);
  const [user, setUser] = useState(() => readJSON(STORAGE.user, null));
  const [savedIds, setSavedIds] = useState(() => readJSON(STORAGE.saved, []));
  const [cart, setCart] = useState(() => readJSON(STORAGE.cart, []));
  const [orders, setOrders] = useState(() => readJSON(STORAGE.orders, []));
  const [selectedBikeId, setSelectedBikeId] = useState(() =>
    readJSON(STORAGE.selectedBikeId, null)
  );
  const [toast, setToast] = useState(null);
  const [apiConnected, setApiConnected] = useState(false);

  const showToast = useCallback((message, type = "success") => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  // Persist local state
  useEffect(() => {
    localStorage.setItem(STORAGE.saved, JSON.stringify(savedIds));
  }, [savedIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE.selectedBikeId, JSON.stringify(selectedBikeId));
  }, [selectedBikeId]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE.user, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE.user);
    }
  }, [user]);

  const syncUserDataFromApi = useCallback(async () => {
    const [savedRes, cartRes, ordersRes] = await Promise.all([
      apiRequest("/saved/"),
      apiRequest("/cart/"),
      apiRequest("/orders/"),
    ]);
    if (Array.isArray(savedRes)) {
      setSavedIds(savedRes.map((item) => item.bike.id));
    }
    if (Array.isArray(cartRes)) {
      setCart(
        cartRes.map((item) => ({
          bikeId: item.bike.id,
          quantity: item.quantity,
          color: item.color || item.bike.colors?.[0] || "",
        }))
      );
    }
    if (Array.isArray(ordersRes)) {
      setOrders(ordersRes);
    }
  }, []);

  // Load bike catalog + validate session if Django API is running
  useEffect(() => {
    let active = true;
    async function bootstrap() {
      try {
        const remoteBikes = await apiRequest("/bikes/");
        if (!active) return;
        if (Array.isArray(remoteBikes) && remoteBikes.length > 0) {
          setBikes(remoteBikes);
        }
        setApiConnected(true);

        if (getToken()) {
          try {
            const me = await apiRequest("/auth/me/");
            if (!active) return;
            setUser(me);
            await syncUserDataFromApi();
          } catch (err) {
            if (err.status === 401) {
              setToken(null);
              setUser(null);
            }
          }
        }
      } catch {
        if (active) setApiConnected(false);
      }
    }
    bootstrap();
    return () => {
      active = false;
    };
  }, [syncUserDataFromApi]);

  const register = useCallback(
    async ({ name, email, phone, password }) => {
      const cleanEmail = email.trim().toLowerCase();
      try {
        const res = await apiRequest("/auth/register/", {
          method: "POST",
          body: JSON.stringify({ name: name.trim(), email: cleanEmail, phone: phone.trim(), password }),
        });
        setApiConnected(true);
        setToken(res.token);
        setUser(res.user);
        await syncUserDataFromApi().catch(() => {});
        showToast(`Welcome to BikeHub, ${res.user.name}!`);
        return { ok: true, user: res.user };
      } catch (err) {
        if (!err.isOffline) {
          return { ok: false, error: err.message };
        }
        setApiConnected(false);
        const users = readJSON(STORAGE.users, []);
        if (users.some((u) => u.email === cleanEmail)) {
          return { ok: false, error: "An account with this email already exists." };
        }
        const passwordHash = await hashPasswordLocal(password);
        const newUser = {
          id: Date.now(),
          name: name.trim(),
          email: cleanEmail,
          phone: phone.trim(),
          passwordHash,
        };
        localStorage.setItem(STORAGE.users, JSON.stringify([...users, newUser]));
        const publicUser = { id: newUser.id, name: newUser.name, email: newUser.email, phone: newUser.phone };
        setUser(publicUser);
        showToast(`Welcome to BikeHub, ${publicUser.name}!`);
        return { ok: true, user: publicUser };
      }
    },
    [showToast, syncUserDataFromApi]
  );

  const login = useCallback(
    async ({ email, password }) => {
      const cleanEmail = email.trim().toLowerCase();
      try {
        const res = await apiRequest("/auth/login/", {
          method: "POST",
          body: JSON.stringify({ email: cleanEmail, password }),
        });
        setApiConnected(true);
        setToken(res.token);
        setUser(res.user);
        await syncUserDataFromApi().catch(() => {});
        showToast(`Welcome back, ${res.user.name}!`);
        return { ok: true, user: res.user };
      } catch (err) {
        if (!err.isOffline) {
          return { ok: false, error: err.message };
        }
        setApiConnected(false);
        const users = readJSON(STORAGE.users, []);
        const passwordHash = await hashPasswordLocal(password);
        const matched = users.find(
          (u) => u.email === cleanEmail && u.passwordHash === passwordHash
        );
        if (!matched) {
          return { ok: false, error: "Invalid email or password. Please register first if you're new." };
        }
        const publicUser = { id: matched.id, name: matched.name, email: matched.email, phone: matched.phone };
        setUser(publicUser);
        showToast(`Welcome back, ${publicUser.name}!`);
        return { ok: true, user: publicUser };
      }
    },
    [showToast, syncUserDataFromApi]
  );

  const logout = useCallback(async () => {
    if (getToken() && apiConnected) {
      await apiRequest("/auth/logout/", { method: "POST" }).catch(() => {});
    }
    setToken(null);
    setUser(null);
    showToast("Logged out successfully.", "info");
  }, [apiConnected, showToast]);

  const toggleSave = useCallback(
    async (bikeId) => {
      const exists = savedIds.includes(bikeId);
      const bike = bikes.find((b) => b.id === bikeId);
      setSavedIds((prev) =>
        prev.includes(bikeId) ? prev.filter((id) => id !== bikeId) : [...prev, bikeId]
      );
      showToast(
        exists
          ? `Removed ${bike?.name || "bike"} from saved`
          : `Saved ${bike?.name || "bike"}!`,
        exists ? "info" : "success"
      );

      if (apiConnected && getToken()) {
        try {
          if (exists) {
            await apiRequest(`/saved/${bikeId}/`, { method: "DELETE" });
          } else {
            await apiRequest("/saved/", {
              method: "POST",
              body: JSON.stringify({ bike_id: bikeId }),
            });
          }
        } catch {
          // Keep optimistic UI state on offline fallback
        }
      }
    },
    [apiConnected, bikes, savedIds, showToast]
  );

  const isSaved = useCallback((bikeId) => savedIds.includes(bikeId), [savedIds]);

  const addToCart = useCallback(
    async (bikeId, quantity = 1, color = "") => {
      const bike = bikes.find((b) => b.id === bikeId);
      const chosenColor = color || bike?.colors?.[0] || "";
      setCart((prev) => {
        const existing = prev.find(
          (item) => item.bikeId === bikeId && item.color === chosenColor
        );
        if (existing) {
          return prev.map((item) =>
            item.bikeId === bikeId && item.color === chosenColor
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [...prev, { bikeId, quantity, color: chosenColor }];
      });
      showToast(`Added ${bike?.name || "bike"} to cart!`);

      if (apiConnected && getToken()) {
        try {
          await apiRequest("/cart/", {
            method: "POST",
            body: JSON.stringify({ bike_id: bikeId, quantity, color: chosenColor }),
          });
        } catch {
          // Keep local cart state
        }
      }
    },
    [apiConnected, bikes, showToast]
  );

  const updateCartQty = useCallback(
    async (bikeId, color, delta) => {
      let nextQty = 0;
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.bikeId === bikeId && item.color === color) {
              nextQty = item.quantity + delta;
              return { ...item, quantity: nextQty };
            }
            return item;
          })
          .filter((item) => item.quantity > 0)
      );

      if (apiConnected && getToken()) {
        try {
          if (nextQty <= 0) {
            await apiRequest(`/cart/${bikeId}/?color=${encodeURIComponent(color)}`, {
              method: "DELETE",
            });
          } else {
            await apiRequest(`/cart/${bikeId}/`, {
              method: "PATCH",
              body: JSON.stringify({ quantity: nextQty, color }),
            });
          }
        } catch {
          // Ignore if offline
        }
      }
    },
    [apiConnected]
  );

  const removeFromCart = useCallback(
    async (bikeId, color) => {
      const bike = bikes.find((b) => b.id === bikeId);
      setCart((prev) =>
        prev.filter((item) => !(item.bikeId === bikeId && item.color === color))
      );
      showToast(`Removed ${bike?.name || "item"} from cart`, "info");

      if (apiConnected && getToken()) {
        try {
          await apiRequest(`/cart/${bikeId}/?color=${encodeURIComponent(color)}`, {
            method: "DELETE",
          });
        } catch {
          // Ignore if offline
        }
      }
    },
    [apiConnected, bikes, showToast]
  );

  const clearCart = useCallback(async () => {
    setCart([]);
    if (apiConnected && getToken()) {
      await apiRequest("/cart/clear/", { method: "DELETE" }).catch(() => {});
    }
  }, [apiConnected]);

  const cartItems = useMemo(
    () =>
      cart
        .map((entry) => {
          const bike = bikes.find((b) => b.id === entry.bikeId);
          return bike ? { ...entry, bike } : null;
        })
        .filter(Boolean),
    [bikes, cart]
  );

  const savedBikes = useMemo(
    () => bikes.filter((b) => savedIds.includes(b.id)),
    [bikes, savedIds]
  );

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const cartTotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) => sum + item.bike.numericPrice * item.quantity,
        0
      ),
    [cartItems]
  );

  const sendOrderOtp = useCallback(
    async (contact) => {
      const clean = (contact || "").trim();
      const isEmail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean);
      const digits = clean.replace(/\D/g, "");
      if (!isEmail && (digits.length < 10 || digits.length > 15)) {
        return {
          ok: false,
          error: "Please enter a valid 10-digit phone number or email address.",
        };
      }

      try {
        const res = await apiRequest("/orders/otp/send/", {
          method: "POST",
          body: JSON.stringify({ contact: clean }),
        });
        setApiConnected(true);
        showToast(`OTP sent to ${res.contact}`);
        return {
          ok: true,
          otpId: res.otp_id,
          contact: res.contact,
          expiresIn: res.expires_in || 300,
          demoOtp: res.demo_otp || null,
          mode: "api",
        };
      } catch (err) {
        if (!err.isOffline) {
          return { ok: false, error: err.message };
        }
        setApiConnected(false);
        const code = String(Math.floor(100000 + Math.random() * 900000));
        const otpSession = {
          id: `local-${Date.now()}`,
          contact: clean,
          code,
          expiresAt: Date.now() + 5 * 60 * 1000,
          attempts: 0,
        };
        sessionStorage.setItem("bikehub_local_otp", JSON.stringify(otpSession));
        showToast(`OTP sent to ${clean}`);
        return {
          ok: true,
          otpId: otpSession.id,
          contact: clean,
          expiresIn: 300,
          demoOtp: code,
          mode: "local",
        };
      }
    },
    [showToast]
  );

  const verifyOrderOtp = useCallback(async ({ otpId, code, mode }) => {
    const cleanCode = String(code || "").trim();
    if (!/^\d{6}$/.test(cleanCode)) {
      return { ok: false, error: "Please enter the complete 6-digit OTP." };
    }

    if (mode !== "local") {
      try {
        const res = await apiRequest("/orders/otp/verify/", {
          method: "POST",
          body: JSON.stringify({ otp_id: otpId, code: cleanCode }),
        });
        return { ok: true, otpId: res.otp_id, contact: res.contact };
      } catch (err) {
        if (!err.isOffline) {
          return { ok: false, error: err.message };
        }
      }
    }

    // Local fallback verification
    try {
      const raw = sessionStorage.getItem("bikehub_local_otp");
      const session = raw ? JSON.parse(raw) : null;
      if (!session || session.id !== otpId) {
        return { ok: false, error: "OTP session not found. Please resend OTP." };
      }
      if (Date.now() > session.expiresAt) {
        sessionStorage.removeItem("bikehub_local_otp");
        return { ok: false, error: "OTP has expired. Please request a new one." };
      }
      if (session.attempts >= 5) {
        sessionStorage.removeItem("bikehub_local_otp");
        return { ok: false, error: "Too many wrong attempts. Please resend OTP." };
      }
      if (session.code !== cleanCode) {
        session.attempts += 1;
        sessionStorage.setItem("bikehub_local_otp", JSON.stringify(session));
        return {
          ok: false,
          error: `Invalid OTP. ${Math.max(0, 5 - session.attempts)} attempt(s) remaining.`,
        };
      }
      sessionStorage.removeItem("bikehub_local_otp");
      return { ok: true, otpId: session.id, contact: session.contact };
    } catch {
      return { ok: false, error: "Could not verify OTP. Please try again." };
    }
  }, []);

  const placeOrder = useCallback(
    async (itemsOverride = null, otpId = null) => {
      const itemsToOrder = itemsOverride || cartItems;
      if (itemsToOrder.length === 0) return { ok: false, error: "Cart is empty." };

      const total = itemsToOrder.reduce(
        (sum, item) => sum + item.bike.numericPrice * item.quantity,
        0
      );

      if (apiConnected && getToken() && otpId && !String(otpId).startsWith("local-")) {
        try {
          const order = await apiRequest("/orders/", {
            method: "POST",
            body: JSON.stringify({
              otp_id: otpId,
              items: itemsToOrder.map((i) => ({
                bike_id: i.bike.id,
                quantity: i.quantity,
                color: i.color || "",
              })),
            }),
          });
          setOrders((prev) => [order, ...prev]);
          if (!itemsOverride) setCart([]);
          showToast(`Order #${order.id} placed successfully!`);
          return { ok: true, order };
        } catch (err) {
          if (!err.isOffline) {
            return { ok: false, error: err.message };
          }
        }
      }

      const newOrder = {
        id: `BH-${Math.floor(100000 + Math.random() * 900000)}`,
        created_at: new Date().toISOString(),
        status: "Confirmed",
        total_amount: total,
        items: itemsToOrder.map((item) => ({
          bike_id: item.bike.id,
          name: item.bike.name,
          img: item.bike.img,
          price: item.bike.price,
          numericPrice: item.bike.numericPrice,
          quantity: item.quantity,
          color: item.color || "",
        })),
      };
      setOrders((prev) => [newOrder, ...prev]);
      if (!itemsOverride) setCart([]);
      showToast(`Order ${newOrder.id} placed successfully!`);
      return { ok: true, order: newOrder };
    },
    [apiConnected, cartItems, showToast]
  );

  const submitContact = useCallback(
    async (payload) => {
      if (apiConnected) {
        try {
          await apiRequest("/contact/", {
            method: "POST",
            body: JSON.stringify(payload),
          });
          showToast("Message sent! Our team will reach out soon.");
          return { ok: true };
        } catch (err) {
          if (!err.isOffline) return { ok: false, error: err.message };
        }
      }
      const existing = readJSON(STORAGE.contacts, []);
      localStorage.setItem(
        STORAGE.contacts,
        JSON.stringify([
          { ...payload, id: Date.now(), created_at: new Date().toISOString() },
          ...existing,
        ])
      );
      showToast("Message sent! Our team will reach out soon.");
      return { ok: true };
    },
    [apiConnected, showToast]
  );

  const selectedBike = useMemo(
    () => bikes.find((b) => b.id === selectedBikeId) || null,
    [bikes, selectedBikeId]
  );

  const value = {
    bikes,
    user,
    apiConnected,
    savedIds,
    savedBikes,
    cartItems,
    cartCount,
    cartTotal,
    orders,
    selectedBike,
    setSelectedBikeId,
    toast,
    showToast,
    register,
    login,
    logout,
    toggleSave,
    isSaved,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    sendOrderOtp,
    verifyOrderOtp,
    placeOrder,
    submitContact,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
