import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { categories } from "../data/bikes";
import { useApp } from "../context/AppContext";
import { ScrollReveal } from "./ScrollEffects";

export default function Collection() {
  const { bikes, setSelectedBikeId, toggleSave, isSaved, addToCart } = useApp();
  const [searchItems, setSearchItems] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const gridRef = useRef(null);
  const navigate = useNavigate();

  const availableCategories = useMemo(() => {
    const dynamic = Array.from(new Set(bikes.map((b) => b.category).filter(Boolean)));
    return dynamic.length > 0 ? ["All", ...dynamic] : categories;
  }, [bikes]);

  const filteredBikes = useMemo(() => {
    const query = searchItems.trim().toLowerCase();
    const list = bikes.filter((bike) => {
      const matchesCategory = activeCategory === "All" || bike.category === activeCategory;
      const matchesSearch =
        !query ||
        bike.name.toLowerCase().includes(query) ||
        (bike.brand || "").toLowerCase().includes(query) ||
        (bike.category || "").toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.numericPrice - b.numericPrice);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.numericPrice - a.numericPrice);
    }
    if (sortBy === "rating") {
      return [...list].sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
    }
    return list;
  }, [bikes, searchItems, activeCategory, sortBy]);

  const handleOpenDetails = (bike) => {
    setSelectedBikeId(bike.id);
    navigate(`/shop/${bike.id}`);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] w-full bg-gradient-to-b from-black/65 via-black/75 to-zinc-950/92">
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="hero-rise mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white/95 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-80" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-600" />
            </span>
            {bikes.length} Models • All Riding Styles
          </div>

          <h1 className="mt-4 text-4xl font-black tracking-tight text-white drop-shadow-lg sm:text-5xl lg:text-6xl">
            Bike{" "}
            <span className="bg-gradient-to-r from-red-500 via-red-600 to-orange-400 bg-clip-text text-transparent">
              Collection
            </span>
          </h1>
          <p className="mt-2 max-w-xl text-base text-white/80 sm:text-lg">
            Explore, compare specs in motion, save favorites, and book your dream machine.
          </p>

          {/* Search & Sort Row */}
          <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <form onSubmit={handleSearchSubmit} className="relative flex w-full max-w-md items-center">
              <input
                type="search"
                value={searchItems}
                onChange={(e) => setSearchItems(e.target.value)}
                placeholder="Search bikes, brands, types..."
                className="h-12 w-full rounded-full border border-white/25 bg-black/50 pl-5 pr-32 text-sm font-semibold text-white placeholder-white/60 outline-none backdrop-blur-md transition focus:border-red-500"
              />
              <button
                type="submit"
                className="btn-sheen absolute right-1 h-10 w-28 rounded-full bg-red-600 text-xs font-bold uppercase tracking-wider text-white shadow-[0_0_20px_rgba(220,38,38,0.45)] transition hover:bg-red-700 cursor-pointer"
              >
                Search
              </button>
            </form>

            <div className="flex items-center gap-3">
              <label htmlFor="sort-bikes" className="text-xs font-bold uppercase tracking-wider text-white/70">
                Sort:
              </label>
              <select
                id="sort-bikes"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-11 rounded-full border border-white/25 bg-black/60 px-4 text-sm font-bold text-white outline-none backdrop-blur-md transition focus:border-red-500 cursor-pointer"
              >
                <option value="default">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="mt-5 flex flex-wrap gap-2">
            {availableCategories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition duration-200 cursor-pointer ${
                  activeCategory === category
                    ? "border-red-600 bg-red-600 text-white shadow-[0_0_18px_rgba(220,38,38,0.45)]"
                    : "border-white/20 bg-white/5 text-white/85 backdrop-blur-md hover:border-red-500/70 hover:text-white"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <p className="mb-5 text-xs font-bold uppercase tracking-widest text-white/60">
          Showing {filteredBikes.length} of {bikes.length} bikes
        </p>

        {/* Bike Grid */}
        <div id="collection" ref={gridRef} className="w-full gap-6">
          {filteredBikes.length === 0 ? (
            <div className="col-span-full rounded-3xl border border-white/15 bg-black/50 p-12 text-center backdrop-blur-xl">
              <p className="text-2xl font-black text-white">No Bikes Found</p>
              <p className="mt-2 text-sm text-white/75">
                Try a different search keyword or reset the category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchItems("");
                  setActiveCategory("All");
                  setSortBy("default");
                }}
                className="btn-sheen mt-5 rounded-xl bg-red-600 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-red-700 transition cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredBikes.map((bike, index) => {
              const saved = isSaved(bike.id);
              return (
                <ScrollReveal
                  key={bike.id}
                  variant="zoom"
                  delay={(index % 4) * 75}
                  className="h-full"
                >
                <div
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-md transition duration-300 hover:-translate-y-1.5 hover:border-red-500/65 hover:shadow-[0_18px_45px_rgba(0,0,0,0.55)]"
                >
                  <div className="relative h-60 w-full overflow-hidden">
                    <img
                      src={bike.img}
                      alt={bike.name}
                      loading="lazy"
                      onClick={() => handleOpenDetails(bike)}
                      className="h-full w-full cursor-pointer object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent" />
                    {bike.category && (
                      <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/70 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                        {bike.category}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={saved ? `Remove ${bike.name} from saved` : `Save ${bike.name}`}
                      title={saved ? "Saved" : "Save bike"}
                      onClick={() => toggleSave(bike.id)}
                      className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition cursor-pointer ${
                        saved
                          ? "border-red-500 bg-red-600 text-white"
                          : "border-white/25 bg-black/55 text-white hover:border-red-500 hover:text-red-400"
                      }`}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="17"
                        height="17"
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

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-red-400">
                        {bike.brand}
                      </p>
                      <span className="text-xs font-bold text-white/90">⭐ {bike.rating}</span>
                    </div>
                    <h2
                      onClick={() => handleOpenDetails(bike)}
                      className="mt-1 cursor-pointer text-lg font-bold text-white transition hover:text-red-400"
                    >
                      {bike.name}
                    </h2>
                    <p className="mt-1 text-base font-black text-white/95">{bike.price}</p>

                    <div className="mt-auto flex gap-2 pt-4">
                      <button
                        type="button"
                        onClick={() => handleOpenDetails(bike)}
                        className="btn-sheen flex-1 rounded-xl bg-red-600 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-700 cursor-pointer"
                      >
                        View Overview
                      </button>
                      <button
                        type="button"
                        aria-label={`Add ${bike.name} to cart`}
                        title="Add to Cart"
                        onClick={() => addToCart(bike.id, 1, bike.colors?.[0])}
                        className="flex items-center justify-center rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-white transition hover:border-red-500 hover:bg-red-600/30 cursor-pointer"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="17"
                          height="17"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <circle cx="9" cy="21" r="1" />
                          <circle cx="20" cy="21" r="1" />
                          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
                </ScrollReveal>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
