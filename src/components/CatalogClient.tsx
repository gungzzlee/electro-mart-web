"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  PRODUCTS,
  CATEGORIES,
  ProductCategory,
  formatRupiah,
} from "@/data/products";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HeroSlider from "@/components/HeroSlider";
import ProductCard from "@/components/ProductCard";
import FilterPanel, { AvailabilityFilter } from "@/components/FilterPanel";
import { useStockSnapshot } from "@/lib/hooks";
import { getProductWithLiveStock } from "@/lib/inventory";

type SortOption = "terbaru" | "harga-terendah" | "harga-tertinggi";

function parseCategory(raw: string | null): "Semua" | ProductCategory {
  if (raw && CATEGORIES.includes(raw as ProductCategory)) {
    return raw as ProductCategory;
  }
  return "Semua";
}

export default function CatalogClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQ = searchParams.get("q") ?? "";
  const urlCat = searchParams.get("kategori") ?? "";
  const currentUrlKey = `${urlQ}|${urlCat}`;

  const [prevUrlKey, setPrevUrlKey] = useState(currentUrlKey);
  const [searchQuery, setSearchQuery] = useState(urlQ);
  const [selectedCategory, setSelectedCategory] = useState<
    "Semua" | ProductCategory
  >(() => parseCategory(urlCat || null));
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("terbaru");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  if (currentUrlKey !== prevUrlKey) {
    setPrevUrlKey(currentUrlKey);
    setSearchQuery(urlQ);
    setSelectedCategory(parseCategory(urlCat || null));
  }

  useEffect(() => {
    if (!mobileFilterOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFilterOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileFilterOpen]);

  const stockSnapshot = useStockSnapshot();

  const liveProducts = useMemo(() => {
    void stockSnapshot;
    return PRODUCTS.map(getProductWithLiveStock);
  }, [stockSnapshot]);

  const featuredProducts = useMemo(
    () => liveProducts.filter((p) => p.featured),
    [liveProducts]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<"Semua" | ProductCategory, number> = {
      Semua: liveProducts.length,
      Komputer: 0,
      Audio: 0,
      Aksesori: 0,
      "Perangkat Lain": 0,
    };
    for (const product of liveProducts) {
      counts[product.category] = (counts[product.category] ?? 0) + 1;
    }
    return counts;
  }, [liveProducts]);

  const parsedMin = minPrice.trim() ? Number(minPrice) : null;
  const parsedMax = maxPrice.trim() ? Number(maxPrice) : null;

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matches = liveProducts.filter((product) => {
      if (
        selectedCategory !== "Semua" &&
        product.category !== selectedCategory
      ) {
        return false;
      }

      if (
        parsedMin !== null &&
        !Number.isNaN(parsedMin) &&
        product.price < parsedMin
      ) {
        return false;
      }

      if (
        parsedMax !== null &&
        !Number.isNaN(parsedMax) &&
        product.price > parsedMax
      ) {
        return false;
      }

      if (availability === "in-stock" && product.stock <= 0) return false;
      if (availability === "out-of-stock" && product.stock > 0) return false;

      if (!normalizedQuery) return true;

      const haystack = [
        product.name,
        product.category,
        product.tagline,
        ...product.specs.map((s) => `${s.label} ${s.value}`),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });

    return [...matches].sort((a, b) => {
      if (sortBy === "harga-terendah") return a.price - b.price;
      if (sortBy === "harga-tertinggi") return b.price - a.price;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [
    liveProducts,
    searchQuery,
    selectedCategory,
    parsedMin,
    parsedMax,
    availability,
    sortBy,
  ]);

  const isSearching = searchQuery.trim().length > 0;

  const activeChips: Array<{ id: string; label: string; onRemove: () => void }> = [];
  if (isSearching) {
    activeChips.push({
      id: "query",
      label: `Cari: "${searchQuery.trim()}"`,
      onRemove: () => setSearchQuery(""),
    });
  }
  if (selectedCategory !== "Semua") {
    activeChips.push({
      id: "category",
      label: `Kategori: ${selectedCategory}`,
      onRemove: () => setSelectedCategory("Semua"),
    });
  }
  if (minPrice.trim() || maxPrice.trim()) {
    const minLabel =
      parsedMin !== null && !Number.isNaN(parsedMin)
        ? formatRupiah(parsedMin)
        : "Rp0";
    const maxLabel =
      parsedMax !== null && !Number.isNaN(parsedMax)
        ? formatRupiah(parsedMax)
        : "Maks";
    activeChips.push({
      id: "price",
      label: `Harga: ${minLabel} – ${maxLabel}`,
      onRemove: () => {
        setMinPrice("");
        setMaxPrice("");
      },
    });
  }
  if (availability !== "all") {
    activeChips.push({
      id: "availability",
      label: availability === "in-stock" ? "Stok tersedia" : "Stok habis",
      onRemove: () => setAvailability("all"),
    });
  }

  const hasActiveFilters = activeChips.length > 0;

  const handleReset = () => {
    setSearchQuery("");
    setSelectedCategory("Semua");
    setMinPrice("");
    setMaxPrice("");
    setAvailability("all");
    setSortBy("terbaru");
    if (urlQ || urlCat) {
      router.replace("/", { scroll: false });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        onLogoClick={handleReset}
      />

      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Product Poster Banner — hidden while searching */}
        {!isSearching && <HeroSlider products={featuredProducts} />}

        {/* Catalog Section: Left Filter Sidebar + Right Product Grid */}
        <section
          aria-labelledby="catalog-heading"
          className="flex flex-col md:flex-row items-start gap-6"
        >
          <h1 id="catalog-heading" className="sr-only">
            Katalog Produk Elektronik GUNG MART
          </h1>

          {/* Desktop Left Filter Sidebar */}
          <aside
            aria-label="Filter produk"
            className="hidden md:block w-[256px] lg:w-[272px] shrink-0 gm-glass-card rounded-[24px] p-5 sticky top-[132px]"
          >
            <FilterPanel
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              categoryCounts={categoryCounts}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onPriceChange={(min, max) => {
                setMinPrice(min);
                setMaxPrice(max);
              }}
              availability={availability}
              onAvailabilityChange={setAvailability}
              hasActiveFilters={hasActiveFilters}
              onResetAll={handleReset}
            />
          </aside>

          {/* Right Column: Controls, Active Filter Chips, and 4-Column Grid */}
          <div className="flex-1 min-w-0 w-full space-y-4">
            {/* Top Bar above Grid: Result Count + Mobile Filter Trigger + Sort */}
            <div className="gm-glass-card rounded-[20px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="md:hidden h-9 px-3.5 rounded-xl bg-[#EAEFFF] text-[#2453FF] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="4" y1="6" x2="20" y2="6" />
                    <line x1="7" y1="12" x2="17" y2="12" />
                    <line x1="10" y1="18" x2="14" y2="18" />
                  </svg>
                  <span>Filter</span>
                  {activeChips.length > 0 && (
                    <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#2453FF] text-white text-[10px] font-bold inline-flex items-center justify-center tabular-nums">
                      {activeChips.length}
                    </span>
                  )}
                </button>

                <p className="text-xs sm:text-sm text-[#6B6B6B]">
                  Menampilkan{" "}
                  <span className="font-semibold text-[#111111] tabular-nums">
                    {filteredProducts.length}
                  </span>{" "}
                  dari{" "}
                  <span className="font-semibold text-[#111111] tabular-nums">
                    {PRODUCTS.length}
                  </span>{" "}
                  produk
                </p>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <label
                  htmlFor="sort-select"
                  className="text-xs sm:text-sm text-[#6B6B6B] whitespace-nowrap"
                >
                  Urutkan:
                </label>
                <select
                  id="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-9 px-3 text-xs sm:text-sm font-medium text-[#111111] bg-white border border-[#E5E5E5] rounded-xl focus:border-[#2453FF] focus:outline-none cursor-pointer"
                >
                  <option value="terbaru">Terbaru</option>
                  <option value="harga-terendah">Harga terendah</option>
                  <option value="harga-tertinggi">Harga tertinggi</option>
                </select>
              </div>
            </div>

            {/* Active Removable Filter Chips + "Hapus semua" */}
            {hasActiveFilters && (
              <div
                className="flex flex-wrap items-center gap-2"
                aria-label="Filter aktif"
              >
                {activeChips.map((chip) => (
                  <span
                    key={chip.id}
                    className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-[#EAEFFF] text-[#2453FF] text-xs font-medium"
                  >
                    <span>{chip.label}</span>
                    <button
                      type="button"
                      onClick={chip.onRemove}
                      aria-label={`Hapus filter ${chip.label}`}
                      className="w-5 h-5 rounded-full hover:bg-[#2453FF] hover:text-white flex items-center justify-center transition-colors"
                    >
                      <svg
                        width="11"
                        height="11"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                      </svg>
                    </button>
                  </span>
                ))}

                <button
                  type="button"
                  onClick={handleReset}
                  className="px-3 py-1 rounded-full text-xs font-semibold text-[#6B6B6B] hover:text-[#2453FF] hover:bg-white/80 transition-colors"
                >
                  Hapus semua
                </button>
              </div>
            )}

            {/* 4-Column Desktop / 2-Column Mobile Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            ) : (
              <div className="gm-glass-card rounded-[24px] px-6 py-14 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#EAEFFF] mx-auto mb-4 flex items-center justify-center text-[#2453FF]">
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-[#111111]">
                  Produk tidak ditemukan
                </h2>
                <p className="mt-1.5 text-sm text-[#6B6B6B] max-w-md mx-auto">
                  Tidak ada produk yang cocok dengan filter atau kata kunci yang
                  dipilih.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-5 inline-flex items-center justify-center h-11 px-6 rounded-2xl bg-[#2453FF] text-white text-sm font-semibold hover:bg-[#1a43db] gm-btn"
                >
                  Hapus semua filter
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />

      {/* Mobile Filter Bottom Sheet (<768px) with Backdrop Blur */}
      {mobileFilterOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex items-end bg-[#111111]/35 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Filter produk"
          onClick={() => setMobileFilterOpen(false)}
        >
          <div
            className="w-full max-h-[85vh] bg-white/95 backdrop-blur-md rounded-t-[24px] border-t border-white shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 pt-3 pb-2 flex items-center justify-between border-b border-[#E5E5E5] shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-[#111111]">
                  Filter Katalog
                </span>
                <span className="text-xs text-[#6B6B6B]">
                  ({filteredProducts.length} produk)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Tutup filter"
                className="w-9 h-9 rounded-full bg-[#F5F5F5] text-[#111111] flex items-center justify-center"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <FilterPanel
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                categoryCounts={categoryCounts}
                minPrice={minPrice}
                maxPrice={maxPrice}
                onPriceChange={(min, max) => {
                  setMinPrice(min);
                  setMaxPrice(max);
                }}
                availability={availability}
                onAvailabilityChange={setAvailability}
                hasActiveFilters={hasActiveFilters}
                onResetAll={handleReset}
              />
            </div>

            <div className="p-4 border-t border-[#E5E5E5] bg-white/90 flex items-center gap-2.5 shrink-0">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="h-11 px-4 rounded-2xl border border-[#E5E5E5] bg-white text-sm font-medium text-[#111111]"
                >
                  Hapus semua
                </button>
              )}
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 h-11 rounded-2xl bg-[#2453FF] text-white text-sm font-semibold"
              >
                Tampilkan {filteredProducts.length} produk
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
