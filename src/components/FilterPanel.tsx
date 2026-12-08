"use client";

import React from "react";
import { CATEGORIES, ProductCategory } from "@/data/products";

export type AvailabilityFilter = "all" | "in-stock" | "out-of-stock";

export interface PricePreset {
  id: string;
  label: string;
  min: string;
  max: string;
}

export const PRICE_PRESETS: PricePreset[] = [
  { id: "all", label: "Semua harga", min: "", max: "" },
  { id: "under-500k", label: "Di bawah Rp 500 rb", min: "", max: "500000" },
  {
    id: "500k-2m",
    label: "Rp 500 rb – Rp 2 jt",
    min: "500000",
    max: "2000000",
  },
  {
    id: "2m-10m",
    label: "Rp 2 jt – Rp 10 jt",
    min: "2000000",
    max: "10000000",
  },
  { id: "over-10m", label: "Di atas Rp 10 jt", min: "10000000", max: "" },
];

interface FilterPanelProps {
  selectedCategory: "Semua" | ProductCategory;
  onSelectCategory: (cat: "Semua" | ProductCategory) => void;
  categoryCounts: Record<"Semua" | ProductCategory, number>;
  minPrice: string;
  maxPrice: string;
  onPriceChange: (min: string, max: string) => void;
  availability: AvailabilityFilter;
  onAvailabilityChange: (val: AvailabilityFilter) => void;
  hasActiveFilters: boolean;
  onResetAll: () => void;
}

export default function FilterPanel({
  selectedCategory,
  onSelectCategory,
  categoryCounts,
  minPrice,
  maxPrice,
  onPriceChange,
  availability,
  onAvailabilityChange,
  hasActiveFilters,
  onResetAll,
}: FilterPanelProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-[#111111]">Filter</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetAll}
            className="text-xs font-semibold text-[#2453FF] hover:underline"
          >
            Hapus semua
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B6B6B]">
          Kategori
        </h3>
        <div
          className="space-y-1"
          role="group"
          aria-label="Filter kategori produk"
        >
          {(["Semua", ...CATEGORIES] as const).map((cat) => {
            const isActive = selectedCategory === cat;
            const count = categoryCounts[cat] ?? 0;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onSelectCategory(cat)}
                aria-pressed={isActive}
                className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-sm flex items-center justify-between gap-2 transition-colors ${
                  isActive
                    ? "bg-[#EAEFFF] text-[#2453FF] font-semibold"
                    : "text-[#111111] hover:bg-[#F5F5F5]"
                }`}
              >
                <span className="truncate">{cat}</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full tabular-nums ${
                    isActive
                      ? "bg-[#2453FF] text-white font-semibold"
                      : "bg-[#F5F5F5] text-[#6B6B6B]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-[#E5E5E5]" />

      {/* Price Range Filter */}
      <div className="space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B6B6B]">
          Rentang Harga
        </h3>

        <div className="space-y-1">
          {PRICE_PRESETS.map((preset) => {
            const isActive =
              minPrice === preset.min && maxPrice === preset.max;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onPriceChange(preset.min, preset.max)}
                aria-pressed={isActive}
                className={`w-full min-h-[36px] px-3 py-1.5 rounded-xl text-xs sm:text-sm text-left transition-colors ${
                  isActive
                    ? "bg-[#EAEFFF] text-[#2453FF] font-semibold"
                    : "text-[#111111] hover:bg-[#F5F5F5]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <div>
            <label
              htmlFor="filter-min-price"
              className="block text-[11px] text-[#6B6B6B] mb-1"
            >
              Min (Rp)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              step={50000}
              inputMode="numeric"
              value={minPrice}
              onChange={(e) => onPriceChange(e.target.value, maxPrice)}
              placeholder="0"
              className="w-full h-9 px-2.5 text-xs bg-[#F5F5F5] text-[#111111] border border-[#E5E5E5] rounded-xl focus:bg-white focus:border-[#2453FF] focus:outline-none tabular-nums"
            />
          </div>
          <div>
            <label
              htmlFor="filter-max-price"
              className="block text-[11px] text-[#6B6B6B] mb-1"
            >
              Maks (Rp)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min={0}
              step={50000}
              inputMode="numeric"
              value={maxPrice}
              onChange={(e) => onPriceChange(minPrice, e.target.value)}
              placeholder="Semua"
              className="w-full h-9 px-2.5 text-xs bg-[#F5F5F5] text-[#111111] border border-[#E5E5E5] rounded-xl focus:bg-white focus:border-[#2453FF] focus:outline-none tabular-nums"
            />
          </div>
        </div>
      </div>

      <div className="h-px bg-[#E5E5E5]" />

      {/* Availability Filter */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6B6B6B]">
          Ketersediaan
        </h3>
        <div
          className="space-y-1"
          role="group"
          aria-label="Filter ketersediaan stok"
        >
          {(
            [
              { value: "all", label: "Semua produk" },
              { value: "in-stock", label: "Stok tersedia" },
              { value: "out-of-stock", label: "Stok habis" },
            ] as const
          ).map((opt) => {
            const isActive = availability === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onAvailabilityChange(opt.value)}
                aria-pressed={isActive}
                className={`w-full min-h-[36px] px-3 py-1.5 rounded-xl text-xs sm:text-sm text-left flex items-center justify-between transition-colors ${
                  isActive
                    ? "bg-[#EAEFFF] text-[#2453FF] font-semibold"
                    : "text-[#111111] hover:bg-[#F5F5F5]"
                }`}
              >
                <span>{opt.label}</span>
                {isActive && (
                  <span className="w-2 h-2 rounded-full bg-[#2453FF]" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
