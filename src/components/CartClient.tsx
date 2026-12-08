"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PRODUCTS, formatRupiah } from "@/data/products";
import {
  getCart,
  removeCartItem,
  toggleCartItemSelection,
  toggleSelectAllCart,
  updateCartQuantity,
} from "@/lib/cart";
import { getEffectiveStock } from "@/lib/inventory";
import { useCurrentUser, useStoreSignal, useStockSnapshot } from "@/lib/hooks";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ConfirmDialog from "@/components/ConfirmDialog";

export default function CartClient() {
  const router = useRouter();
  const { user, isReady } = useCurrentUser();
  const cartSignal = useStoreSignal("cart");
  const stockSnapshot = useStockSnapshot();

  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (isReady && !user) {
      router.replace("/login?redirect=/keranjang");
    }
  }, [isReady, user, router]);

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

  void cartSignal;
  void stockSnapshot;
  const cartItems = getCart(user.id);

  const enrichedItems = cartItems
    .map((item) => {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product) return null;
      const stock = getEffectiveStock(product.id);
      return {
        ...item,
        product,
        stock,
        isOutOfStock: stock <= 0,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const selectableItems = enrichedItems.filter((item) => !item.isOutOfStock);
  const allSelectableChecked =
    selectableItems.length > 0 &&
    selectableItems.every((item) => item.selected);

  const selectedItems = enrichedItems.filter(
    (item) => item.selected && !item.isOutOfStock
  );
  const selectedTotalQty = selectedItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );
  const selectedSubtotal = selectedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const pendingDeleteItem = pendingDeleteId
    ? enrichedItems.find((i) => i.productId === pendingDeleteId)
    : null;

  const handleCheckout = () => {
    if (selectedItems.length === 0) return;
    router.push("/checkout?mode=cart");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5] pb-24 md:pb-0">
      <Header />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#111111] tracking-tight">
              Keranjang Belanja
            </h1>
            <p className="text-sm text-[#6B6B6B] mt-0.5">
              Pilih barang yang ingin Anda lanjutkan ke proses checkout.
            </p>
          </div>
          <Link
            href="/"
            className="hidden sm:inline-flex items-center min-h-[44px] text-sm font-medium text-[#2453FF] hover:underline"
          >
            Lanjut belanja
          </Link>
        </div>

        {enrichedItems.length === 0 ? (
          <section className="bg-white border border-[#E5E5E5] rounded-xl px-6 py-16 text-center space-y-4">
            <div className="w-12 h-12 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] mx-auto flex items-center justify-center text-[#6B6B6B]">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-[#111111]">
                Keranjang Anda masih kosong
              </h2>
              <p className="text-sm text-[#6B6B6B]">
                Tambahkan perangkat dari katalog untuk mulai berbelanja.
              </p>
            </div>
            <div>
              <Link
                href="/"
                className="inline-flex items-center justify-center h-11 px-6 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] gm-btn"
              >
                Mulai belanja
              </Link>
            </div>
          </section>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Cart Items */}
            <section className="lg:col-span-8 space-y-3">
              {/* Select All Bar */}
              <div className="bg-white border border-[#E5E5E5] rounded-xl px-4 py-3 flex items-center justify-between">
                <label className="inline-flex items-center gap-3 cursor-pointer min-h-[44px]">
                  <input
                    type="checkbox"
                    checked={allSelectableChecked}
                    disabled={selectableItems.length === 0}
                    onChange={(e) =>
                      toggleSelectAllCart(user.id, e.target.checked)
                    }
                    className="w-5 h-5 rounded border-[#E5E5E5] text-[#2453FF] accent-[#2453FF] cursor-pointer"
                  />
                  <span className="text-sm font-medium text-[#111111]">
                    Pilih semua ({selectableItems.length} barang tersedia)
                  </span>
                </label>
              </div>

              {/* Cart Rows */}
              <div className="space-y-3">
                {enrichedItems.map((item) => {
                  const subtotal = item.product.price * item.quantity;

                  return (
                    <article
                      key={item.productId}
                      className="bg-white border border-[#E5E5E5] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                    >
                      <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                        <div className="pt-1 sm:pt-0">
                          <input
                            type="checkbox"
                            checked={item.selected && !item.isOutOfStock}
                            disabled={item.isOutOfStock}
                            aria-label={`Pilih ${item.product.name}`}
                            onChange={() =>
                              toggleCartItemSelection(user.id, item.productId)
                            }
                            className="w-5 h-5 rounded border-[#E5E5E5] text-[#2453FF] accent-[#2453FF] cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
                          />
                        </div>

                        <Link
                          href={`/produk/${item.product.slug}`}
                          className="relative w-20 h-20 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] overflow-hidden shrink-0"
                        >
                          <Image
                            src={item.product.images[0]}
                            alt={item.product.name}
                            fill
                            sizes="80px"
                            className={`object-cover ${
                              item.isOutOfStock ? "opacity-55" : ""
                            }`}
                          />
                        </Link>

                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-xs text-[#6B6B6B]">
                            {item.product.category}
                          </p>
                          <Link
                            href={`/produk/${item.product.slug}`}
                            className="block text-sm sm:text-base font-medium text-[#111111] hover:text-[#2453FF] truncate"
                          >
                            {item.product.name}
                          </Link>
                          <p className="text-sm font-semibold text-[#111111] tabular-nums">
                            {formatRupiah(item.product.price)}
                          </p>
                          {item.isOutOfStock ? (
                            <span className="inline-block px-2 py-0.5 rounded bg-[#111111] text-white text-[11px] font-medium">
                              Stok habis
                            </span>
                          ) : (
                            <p className="text-xs text-[#6B6B6B]">
                              Tersedia {item.stock} unit
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Quantity Stepper, Subtotal & Delete */}
                      <div className="flex items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E5E5E5]">
                        <div className="inline-flex items-center border border-[#E5E5E5] rounded-lg bg-white overflow-hidden">
                          <button
                            type="button"
                            disabled={item.isOutOfStock || item.quantity <= 1}
                            onClick={() =>
                              updateCartQuantity(
                                user.id,
                                item.productId,
                                item.quantity - 1
                              )
                            }
                            aria-label={`Kurangi jumlah ${item.product.name}`}
                            className="w-10 h-10 flex items-center justify-center text-base font-medium text-[#111111] hover:bg-[#F5F5F5] disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            −
                          </button>
                          <span className="w-10 h-10 flex items-center justify-center text-sm font-semibold text-[#111111] border-x border-[#E5E5E5] tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={
                              item.isOutOfStock || item.quantity >= item.stock
                            }
                            onClick={() =>
                              updateCartQuantity(
                                user.id,
                                item.productId,
                                item.quantity + 1
                              )
                            }
                            aria-label={`Tambah jumlah ${item.product.name}`}
                            className="w-10 h-10 flex items-center justify-center text-base font-medium text-[#111111] hover:bg-[#F5F5F5] disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            +
                          </button>
                        </div>

                        <div className="text-right min-w-[100px]">
                          <p className="text-xs text-[#6B6B6B]">Subtotal</p>
                          <p className="text-sm font-semibold text-[#111111] tabular-nums">
                            {formatRupiah(subtotal)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(item.productId)}
                          aria-label={`Hapus ${item.product.name} dari keranjang`}
                          className="h-10 px-3 rounded-lg border border-[#E5E5E5] text-xs font-medium text-[#6B6B6B] hover:border-[#DC2626] hover:text-[#DC2626] transition-colors"
                        >
                          Hapus
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Right Desktop Summary */}
            <aside className="hidden lg:block lg:col-span-4 bg-white border border-[#E5E5E5] rounded-xl p-6 sticky top-24 space-y-5">
              <h2 className="text-lg font-semibold text-[#111111]">
                Ringkasan Belanja
              </h2>

              <div className="space-y-3 text-sm border-y border-[#E5E5E5] py-4">
                <div className="flex items-center justify-between text-[#6B6B6B]">
                  <span>Barang terpilih</span>
                  <span className="font-medium text-[#111111] tabular-nums">
                    {selectedTotalQty} unit
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#6B6B6B]">Total harga</span>
                  <span className="text-lg font-bold text-[#111111] tabular-nums">
                    {formatRupiah(selectedSubtotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={handleCheckout}
                className="w-full h-11 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] disabled:opacity-45 disabled:cursor-not-allowed gm-btn"
              >
                Checkout ({selectedTotalQty})
              </button>
            </aside>
          </div>
        )}
      </main>

      <Footer />

      {/* Mobile Sticky Bottom Summary */}
      {enrichedItems.length > 0 && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#E5E5E5] px-4 py-3">
          <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-[#6B6B6B]">
                Total ({selectedTotalQty} barang)
              </p>
              <p className="text-base font-bold text-[#111111] tabular-nums">
                {formatRupiah(selectedSubtotal)}
              </p>
            </div>
            <button
              type="button"
              disabled={selectedItems.length === 0}
              onClick={handleCheckout}
              className="h-11 px-6 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] disabled:opacity-45 disabled:cursor-not-allowed shrink-0 gm-btn"
            >
              Checkout
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(pendingDeleteItem)}
        title="Hapus barang dari keranjang?"
        description={
          pendingDeleteItem
            ? `${pendingDeleteItem.product.name} akan dihapus dari daftar keranjang Anda.`
            : ""
        }
        confirmLabel="Hapus barang"
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (pendingDeleteId) {
            removeCartItem(user.id, pendingDeleteId);
          }
          setPendingDeleteId(null);
        }}
      />
    </div>
  );
}
