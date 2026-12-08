import React from "react";
import type { Metadata } from "next";
import ProfileClient from "@/components/ProfileClient";

export const metadata: Metadata = {
  title: "Profil & Alamat — GUNG MART",
  description: "Kelola data diri, alamat pengiriman, dan kata sandi akun GUNG MART.",
};

export default function ProfilePage() {
  return <ProfileClient />;
}
