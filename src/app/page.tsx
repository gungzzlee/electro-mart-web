import React, { Suspense } from "react";
import CatalogClient from "@/components/CatalogClient";

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center text-sm text-[#6B6B6B]">
          Memuat katalog GUNG MART...
        </div>
      }
    >
      <CatalogClient />
    </Suspense>
  );
}
