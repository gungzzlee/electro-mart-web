"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { PRODUCTS, formatRupiah, getProductBySlug } from "@/data/products";
import { getCart, removeCartItems } from "@/lib/cart";
import { getEffectiveStock } from "@/lib/inventory";
import {
  addAddress,
  AddressInput,
  getAddresses,
  getPrimaryAddress,
} from "@/lib/addresses";
import {
  createOrder,
  OrderItemSnapshot,
  SHIPPING_FEE,
} from "@/lib/orders";
import { useCurrentUser, useStoreSignal } from "@/lib/hooks";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AddressForm from "@/components/AddressForm";

export default function CheckoutClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get("mode") === "direct" ? "direct" : "cart";
  const directSlug = searchParams.get("product") ?? "";
  const directQtyRaw = Number(searchParams.get("qty") ?? "1");

  const { user, isReady } = useCurrentUser();
  const addrSignal = useStoreSignal("address");

  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [note, setNote] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const currentCheckoutUrl = useMemo(() => {
    const qs = searchParams.toString();
    return qs ? `/checkout?${qs}` : "/checkout";
  }, [searchParams]);

  useEffect(() => {
    if (isReady && !user) {
      router.replace(
        `/login?redirect=${encodeURIComponent(currentCheckoutUrl)}`
      );
    }
  }, [isReady, user, router, currentCheckoutUrl]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  if (!isReady || !user) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
        <Header />
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-12 flex items-center justify-center">
          <p className="text-sm text-[#6B6B6B]">Memeriksa sesi akun...</p>
        </main>
        <Footer />
      </div>
    );
  }

  void addrSignal;
  const addresses = getAddresses(user.id);
  const primaryAddress = getPrimaryAddress(user.id);
  const effectiveSelectedId =
    addresses.find((a) => a.id === selectedAddressId)?.id ??
    primaryAddress?.id ??
    "";
  const selectedAddress =
    addresses.find((a) => a.id === effectiveSelectedId) ?? null;

  // Build checkout item snapshots
  let checkoutItems: OrderItemSnapshot[] = [];
  if (mode === "direct") {
    const product = getProductBySlug(directSlug);
    if (product) {
      const stock = getEffectiveStock(product.id);
      if (stock > 0) {
        const qty = Math.min(Math.max(1, Math.floor(directQtyRaw) || 1), stock);
        checkoutItems = [
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.images[0],
            quantity: qty,
          },
        ];
      }
    }
  } else {
    const cart = getCart(user.id);
    checkoutItems = cart
      .filter((c) => c.selected)
      .map((c) => {
        const product = PRODUCTS.find((p) => p.id === c.productId);
        if (!product) return null;
        const stock = getEffectiveStock(product.id);
        if (stock <= 0) return null;
        return {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.images[0],
          quantity: Math.min(c.quantity, stock),
        };
      })
      .filter((x): x is OrderItemSnapshot => x !== null);
  }

  const subtotal = checkoutItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const total = subtotal + SHIPPING_FEE;

  const handleAddAddress = (data: AddressInput) => {
    const created = addAddress(user.id, data);
    setSelectedAddressId(created.id);
    setModalOpen(false);
  };

  const handleCreateOrder = () => {
    if (isCreating || !selectedAddress || checkoutItems.length === 0) return;
    setIsCreating(true);

    const order = createOrder({
      userId: user.id,
      items: checkoutItems,
      address: {
        recipientName: selectedAddress.recipientName,
        phone: selectedAddress.phone,
        fullAddress: selectedAddress.fullAddress,
        city: selectedAddress.city,
        province: selectedAddress.province,
        postalCode: selectedAddress.postalCode,
      },
      note,
    });

    if (mode === "cart") {
      removeCartItems(
        user.id,
        checkoutItems.map((i) => i.productId)
      );
    }

    router.push(`/bayar/${order.id}`);
  };

  // Reject checkout when there are no valid items
  if (checkoutItems.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
        <Header />
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-12">
          <div className="max-w-lg mx-auto bg-white border border-[#E5E5E5] rounded-xl p-8 text-center space-y-4">
            <h1 className="text-xl font-semibold text-[#111111]">
              Tidak ada barang untuk checkout
            </h1>
            <p className="text-sm text-[#6B6B6B]">
              Pilih barang di keranjang terlebih dahulu atau pilih produk yang
              tersedia dari katalog.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/keranjang"
                className="h-11 px-5 rounded-lg border border-[#111111] bg-white text-sm font-medium text-[#111111] flex items-center justify-center gm-btn"
              >
                Ke keranjang
              </Link>
              <Link
                href="/"
                className="h-11 px-5 rounded-lg bg-[#2453FF] text-white text-sm font-medium flex items-center justify-center gm-btn"
              >
                Kembali ke katalog
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <Header />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-[#111111] tracking-tight">
            Checkout
          </h1>
          <p className="text-sm text-[#6B6B6B] mt-0.5">
            Periksa alamat pengiriman dan ringkasan barang sebelum membuat
            pesanan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Shipping Address, Items, Note */}
          <div className="lg:col-span-8 space-y-6">
            {/* Shipping Address */}
            <section className="bg-white border border-[#E5E5E5] rounded-xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#111111]">
                  Alamat Pengiriman
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="h-10 px-4 rounded-lg border border-[#2453FF] text-xs sm:text-sm font-medium text-[#2453FF] hover:bg-[#EEF2FF] transition-colors gm-btn"
                >
                  + Tambah alamat baru
                </button>
              </div>

              {addresses.length === 0 ? (
                <div className="p-5 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] text-sm text-[#6B6B6B]">
                  Belum ada alamat tersimpan. Tambahkan alamat pengiriman untuk
                  mengaktifkan tombol Buat pesanan.
                </div>
              ) : (
                <div className="space-y-3" role="radiogroup" aria-label="Pilih alamat pengiriman">
                  {addresses.map((addr) => {
                    const checked = addr.id === effectiveSelectedId;
                    return (
                      <label
                        key={addr.id}
                        className={`block p-4 rounded-lg border cursor-pointer transition-colors ${
                          checked
                            ? "border-[#2453FF] bg-[#EEF2FF]/35"
                            : "border-[#E5E5E5] bg-white hover:border-[#111111]"
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name="shipping-address"
                            checked={checked}
                            onChange={() => setSelectedAddressId(addr.id)}
                            className="mt-1 w-4 h-4 accent-[#2453FF]"
                          />
                          <div className="space-y-1 flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-[#111111]">
                                {addr.recipientName}
                              </span>
                              <span className="text-xs text-[#6B6B6B]">
                                {addr.phone}
                              </span>
                              {addr.isPrimary && (
                                <span className="px-2 py-0.5 rounded bg-[#2453FF] text-white text-[11px] font-medium">
                                  Utama
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-[#6B6B6B] leading-relaxed">
                              {addr.fullAddress}, {addr.city}, {addr.province}{" "}
                              {addr.postalCode}
                            </p>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Read-only Order Items */}
            <section className="bg-white border border-[#E5E5E5] rounded-xl p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-semibold text-[#111111]">
                Daftar Barang ({checkoutItems.length})
              </h2>

              <div className="divide-y divide-[#E5E5E5]">
                {checkoutItems.map((item) => (
                  <div
                    key={item.productId}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center gap-4"
                  >
                    <div className="relative w-16 h-16 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] overflow-hidden shrink-0">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#111111] truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#6B6B6B] mt-0.5 tabular-nums">
                        {item.quantity} × {formatRupiah(item.price)}
                      </p>
                    </div>
                    <p className="text-sm font-semibold text-[#111111] tabular-nums shrink-0">
                      {formatRupiah(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Optional Note */}
            <section className="bg-white border border-[#E5E5E5] rounded-xl p-5 sm:p-6 space-y-3">
              <label
                htmlFor="seller-note"
                className="block text-sm font-semibold text-[#111111]"
              >
                Catatan untuk penjual (opsional)
              </label>
              <textarea
                id="seller-note"
                rows={3}
                maxLength={250}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Contoh: Packing kayu atau kirim pada jam kerja."
                className="w-full p-3.5 text-sm bg-white text-[#111111] placeholder:text-[#6B6B6B] border border-[#E5E5E5] rounded-lg focus:border-[#2453FF] focus:outline-none"
              />
            </section>
          </div>

          {/* Right Column: Summary */}
          <aside className="lg:col-span-4 bg-white border border-[#E5E5E5] rounded-xl p-6 lg:sticky lg:top-24 space-y-5">
            <h2 className="text-lg font-semibold text-[#111111]">
              Ringkasan Pembayaran
            </h2>

            <div className="space-y-3 text-sm border-y border-[#E5E5E5] py-4">
              <div className="flex items-center justify-between text-[#6B6B6B]">
                <span>Subtotal barang</span>
                <span className="font-medium text-[#111111] tabular-nums">
                  {formatRupiah(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#6B6B6B]">
                <span>Ongkos kirim (tarif tetap)</span>
                <span className="font-medium text-[#111111] tabular-nums">
                  {formatRupiah(SHIPPING_FEE)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#E5E5E5] flex items-center justify-between">
                <span className="font-semibold text-[#111111]">Total</span>
                <span className="text-lg font-bold text-[#111111] tabular-nums">
                  {formatRupiah(total)}
                </span>
              </div>
            </div>

            {!selectedAddress && (
              <p className="text-xs text-[#DC2626]">
                Tambahkan atau pilih alamat pengiriman terlebih dahulu.
              </p>
            )}

            <button
              type="button"
              disabled={!selectedAddress || isCreating}
              onClick={handleCreateOrder}
              className="w-full h-11 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] disabled:opacity-45 disabled:cursor-not-allowed gm-btn"
            >
              {isCreating ? "Membuat pesanan..." : "Buat pesanan"}
            </button>
          </aside>
        </div>
      </main>

      <Footer />

      {/* Add Address Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-addr-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-white border border-[#E5E5E5] rounded-xl p-6 space-y-5 my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2
                id="checkout-addr-modal-title"
                className="text-lg font-semibold text-[#111111]"
              >
                Tambah Alamat Pengiriman
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Tutup modal"
                className="w-10 h-10 rounded-lg border border-[#E5E5E5] text-[#6B6B6B] hover:text-[#111111] flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <AddressForm
              submitLabel="Simpan & pilih alamat"
              onSubmit={handleAddAddress}
              onCancel={() => setModalOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
