"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Product, formatRupiah } from "@/data/products";

interface HeroSliderProps {
  products: Product[];
}

export default function HeroSlider({ products }: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (products.length <= 1 || paused) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % products.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [products.length, paused]);

  if (products.length === 0) return null;

  const current = products[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + products.length) % products.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % products.length);
  };

  return (
    <section
      aria-label="Poster produk unggulan"
      className="gm-glass-card rounded-[24px] p-5 sm:p-7 lg:p-8 overflow-hidden relative"
    >
      {/* Subtle Cobalt Ambient Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-[#EAEFFF]/90 blur-2xl"
      />

      <div className="relative grid grid-cols-1 md:grid-cols-12 items-center gap-6">
        {/* Copy Column */}
        <div className="md:col-span-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EAEFFF] text-[#2453FF] text-xs font-semibold">
                {current.bannerTag ?? "Produk Unggulan"}
              </span>
              <span className="text-xs font-medium text-[#6B6B6B]">
                {current.category}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-[#111111] tracking-tight leading-tight">
              {current.name}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#6B6B6B] max-w-xl leading-relaxed">
              {current.tagline}
            </p>
            <p className="mt-4 text-xl sm:text-2xl font-bold text-[#2453FF] tabular-nums">
              {formatRupiah(current.price)}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/produk/${current.slug}`}
              className="inline-flex items-center justify-center h-11 px-6 rounded-2xl bg-[#2453FF] text-white text-sm font-semibold hover:bg-[#1a43db] gm-btn"
            >
              Lihat detail produk
            </Link>

            {products.length > 1 && (
              <div className="flex items-center gap-2">
                <div
                  className="flex items-center"
                  role="tablist"
                  aria-label="Pilih slide unggulan"
                >
                  {products.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIndex}
                      aria-label={`Slide ${idx + 1}: ${item.name}`}
                      onClick={() => setActiveIndex(idx)}
                      className="min-w-[24px] min-h-[40px] px-0.5 flex items-center justify-center"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all ${
                          idx === activeIndex
                            ? "w-6 bg-[#2453FF]"
                            : "w-2 bg-[#E5E5E5] hover:bg-[#6B6B6B]"
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={
                      paused ? "Putar slider otomatis" : "Jeda slider otomatis"
                    }
                    aria-pressed={paused}
                    className="w-10 h-10 rounded-xl border border-[#E5E5E5] bg-white text-[#111111] hover:border-[#2453FF] hover:text-[#2453FF] flex items-center justify-center gm-btn"
                  >
                    {paused ? (
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <polygon points="6 4 20 12 6 20 6 4" />
                      </svg>
                    ) : (
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <rect x="6" y="4" width="4" height="16" />
                        <rect x="14" y="4" width="4" height="16" />
                      </svg>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Produk unggulan sebelumnya"
                    className="w-10 h-10 rounded-xl border border-[#E5E5E5] bg-white text-[#111111] hover:border-[#2453FF] hover:text-[#2453FF] flex items-center justify-center gm-btn"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Produk unggulan berikutnya"
                    className="w-10 h-10 rounded-xl border border-[#E5E5E5] bg-white text-[#111111] hover:border-[#2453FF] hover:text-[#2453FF] flex items-center justify-center gm-btn"
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 1:1 Product Image */}
        <div className="md:col-span-5 flex justify-center md:justify-end">
          <Link
            href={`/produk/${current.slug}`}
            aria-label={`Buka halaman ${current.name}`}
            className="relative w-full max-w-[260px] sm:max-w-[280px] aspect-square rounded-[20px] bg-[#F5F5F5] border border-white overflow-hidden block shadow-sm"
          >
            <Image
              src={current.images[0]}
              alt={current.name}
              fill
              priority
              sizes="(max-width: 768px) 260px, 280px"
              className="object-cover"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
