"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Product, formatRupiah } from "@/data/products";
import { useCurrentUser } from "@/lib/hooks";
import { addToCart, notifyCartToast } from "@/lib/cart";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isReady } = useCurrentUser();

  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isOutOfStock = product.stock === 0;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    if (!isReady) return;

    if (!user) {
      const currentPath = pathname || "/";
      router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }

    const res = addToCart(user.id, product.id, 1);
    if (res.ok) {
      setJustAdded(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setJustAdded(false), 1600);
      notifyCartToast(`${product.name} masuk ke keranjang.`);
    } else {
      notifyCartToast(res.message);
    }
  };

  return (
    <article className="gm-card flex flex-col rounded-[22px] p-3">
      <Link
        href={`/produk/${product.slug}`}
        className="flex flex-col flex-1 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2453FF]"
      >
        {/* 1:1 Photo in Soft Gray Box */}
        <div className="relative aspect-square w-full rounded-[16px] bg-[#F5F5F5] overflow-hidden">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={`object-cover ${isOutOfStock ? "opacity-55" : ""}`}
          />
          {isOutOfStock && (
            <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-white/95 border border-[#E5E5E5] text-[#111111] text-[11px] font-semibold leading-none shadow-sm">
              Stok habis
            </span>
          )}
        </div>

        {/* Name (2 lines), Cobalt Price, Stock */}
        <div className="pt-3 flex flex-col flex-1 justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#111111] leading-snug line-clamp-2 min-h-[2.5rem]">
            {product.name}
          </h3>

          <div className="flex items-center justify-between gap-2">
            <p className="text-sm sm:text-[15px] font-bold text-[#2453FF] tabular-nums">
              {formatRupiah(product.price)}
            </p>
            <span className="text-[11px] font-medium text-[#6B6B6B] whitespace-nowrap">
              {isOutOfStock ? "Stok habis" : `Stok ${product.stock}`}
            </span>
          </div>
        </div>
      </Link>

      {/* Card Actions: Always-visible Cart Icon Button + Checkout Link Button */}
      <div className="pt-2.5 flex items-center gap-2">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          title={
            isOutOfStock
              ? "Stok habis"
              : justAdded
              ? "Ditambahkan ke keranjang"
              : "Tambah ke keranjang"
          }
          aria-label={
            isOutOfStock
              ? `${product.name} stok habis`
              : `Masukkan ${product.name} ke keranjang`
          }
          className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center transition-colors ${
            isOutOfStock
              ? "bg-[#F5F5F5] text-[#6B6B6B] border border-[#E5E5E5] cursor-not-allowed"
              : justAdded
              ? "bg-[#15803D] text-white"
              : "bg-[#EAEFFF] text-[#2453FF]"
          }`}
        >
          {justAdded ? (
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          )}
        </button>

        <Link
          href={`/produk/${product.slug}`}
          className="flex-1 h-10 px-3 rounded-xl bg-[#2453FF] text-white text-xs sm:text-[13px] font-semibold flex items-center justify-center"
        >
          Checkout
        </Link>
      </div>
    </article>
  );
}
