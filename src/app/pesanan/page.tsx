import React from "react";
import type { Metadata } from "next";
import OrdersClient from "@/components/OrdersClient";

export const metadata: Metadata = {
  title: "Pesanan Saya — GUNG MART",
  description: "Daftar dan status pesanan Anda di GUNG MART.",
};

export default function OrdersPage() {
  return <OrdersClient />;
}
