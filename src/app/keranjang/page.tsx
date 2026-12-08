import React from "react";
import type { Metadata } from "next";
import CartClient from "@/components/CartClient";

export const metadata: Metadata = {
  title: "Keranjang Belanja — GUNG MART",
  description: "Kelola barang pilihan di keranjang belanja GUNG MART.",
};

export default function CartPage() {
  return <CartClient />;
}
