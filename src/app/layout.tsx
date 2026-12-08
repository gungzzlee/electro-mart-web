import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GUNG MART — Toko Elektronik Resmi",
  description:
    "Toko online elektronik tunggal GUNG MART. Komputer, audio, aksesori, dan perangkat harian dengan harga transparan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="min-h-screen gm-ambient-bg text-[#111111] font-sans antialiased selection:bg-[#2453FF] selection:text-white">
        {children}
      </body>
    </html>
  );
}
