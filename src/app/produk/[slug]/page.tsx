import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  PRODUCTS,
  getProductBySlug,
  getSimilarProducts,
} from "@/data/products";
import ProductDetailClient from "@/components/ProductDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return PRODUCTS.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return {
      title: "Produk tidak ditemukan — GUNG MART",
    };
  }

  return {
    title: `${product.name} — GUNG MART`,
    description: product.tagline,
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const similarProducts = getSimilarProducts(product, 5);

  return (
    <ProductDetailClient product={product} similarProducts={similarProducts} />
  );
}
