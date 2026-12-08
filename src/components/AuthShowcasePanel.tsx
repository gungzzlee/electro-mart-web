import React from "react";
import Image from "next/image";
import Link from "next/link";
import { formatRupiah } from "@/data/products";

export default function AuthShowcasePanel() {
  return (
    <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-white border border-[#E5E5E5] rounded-xl p-8">
      <div className="space-y-4">
        <span className="inline-block px-2.5 py-1 rounded bg-[#F5F5F5] border border-[#E5E5E5] text-xs font-medium text-[#2453FF]">
          Toko Elektronik Resmi
        </span>
        <h2 className="text-2xl font-semibold text-[#111111] tracking-tight leading-snug">
          Perangkat kerja dan audio harian dalam satu toko resmi.
        </h2>
        <p className="text-sm text-[#6B6B6B] leading-relaxed">
          Simpan keranjang belanja, kelola alamat pengiriman, dan pantau status
          pengemasan hingga paket tiba.
        </p>
      </div>

      {/* Featured Dual Product Poster */}
      <div className="grid grid-cols-2 gap-3 my-8">
        <Link
          href="/produk/corebook-14"
          className="gm-card group block bg-[#F5F5F5] border border-[#E5E5E5] rounded-lg overflow-hidden"
        >
          <div className="relative aspect-square w-full overflow-hidden border-b border-[#E5E5E5]">
            <Image
              src="/products/corebook-14/1.png"
              alt="Corebook 14"
              fill
              sizes="220px"
              className="gm-card-img object-cover"
            />
          </div>
          <div className="p-3 bg-white">
            <p className="text-xs font-medium text-[#111111] group-hover:text-[#2453FF]">
              Corebook 14
            </p>
            <p className="text-xs font-semibold text-[#111111] mt-0.5 tabular-nums">
              {formatRupiah(11490000)}
            </p>
          </div>
        </Link>

        <Link
          href="/produk/pulse-x"
          className="gm-card group block bg-[#F5F5F5] border border-[#E5E5E5] rounded-lg overflow-hidden"
        >
          <div className="relative aspect-square w-full overflow-hidden border-b border-[#E5E5E5]">
            <Image
              src="/products/pulse-x/1.png"
              alt="Pulse X"
              fill
              sizes="220px"
              className="gm-card-img object-cover"
            />
          </div>
          <div className="p-3 bg-white">
            <p className="text-xs font-medium text-[#111111] group-hover:text-[#2453FF]">
              Pulse X
            </p>
            <p className="text-xs font-semibold text-[#111111] mt-0.5 tabular-nums">
              {formatRupiah(2490000)}
            </p>
          </div>
        </Link>
      </div>

      <div className="pt-4 border-t border-[#E5E5E5] text-xs text-[#6B6B6B] space-y-1">
        <p>Ongkos kirim tetap Rp 20.000 ke seluruh wilayah pengiriman.</p>
        <p>Garansi toko 12 bulan untuk setiap unit yang dibeli.</p>
      </div>
    </aside>
  );
}
