import React, { Suspense } from "react";
import type { Metadata } from "next";
import CheckoutClient from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout — GUNG MART",
  description: "Konfirmasi alamat pengiriman dan buat pesanan di GUNG MART.",
};

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center text-sm text-[#6B6B6B]">
          Memuat halaman checkout...
        </div>
      }
    >
      <CheckoutClient />
    </Suspense>
  );
}
