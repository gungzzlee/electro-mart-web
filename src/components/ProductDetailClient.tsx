"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Product, formatRupiah } from "@/data/products";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductCard from "@/components/ProductCard";
import { useCurrentUser, useStockSnapshot } from "@/lib/hooks";
import { getEffectiveStock, getProductWithLiveStock } from "@/lib/inventory";
import { addToCart } from "@/lib/cart";

interface ProductDetailClientProps {
  product: Product;
  similarProducts: Product[];
}

export default function ProductDetailClient({
  product,
  similarProducts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { user } = useCurrentUser();
  const stockSnapshot = useStockSnapshot();

  const liveStock = stockSnapshot
    ? getEffectiveStock(product.id)
    : product.stock;
  const liveSimilar = stockSnapshot
    ? similarProducts.map(getProductWithLiveStock)
    : similarProducts;

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [rawQuantity, setRawQuantity] = useState(product.stock > 0 ? 1 : 0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isOutOfStock = liveStock === 0;
  const quantity = isOutOfStock
    ? 0
    : Math.min(Math.max(1, rawQuantity), liveStock);

  const loginRedirectHref = `/login?redirect=${encodeURIComponent(
    `/produk/${product.slug}`
  )}`;

  const chatTargetHref = `/chat?productId=${encodeURIComponent(product.id)}`;
  const chatHref = user
    ? chatTargetHref
    : `/login?redirect=${encodeURIComponent(chatTargetHref)}`;

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const decreaseQty = () => {
    if (isOutOfStock) return;
    setRawQuantity(Math.max(1, quantity - 1));
  };

  const increaseQty = () => {
    if (isOutOfStock) return;
    setRawQuantity(Math.min(liveStock, quantity + 1));
  };

  const handleAddToCart = () => {
    if (!user) {
      router.push(loginRedirectHref);
      return;
    }
    if (isOutOfStock) return;
    const res = addToCart(user.id, product.id, quantity);
    setToastMessage(res.message);
  };

  const handleBuyNow = () => {
    if (!user) {
      router.push(loginRedirectHref);
      return;
    }
    if (isOutOfStock) return;
    router.push(
      `/checkout?mode=direct&product=${encodeURIComponent(
        product.slug
      )}&qty=${quantity}`
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5] pb-20 md:pb-0">
      <Header />

      {/* Brief Cart Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-20 right-4 z-50 max-w-sm bg-[#111111] text-white px-4 py-3 rounded-lg border border-[#2b2b2b] flex items-center justify-between gap-4 shadow-sm"
        >
          <span className="text-xs sm:text-sm font-medium">{toastMessage}</span>
          <Link
            href="/keranjang"
            className="text-xs font-semibold text-[#93ADFF] hover:underline shrink-0"
          >
            Lihat keranjang
          </Link>
        </div>
      )}

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-sm text-[#6B6B6B]">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link
                href="/"
                className="inline-flex items-center min-h-[32px] hover:text-[#2453FF] transition-colors"
              >
                Beranda
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/?kategori=${encodeURIComponent(product.category)}`}
                className="inline-flex items-center min-h-[32px] hover:text-[#2453FF] transition-colors"
              >
                {product.category}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-[#111111] font-medium" aria-current="page">
              {product.name}
            </li>
          </ol>
        </nav>

        {/* Product Top Panel: Gallery + Summary & Purchase Controls */}
        <section className="bg-white border border-[#E5E5E5] rounded-xl p-4 sm:p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: 5-photo Gallery */}
            <div className="lg:col-span-6 space-y-3">
              <div className="relative aspect-square w-full bg-[#F5F5F5] border border-[#E5E5E5] rounded-lg overflow-hidden">
                <Image
                  src={product.images[activeImageIndex]}
                  alt={`${product.name} - tampilan ${activeImageIndex + 1}`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                {isOutOfStock && (
                  <span className="absolute top-3 left-3 px-3 py-1 rounded bg-[#111111] text-white text-xs font-medium">
                    Stok habis
                  </span>
                )}
              </div>

              {/* 5 Thumbnails */}
              <div
                className="grid grid-cols-5 gap-2 sm:gap-3"
                role="group"
                aria-label="Galeri foto produk"
              >
                {product.images.map((src, idx) => {
                  const isActive = idx === activeImageIndex;
                  return (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={`Lihat foto ${idx + 1} dari ${product.images.length}`}
                      aria-pressed={isActive}
                      className={`relative aspect-square rounded-lg overflow-hidden bg-[#F5F5F5] transition-colors ${
                        isActive
                          ? "border-2 border-[#2453FF]"
                          : "border border-[#E5E5E5] hover:border-[#111111]"
                      }`}
                    >
                      <Image
                        src={src}
                        alt={`${product.name} thumbnail ${idx + 1}`}
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Product Info & Actions */}
            <div className="lg:col-span-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <Link
                  href={`/?kategori=${encodeURIComponent(product.category)}`}
                  className="inline-block text-xs font-medium text-[#2453FF] hover:underline"
                >
                  {product.category}
                </Link>

                <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111] tracking-tight leading-tight">
                  {product.name}
                </h1>

                <p className="text-2xl sm:text-3xl font-bold text-[#111111] tabular-nums">
                  {formatRupiah(product.price)}
                </p>

                <div className="pt-1 flex items-center gap-2 text-sm">
                  <span className="text-[#6B6B6B]">Status stok:</span>
                  {isOutOfStock ? (
                    <span className="px-2.5 py-0.5 rounded bg-[#111111] text-white text-xs font-medium">
                      Stok habis
                    </span>
                  ) : (
                    <span className="font-medium text-[#111111]">
                      Tersedia ({liveStock} unit)
                    </span>
                  )}
                </div>

                <p className="text-sm sm:text-base text-[#6B6B6B] leading-relaxed pt-1 border-t border-[#E5E5E5]">
                  {product.tagline}
                </p>

                {/* Quantity Selector */}
                <div className="pt-2 space-y-2">
                  <span className="block text-sm font-medium text-[#111111]">
                    Jumlah
                  </span>
                  <div className="inline-flex items-center border border-[#E5E5E5] rounded-lg bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={decreaseQty}
                      disabled={isOutOfStock || quantity <= 1}
                      aria-label="Kurangi jumlah"
                      className="w-11 h-11 flex items-center justify-center text-lg font-medium text-[#111111] hover:bg-[#F5F5F5] disabled:text-[#6B6B6B] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      −
                    </button>
                    <span
                      className="w-12 h-11 flex items-center justify-center text-sm font-semibold text-[#111111] border-x border-[#E5E5E5] tabular-nums"
                      aria-live="polite"
                    >
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={increaseQty}
                      disabled={isOutOfStock || quantity >= liveStock}
                      aria-label="Tambah jumlah"
                      className="w-11 h-11 flex items-center justify-center text-lg font-medium text-[#111111] hover:bg-[#F5F5F5] disabled:text-[#6B6B6B] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Desktop Action Buttons */}
              <div className="space-y-3 pt-4 border-t border-[#E5E5E5]">
                <div className="hidden md:grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={Boolean(user && isOutOfStock)}
                    className="h-12 px-5 rounded-lg border border-[#111111] bg-white text-sm font-medium text-[#111111] hover:bg-[#F5F5F5] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gm-btn"
                  >
                    Tambah ke keranjang
                  </button>
                  <button
                    type="button"
                    onClick={handleBuyNow}
                    disabled={Boolean(user && isOutOfStock)}
                    className="h-12 px-5 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gm-btn"
                  >
                    Beli sekarang
                  </button>
                </div>
                <Link
                  href={chatHref}
                  className="w-full h-11 px-4 rounded-lg border border-[#E5E5E5] bg-[#EAEFFF]/65 text-[#2453FF] text-sm font-medium hover:bg-[#EAEFFF] flex items-center justify-center gap-2 gm-btn"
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
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                  <span>Chat penjual</span>
                </Link>
                <p className="text-xs text-[#6B6B6B]">
                  {user
                    ? "Beli sekarang akan membawa barang ini langsung ke halaman checkout tanpa mengubah isi keranjang."
                    : "Pembelian dan keranjang memerlukan akun pelanggan. Anda akan diarahkan ke halaman masuk terlebih dahulu."}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Description & Specification Table */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-[#E5E5E5] rounded-xl p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#111111]">
              Deskripsi Produk
            </h2>
            <div className="space-y-3 text-sm sm:text-[15px] text-[#6B6B6B] leading-relaxed">
              {product.description.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#E5E5E5] rounded-xl p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#111111]">
              Spesifikasi Teknis
            </h2>
            <div className="border border-[#E5E5E5] rounded-lg overflow-hidden">
              <table className="w-full text-sm text-left border-collapse">
                <tbody>
                  {product.specs.map((spec, idx) => (
                    <tr
                      key={spec.label}
                      className={idx % 2 === 0 ? "bg-[#F5F5F5]" : "bg-white"}
                    >
                      <th
                        scope="row"
                        className="py-3 px-4 font-medium text-[#6B6B6B] w-2/5 align-top border-b border-[#E5E5E5] last:border-b-0"
                      >
                        {spec.label}
                      </th>
                      <td className="py-3 px-4 text-[#111111] border-b border-[#E5E5E5] last:border-b-0">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Similar Products */}
        <section aria-labelledby="similar-heading" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2
              id="similar-heading"
              className="text-lg sm:text-xl font-semibold text-[#111111]"
            >
              Produk Serupa
            </h2>
            <Link
              href={`/?kategori=${encodeURIComponent(product.category)}`}
              className="inline-flex items-center min-h-[44px] text-sm font-medium text-[#2453FF] hover:underline"
            >
              Lihat semua {product.category}
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {liveSimilar.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </main>

      <Footer />

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#E5E5E5] px-4 py-3">
        <div className="grid grid-cols-2 gap-2.5 max-w-[1280px] mx-auto">
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={Boolean(user && isOutOfStock)}
            className="h-11 px-3 rounded-lg border border-[#111111] bg-white text-xs sm:text-sm font-medium text-[#111111] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gm-btn"
          >
            Tambah ke keranjang
          </button>
          <button
            type="button"
            onClick={handleBuyNow}
            disabled={Boolean(user && isOutOfStock)}
            className="h-11 px-3 rounded-lg bg-[#2453FF] text-white text-xs sm:text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gm-btn"
          >
            Beli sekarang
          </button>
        </div>
      </div>
    </div>
  );
}
