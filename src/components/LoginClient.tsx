"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthShowcasePanel from "@/components/AuthShowcasePanel";
import PasswordInput from "@/components/PasswordInput";
import {
  DEMO_ACCOUNT,
  DEMO_PASSWORD,
  login,
  sanitizeRedirect,
} from "@/lib/auth";

export default function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const redirectTarget = sanitizeRedirect(rawRedirect);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [generalError, setGeneralError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const registerHref = rawRedirect
    ? `/daftar?redirect=${encodeURIComponent(redirectTarget)}`
    : "/daftar";

  const handleFillDemo = () => {
    setEmail(DEMO_ACCOUNT.email);
    setPassword(DEMO_PASSWORD);
    setFieldErrors({});
    setGeneralError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    setFieldErrors({});
    setGeneralError("");

    const result = await login({ email, password });

    if (!result.ok) {
      setIsLoading(false);
      if (result.fieldErrors) {
        setFieldErrors({
          email: result.fieldErrors.email,
          password: result.fieldErrors.password,
        });
      }
      if (result.error) {
        setGeneralError(result.error);
      }
      return;
    }

    router.push(redirectTarget);
  };

  return (
    <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
      <AuthShowcasePanel />

      <div className="lg:col-span-7 bg-white border border-[#E5E5E5] rounded-xl p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
        <div className="space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-semibold text-[#111111] tracking-tight">
              Masuk ke GUNG MART
            </h1>
            <p className="text-sm text-[#6B6B6B]">
              Gunakan email dan kata sandi akun Anda untuk mengakses keranjang
              serta pesanan.
            </p>
          </div>

          {rawRedirect && redirectTarget !== "/" && (
            <div className="p-3.5 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2">
              <span className="text-[#111111]">
                Setelah masuk, Anda akan kembali ke{" "}
                <span className="font-medium">{redirectTarget}</span>
              </span>
              <Link
                href={redirectTarget}
                className="text-xs font-medium text-[#2453FF] hover:underline"
              >
                Kembali
              </Link>
            </div>
          )}

          {/* Demo Account Helper */}
          <div className="p-3.5 rounded-lg bg-[#F5F5F5] border border-[#E5E5E5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[#6B6B6B] space-y-0.5">
              <p className="font-medium text-[#111111]">Akun demo tersedia</p>
              <p>
                {DEMO_ACCOUNT.email} / {DEMO_PASSWORD}
              </p>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              disabled={isLoading}
              className="h-10 px-3.5 rounded-lg border border-[#111111] bg-white text-xs font-medium text-[#111111] hover:bg-[#111111] hover:text-white transition-colors gm-btn shrink-0"
            >
              Isi akun demo
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="login-email"
                className="block text-sm font-medium text-[#111111]"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                placeholder="nama@contoh.id"
                autoComplete="email"
                disabled={isLoading}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={
                  fieldErrors.email ? "login-email-error" : undefined
                }
                className={`w-full h-11 px-3.5 text-sm bg-white text-[#111111] placeholder:text-[#6B6B6B] border rounded-lg focus:outline-none transition-colors ${
                  fieldErrors.email
                    ? "border-[#DC2626] focus:border-[#DC2626]"
                    : "border-[#E5E5E5] focus:border-[#2453FF]"
                }`}
              />
              {fieldErrors.email && (
                <p id="login-email-error" className="text-xs text-[#DC2626]">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <PasswordInput
              id="login-password"
              label="Kata sandi"
              value={password}
              onChange={(val) => {
                setPassword(val);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder="Masukkan kata sandi"
              autoComplete="current-password"
              error={fieldErrors.password}
              disabled={isLoading}
            />

            {generalError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-[#FEE2E2] border border-[#FECACA] text-xs sm:text-sm text-[#DC2626] font-medium"
              >
                {generalError}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 gm-btn"
            >
              {isLoading ? "Memproses..." : "Masuk"}
            </button>
          </form>
        </div>

        <div className="pt-4 border-t border-[#E5E5E5] flex items-center justify-between text-sm">
          <span className="text-[#6B6B6B]">Belum punya akun?</span>
          <Link
            href={registerHref}
            className="inline-flex items-center min-h-[44px] font-medium text-[#2453FF] hover:underline"
          >
            Daftar sekarang
          </Link>
        </div>
      </div>
    </div>
  );
}
