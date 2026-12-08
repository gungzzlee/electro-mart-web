import React from "react";
import Link from "next/link";
import { CATEGORIES } from "@/data/products";
import BrandLogo from "@/components/BrandLogo";

export default function Footer() {
  return (
    <footer className="bg-white/75 border-t border-white mt-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Summary */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="mb-3">
              <BrandLogo size="sm" />
            </div>
            <p className="text-sm text-[#6B6B6B] leading-relaxed">
              Toko elektronik tunggal untuk komputer kerja, perangkat audio, dan
              aksesori harian dengan harga transparan dan garansi resmi toko.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h2 className="text-sm font-semibold text-[#111111] mb-3">
              Kategori Produk
            </h2>
            <ul className="space-y-2">
              {CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={`/?kategori=${encodeURIComponent(category)}`}
                    className="inline-flex items-center min-h-[32px] text-sm text-[#6B6B6B] hover:text-[#2453FF] transition-colors"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h2 className="text-sm font-semibold text-[#111111] mb-3">
              Akun Pelanggan
            </h2>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/login"
                  className="inline-flex items-center min-h-[32px] text-sm text-[#6B6B6B] hover:text-[#2453FF] transition-colors"
                >
                  Masuk ke akun
                </Link>
              </li>
              <li>
                <Link
                  href="/daftar"
                  className="inline-flex items-center min-h-[32px] text-sm text-[#6B6B6B] hover:text-[#2453FF] transition-colors"
                >
                  Daftar akun baru
                </Link>
              </li>
              <li>
                <Link
                  href="/keranjang"
                  className="inline-flex items-center min-h-[32px] text-sm text-[#6B6B6B] hover:text-[#2453FF] transition-colors"
                >
                  Keranjang belanja
                </Link>
              </li>
              <li>
                <Link
                  href="/pesanan"
                  className="inline-flex items-center min-h-[32px] text-sm text-[#6B6B6B] hover:text-[#2453FF] transition-colors"
                >
                  Pesanan saya
                </Link>
              </li>
              <li>
                <Link
                  href="/profil"
                  className="inline-flex items-center min-h-[32px] text-sm text-[#6B6B6B] hover:text-[#2453FF] transition-colors"
                >
                  Profil & alamat
                </Link>
              </li>
            </ul>
          </div>

          {/* Store Info */}
          <div>
            <h2 className="text-sm font-semibold text-[#111111] mb-3">
              Informasi Toko
            </h2>
            <ul className="space-y-2 text-sm text-[#6B6B6B]">
              <li>Senin – Sabtu, 09.00 – 18.00 WIB</li>
              <li>Pengiriman dari gudang Jakarta Selatan</li>
              <li>Garansi toko 12 bulan untuk setiap unit</li>
              <li>
                <a
                  href="mailto:halo@gungmart.example"
                  className="text-[#2453FF] hover:underline"
                >
                  Kirim email ke layanan pelanggan
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-[#E5E5E5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#6B6B6B]">
          <p>© 2026 GUNG MART. Semua harga dalam Rupiah.</p>
          <p>Garansi resmi toko 12 bulan untuk setiap produk.</p>
        </div>
      </div>
    </footer>
  );
}
