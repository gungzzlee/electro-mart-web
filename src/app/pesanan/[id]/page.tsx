import React from "react";
import type { Metadata } from "next";
import OrderDetailClient from "@/components/OrderDetailClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Detail Pesanan — GUNG MART",
  description: "Rincian status dan barang pesanan Anda di GUNG MART.",
};

export default async function OrderDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <OrderDetailClient orderId={id} />;
}
