"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatRupiah } from "@/data/products";
import {
  formatTanggalID,
  getOrderById,
  getStatusBadgeStyle,
  markOrderPaid,
} from "@/lib/orders";
import { useCurrentUser, useStoreSignal } from "@/lib/hooks";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface PaymentClientProps {
  orderId: string;
}

export default function PaymentClient({ orderId }: PaymentClientProps) {
  const router = useRouter();
  const { user, isReady } = useCurrentUser();
  const orderSignal = useStoreSignal("orders");

  const [paymentOutcome, setPaymentOutcome] = useState<
    "idle" | "success" | "failed"
  >("idle");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (isReady && !user) {
      router.replace(
        `/login?redirect=${encodeURIComponent(`/bayar/${orderId}`)}`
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
              Nomor pesanan tidak tersedia atau bukan milik akun Anda.
            </p>
            <Link
              href="/pesanan"
              className="inline-flex items-center justify-center h-11 px-5 rounded-lg bg-[#2453FF] text-white text-sm font-medium gm-btn"
            >
              Lihat pesanan saya
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const badge = getStatusBadgeStyle(order.status);
  const isAlreadyPaid = order.status !== "Menunggu pembayaran" && order.status !== "Dibatalkan";

  const handleSimulateSuccess = () => {
    if (isProcessing) return;
    setIsProcessing(true);
    setTimeout(() => {
      markOrderPaid(user.id, order.id);
      setIsProcessing(false);
      setPaymentOutcome("success");
    }, 350);
  };

  const handleSimulateFail = () => {
    if (isProcessing) return;
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setPaymentOutcome("failed");
    }, 300);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <Header />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="max-w-xl mx-auto space-y-5">
          {/* Clear Simulation Notice */}
          <div className="p-4 rounded-xl bg-white border border-[#2453FF] text-sm text-[#111111] space-y-1">
            <p className="font-semibold text-[#2453FF]">
              Simulasi Pembayaran — Bukan Transaksi Nyata
            </p>
            <p className="text-xs text-[#6B6B6B] leading-relaxed">
              Halaman ini meniru alur pembayaran sebelum Midtrans sandbox
              dipasang di backend. Tidak ada input kartu atau nomor rekening.
            </p>
          </div>

          <section className="bg-white border border-[#E5E5E5] rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#6B6B6B]">Nomor Pesanan</p>
                <h1 className="text-xl sm:text-2xl font-semibold text-[#111111] mt-0.5">
                  {order.orderNumber}
                </h1>
              </div>
              <span
                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${badge.bg} ${badge.text} ${badge.border}`}
              >
                {order.status}
              </span>
            </div>

            <div className="p-4 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[#6B6B6B]">Total tagihan</span>
                <span className="text-xl font-bold text-[#111111] tabular-nums">
                  {formatRupiah(order.total)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#6B6B6B]">
                <span>Batas waktu pembayaran (24 jam)</span>
                <span className="font-medium text-[#111111]">
                  {formatTanggalID(order.paymentDeadline)}
                </span>
              </div>
            </div>

            {paymentOutcome === "success" || isAlreadyPaid ? (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-[#DCFCE7] border border-[#BBF7D0] text-[#15803D] space-y-1">
                  <p className="text-sm font-semibold">
                    Simulasi Pembayaran Berhasil
                  </p>
                  <p className="text-xs">
                    Status pesanan telah diperbarui menjadi Dibayar dan stok
                    produk telah disesuaikan.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Link
                    href={`/pesanan/${order.id}`}
                    className="h-11 px-5 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] flex items-center justify-center gm-btn"
                  >
                    Lihat detail pesanan
                  </Link>
                  <Link
                    href="/"
                    className="h-11 px-5 rounded-lg border border-[#111111] bg-white text-sm font-medium text-[#111111] hover:bg-[#F5F5F5] flex items-center justify-center gm-btn"
                  >
                    Lanjut belanja
                  </Link>
                </div>
              </div>
            ) : order.status === "Dibatalkan" ? (
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-[#FEE2E2] border border-[#FECACA] text-[#DC2626] space-y-1">
                  <p className="text-sm font-semibold">Pesanan Dibatalkan</p>
                  <p className="text-xs">
                    Pesanan ini sudah dibatalkan sehingga pembayaran tidak dapat
                    dilanjutkan.
                  </p>
                </div>
                <Link
                  href={`/pesanan/${order.id}`}
                  className="w-full h-11 rounded-lg border border-[#111111] bg-white text-sm font-medium text-[#111111] flex items-center justify-center gm-btn"
                >
                  Lihat detail pesanan
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {paymentOutcome === "failed" && (
                  <div
                    role="alert"
                    className="p-4 rounded-lg bg-[#FEE2E2] border border-[#FECACA] text-[#DC2626] space-y-1"
                  >
                    <p className="text-sm font-semibold">
                      Simulasi Pembayaran Gagal
                    </p>
                    <p className="text-xs">
                      Status pesanan tetap Menunggu pembayaran. Anda dapat
                      mencoba simulasi pembayaran lagi di bawah ini.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={handleSimulateSuccess}
                    className="h-11 px-5 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] disabled:opacity-60 gm-btn"
                  >
                    {isProcessing ? "Memproses..." : "Simulasikan berhasil"}
                  </button>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={handleSimulateFail}
                    className="h-11 px-5 rounded-lg border border-[#111111] bg-white text-sm font-medium text-[#111111] hover:bg-[#F5F5F5] disabled:opacity-60 gm-btn"
                  >
                    {paymentOutcome === "failed"
                      ? "Simulasikan gagal lagi"
                      : "Simulasikan gagal"}
                  </button>
                </div>

                <div className="pt-2 text-center">
                  <Link
                    href={`/pesanan/${order.id}`}
                    className="inline-flex items-center min-h-[36px] text-xs font-medium text-[#6B6B6B] hover:text-[#2453FF]"
                  >
                    Bayar nanti dan lihat detail pesanan
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
