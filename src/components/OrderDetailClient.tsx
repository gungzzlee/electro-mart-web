"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatRupiah } from "@/data/products";
import {
  cancelOrder,
  formatTanggalID,
  getOrderById,
  getStatusBadgeStyle,
  OrderStatus,
} from "@/lib/orders";
import { addToCart } from "@/lib/cart";
import { getEffectiveStock } from "@/lib/inventory";
import { useCurrentUser, useStoreSignal } from "@/lib/hooks";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ConfirmDialog from "@/components/ConfirmDialog";

interface OrderDetailClientProps {
  orderId: string;
}

const STANDARD_STEPS: OrderStatus[] = [
  "Menunggu pembayaran",
  "Dibayar",
  "Diproses",
  "Dikirim",
  "Selesai",
];

export default function OrderDetailClient({ orderId }: OrderDetailClientProps) {
  const router = useRouter();
  const { user, isReady } = useCurrentUser();
  const orderSignal = useStoreSignal("orders");

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [buyAgainNotice, setBuyAgainNotice] = useState<string | null>(null);

  useEffect(() => {
    if (isReady && !user) {
      router.replace(
        `/login?redirect=${encodeURIComponent(`/pesanan/${orderId}`)}`
      );
    }
  }, [isReady, user, router, orderId]);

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

  void orderSignal;
  const order = getOrderById(user.id, orderId);

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
        <Header />
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-12">
          <div className="max-w-lg mx-auto bg-white border border-[#E5E5E5] rounded-xl p-8 text-center space-y-4">
            <h1 className="text-xl font-semibold text-[#111111]">
              Pesanan tidak ditemukan
            </h1>
            <p className="text-sm text-[#6B6B6B]">
              Pesanan ini tidak tersedia atau hanya dapat dilihat oleh pemilik
              akun terkait.
            </p>
            <Link
              href="/pesanan"
              className="inline-flex items-center justify-center h-11 px-5 rounded-lg bg-[#2453FF] text-white text-sm font-medium gm-btn"
            >
              Kembali ke pesanan saya
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const badge = getStatusBadgeStyle(order.status);

  // Build timeline display: if cancelled, show recorded entries; otherwise show all 5 journey steps with dates when reached
  const timelineMap = new Map(order.timeline.map((t) => [t.status, t]));
  const journeySteps =
    order.status === "Dibatalkan"
      ? order.timeline.map((entry) => ({
          status: entry.status,
          reached: true,
          timestamp: entry.timestamp,
          note: entry.note,
        }))
      : STANDARD_STEPS.map((st) => {
          const entry = timelineMap.get(st);
          return {
            status: st,
            reached: Boolean(entry),
            timestamp: entry?.timestamp,
            note: entry?.note,
          };
        });

  const handleBuyAgain = () => {
    let added = 0;
    for (const item of order.items) {
      if (getEffectiveStock(item.productId) > 0) {
        const res = addToCart(user.id, item.productId, item.quantity);
        if (res.ok) added += 1;
      }
    }
    if (added > 0) {
      router.push("/keranjang");
    } else {
      setBuyAgainNotice("Stok semua barang pada pesanan ini sedang habis.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <Header />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-sm text-[#6B6B6B]">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link
                href="/"
                className="inline-flex items-center min-h-[32px] hover:text-[#2453FF]"
              >
                Beranda
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/pesanan"
                className="inline-flex items-center min-h-[32px] hover:text-[#2453FF]"
              >
                Pesanan saya
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="text-[#111111] font-medium" aria-current="page">
              {order.orderNumber}
            </li>
          </ol>
        </nav>

        {/* Top Header Card */}
        <section className="bg-white border border-[#E5E5E5] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-semibold text-[#111111]">
                {order.orderNumber}
              </h1>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
              >
                {order.status}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#6B6B6B]">
              Dibuat pada {formatTanggalID(order.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/chat?orderId=${encodeURIComponent(order.id)}`}
              className="h-11 px-4 rounded-lg border border-[#E5E5E5] bg-[#EAEFFF]/75 text-sm font-medium text-[#2453FF] hover:bg-[#EAEFFF] flex items-center justify-center gap-2 gm-btn"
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

            {order.status === "Menunggu pembayaran" && (
              <>
                <button
                  type="button"
                  onClick={() => setCancelModalOpen(true)}
                  className="h-11 px-4 rounded-lg border border-[#DC2626] bg-white text-sm font-medium text-[#DC2626] hover:bg-[#FEE2E2]/40 gm-btn"
                >
                  Batalkan
                </button>
                <Link
                  href={`/bayar/${order.id}`}
                  className="h-11 px-6 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] flex items-center justify-center gm-btn"
                >
                  Bayar
                </Link>
              </>
            )}

            {order.status === "Selesai" && (
              <button
                type="button"
                onClick={handleBuyAgain}
                className="h-11 px-6 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] gm-btn"
              >
                Beli lagi
              </button>
            )}
          </div>
        </section>

        {buyAgainNotice && (
          <div
            role="status"
            className="p-4 rounded-xl bg-[#FEE2E2] border border-[#FECACA] text-sm text-[#DC2626]"
          >
            {buyAgainNotice}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Timeline & Items */}
          <div className="lg:col-span-8 space-y-6">
            {/* Status Timeline */}
            <section className="bg-white border border-[#E5E5E5] rounded-xl p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-semibold text-[#111111]">
                Perjalanan Status Pesanan
              </h2>

              <ol className="space-y-4">
                {journeySteps.map((step, index) => {
                  const isCancelledStep = step.status === "Dibatalkan";
                  const dotColor = !step.reached
                    ? "bg-[#E5E5E5] border-[#E5E5E5]"
                    : isCancelledStep
                    ? "bg-[#DC2626] border-[#DC2626]"
                    : step.status === "Selesai"
                    ? "bg-[#15803D] border-[#15803D]"
                    : step.status === "Menunggu pembayaran"
                    ? "bg-[#B45309] border-[#B45309]"
                    : "bg-[#2453FF] border-[#2453FF]";

                  return (
                    <li key={step.status} className="flex items-start gap-3.5">
                      <div className="flex flex-col items-center pt-1">
                        <span
                          className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 ${dotColor}`}
                          aria-hidden="true"
                        />
                        {index < journeySteps.length - 1 && (
                          <span
                            className="w-px h-8 bg-[#E5E5E5] mt-1"
                            aria-hidden="true"
                          />
                        )}
                      </div>

                      <div className="flex-1 min-w-0 pb-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p
                            className={`text-sm font-semibold ${
                              step.reached ? "text-[#111111]" : "text-[#6B6B6B]"
                            }`}
                          >
                            {step.status}
                          </p>
                          <p className="text-xs text-[#6B6B6B]">
                            {step.timestamp
                              ? formatTanggalID(step.timestamp)
                              : "Menunggu tahap ini"}
                          </p>
                        </div>
                        {step.note && (
                          <p className="text-xs text-[#6B6B6B] mt-0.5">
                            {step.note}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>

              {(order.status === "Dikirim" || order.status === "Selesai") &&
                order.trackingNumber && (
                  <div className="p-4 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm text-[#6B6B6B]">
                      Nomor resi pengiriman
                    </span>
                    <span className="text-sm font-semibold text-[#111111] tracking-wide">
                      {order.trackingNumber}
                    </span>
                  </div>
                )}
            </section>

            {/* Items Snapshot */}
            <section className="bg-white border border-[#E5E5E5] rounded-xl p-5 sm:p-6 space-y-4">
              <h2 className="text-lg font-semibold text-[#111111]">
                Barang Pesanan ({order.items.length})
              </h2>

              <div className="divide-y divide-[#E5E5E5]">
                {order.items.map((item) => (
                  <div
                    key={item.productId}
                    className="py-3.5 first:pt-0 last:pb-0 flex items-center gap-4"
                  >
                    <Link
                      href={`/produk/${item.slug}`}
                      className="relative w-16 h-16 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] overflow-hidden shrink-0"
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/produk/${item.slug}`}
                        className="text-sm font-medium text-[#111111] hover:text-[#2453FF] truncate block"
                      >
                        {item.name}
                      </Link>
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
          </div>

          {/* Right: Address & Cost Breakdown */}
          <aside className="lg:col-span-4 space-y-6">
            <section className="bg-white border border-[#E5E5E5] rounded-xl p-5 sm:p-6 space-y-3">
              <h2 className="text-base font-semibold text-[#111111]">
                Alamat Pengiriman
              </h2>
              <div className="text-sm text-[#6B6B6B] space-y-1 leading-relaxed">
                <p className="font-semibold text-[#111111]">
                  {order.address.recipientName}
                </p>
                <p>{order.address.phone}</p>
                <p>
                  {order.address.fullAddress}, {order.address.city},{" "}
                  {order.address.province} {order.address.postalCode}
                </p>
              </div>
              {order.note && (
                <div className="pt-3 border-t border-[#E5E5E5] text-xs text-[#6B6B6B]">
                  <span className="font-medium text-[#111111]">Catatan: </span>
                  {order.note}
                </div>
              )}
            </section>

            <section className="bg-white border border-[#E5E5E5] rounded-xl p-5 sm:p-6 space-y-4">
              <h2 className="text-base font-semibold text-[#111111]">
                Rincian Biaya
              </h2>
              <div className="space-y-2.5 text-sm border-t border-[#E5E5E5] pt-3">
                <div className="flex items-center justify-between text-[#6B6B6B]">
                  <span>Subtotal barang</span>
                  <span className="font-medium text-[#111111] tabular-nums">
                    {formatRupiah(order.subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#6B6B6B]">
                  <span>Ongkos kirim</span>
                  <span className="font-medium text-[#111111] tabular-nums">
                    {formatRupiah(order.shippingFee)}
                  </span>
                </div>
                <div className="pt-2.5 border-t border-[#E5E5E5] flex items-center justify-between">
                  <span className="font-semibold text-[#111111]">Total</span>
                  <span className="text-lg font-bold text-[#111111] tabular-nums">
                    {formatRupiah(order.total)}
                  </span>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </main>

      <Footer />

      <ConfirmDialog
        open={cancelModalOpen}
        title="Batalkan pesanan ini?"
        description={`Pesanan ${order.orderNumber} akan dibatalkan dan tidak dapat dibayar lagi.`}
        confirmLabel="Ya, batalkan pesanan"
        onCancel={() => setCancelModalOpen(false)}
        onConfirm={() => {
          cancelOrder(user.id, order.id);
          setCancelModalOpen(false);
        }}
      />
    </div>
  );
}
