import React, { Suspense } from "react";
import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RegisterClient from "@/components/RegisterClient";

export const metadata: Metadata = {
  title: "Daftar — GUNG MART",
  description: "Buat akun pelanggan GUNG MART.",
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <Header />
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 flex items-center">
        <Suspense
          fallback={
            <div className="w-full max-w-md mx-auto bg-white border border-[#E5E5E5] rounded-xl p-6 text-sm text-[#6B6B6B]">
              Memuat halaman pendaftaran...
            </div>
          }
        >
          <RegisterClient />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
