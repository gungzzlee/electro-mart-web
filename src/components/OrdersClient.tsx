"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatRupiah } from "@/data/products";
import {
  formatTanggalID,
  getOrdersByUser,
  getStatusBadgeStyle,
  ORDER_STATUSES,
  OrderStatus,
} from "@/lib/orders";
import { useCurrentUser, useStoreSignal } from "@/lib/hooks";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type FilterTab = "Semua" | OrderStatus;

export default function OrdersClient() {
  const router = useRouter();
  const { user, isReady } = useCurrentUser();
  const orderSignal = useStoreSignal("orders");
  const [activeTab, setActiveTab] = useState<FilterTab>("Semua");

  useEffect(() => {
    if (isReady && !user) {
      router.replace("/login?redirect=/pesanan");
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

  void orderSignal;
  const allOrders = getOrdersByUser(user.id);
  const filteredOrders =
    activeTab === "Semua"
      ? allOrders
      : allOrders.filter((o) => o.status === activeTab);

  const tabs: FilterTab[] = ["Semua", ...ORDER_STATUSES];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <Header />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-[#111111] tracking-tight">
              Pesanan Saya
            </h1>
            <p className="text-sm text-[#6B6B6B] mt-0.5">
              Pantau status pembayaran, pengemasan, dan pengiriman pesanan Anda.
            </p>
          </div>
          <Link
            href="/profil"
            className="inline-flex items-center min-h-[44px] text-sm font-medium text-[#2453FF] hover:underline"
          >
            Kelola profil & alamat
          </Link>
        </div>

        {/* Status Filter Tabs */}
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter status pesanan"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab;
            const count =
              tab === "Semua"
                ? allOrders.length
                : allOrders.filter((o) => o.status === tab).length;

            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab)}
                className={`h-11 px-4 rounded-lg text-sm font-medium border transition-colors gm-btn ${
                  isActive
                    ? "bg-[#2453FF] border-[#2453FF] text-white"
                    : "bg-white border-[#E5E5E5] text-[#111111] hover:border-[#111111]"
                }`}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>

        {/* Orders List or Empty State */}
        {filteredOrders.length === 0 ? (
          <section className="bg-white border border-[#E5E5E5] rounded-xl px-6 py-16 text-center space-y-4">
            <h2 className="text-lg font-semibold text-[#111111]">
              {activeTab === "Semua"
                ? "Belum ada pesanan"
                : `Tidak ada pesanan dengan status ${activeTab}`}
            </h2>
            <p className="text-sm text-[#6B6B6B] max-w-md mx-auto">
              {activeTab === "Semua"
                ? "Pesanan yang Anda buat akan tampil di halaman ini."
                : "Pilih tab status lain atau mulai belanja perangkat baru."}
            </p>
            <div className="pt-1 flex justify-center gap-3">
              {activeTab !== "Semua" && (
                <button
                  type="button"
                  onClick={() => setActiveTab("Semua")}
                  className="h-11 px-5 rounded-lg border border-[#111111] bg-white text-sm font-medium text-[#111111] gm-btn"
                >
                  Lihat semua status
                </button>
              )}
              <Link
                href="/"
                className="h-11 px-6 rounded-lg bg-[#2453FF] text-white text-sm font-medium flex items-center justify-center gm-btn"
              >
                Mulai belanja
              </Link>
            </div>
          </section>
        ) : (
          <div className="space-y-3">
            {filteredOrders.map((order) => {
              const firstItem = order.items[0];
              const totalUnits = order.items.reduce(
                (sum, item) => sum + item.quantity,
                0
              );
              const badge = getStatusBadgeStyle(order.status);

              return (
                <article
                  key={order.id}
                  className="gm-card bg-white border border-[#E5E5E5] rounded-xl p-4 sm:p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E5E5]">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm">
                      <span className="font-semibold text-[#111111]">
                        {order.orderNumber}
                      </span>
                      <span className="text-[#6B6B6B]">
                        {formatTanggalID(order.createdAt)}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      {firstItem && (
                        <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] overflow-hidden shrink-0">
                          <Image
                            src={firstItem.image}
                            alt={firstItem.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm sm:text-base font-medium text-[#111111] truncate">
                          {firstItem?.name ?? "Pesanan GUNG MART"}
                        </p>
                        <p className="text-xs sm:text-sm text-[#6B6B6B]">
                          {totalUnits} barang
                          {order.items.length > 1
                            ? ` (${order.items.length} jenis produk)`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E5E5E5]">
                      <div className="sm:text-right">
                        <p className="text-xs text-[#6B6B6B]">Total belanja</p>
                        <p className="text-base font-bold text-[#111111] tabular-nums">
                          {formatRupiah(order.total)}
                        </p>
                      </div>

                      <Link
                        href={`/pesanan/${order.id}`}
                        className="h-11 px-4 rounded-lg border border-[#111111] bg-white text-xs sm:text-sm font-medium text-[#111111] hover:bg-[#111111] hover:text-white flex items-center justify-center gm-btn shrink-0"
                      >
                        Lihat detail
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
