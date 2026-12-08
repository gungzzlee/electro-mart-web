import React from "react";
import type { Metadata } from "next";
import PaymentClient from "@/components/PaymentClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Pembayaran — GUNG MART",
  description: "Halaman simulasi pembayaran pesanan GUNG MART.",
};

export default async function PaymentPage({ params }: PageProps) {
  const { id } = await params;
  return <PaymentClient orderId={id} />;
}
