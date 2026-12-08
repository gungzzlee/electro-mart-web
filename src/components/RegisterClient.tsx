"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthShowcasePanel from "@/components/AuthShowcasePanel";
import PasswordInput from "@/components/PasswordInput";
import { register, sanitizeRedirect } from "@/lib/auth";

export default function RegisterClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const redirectTarget = sanitizeRedirect(rawRedirect);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [generalError, setGeneralError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const loginHref = rawRedirect
    ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
    : "/login";

  const clearFieldError = (key: keyof typeof fieldErrors) => {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    setFieldErrors({});
    setGeneralError("");

    const result = await register({
      name,
      email,
      phone,
      password,
      confirmPassword,
    });

    if (!result.ok) {
      setIsLoading(false);
      if (result.fieldErrors) {
        setFieldErrors({
          name: result.fieldErrors.name,
          email: result.fieldErrors.email,
          phone: result.fieldErrors.phone,
          password: result.fieldErrors.password,
          confirmPassword: result.fieldErrors.confirmPassword,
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
              Daftar Akun GUNG MART
            </h1>
            <p className="text-sm text-[#6B6B6B]">
              Lengkapi data diri berikut untuk langsung masuk dan mulai
              berbelanja.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="reg-name"
                className="block text-sm font-medium text-[#111111]"
              >
                Nama lengkap
              </label>
              <input
                id="reg-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  clearFieldError("name");
                }}
                placeholder="Nama lengkap Anda"
                autoComplete="name"
                disabled={isLoading}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={
                  fieldErrors.name ? "reg-name-error" : undefined
                }
                className={`w-full h-11 px-3.5 text-sm bg-white text-[#111111] placeholder:text-[#6B6B6B] border rounded-lg focus:outline-none transition-colors ${
                  fieldErrors.name
                    ? "border-[#DC2626] focus:border-[#DC2626]"
                    : "border-[#E5E5E5] focus:border-[#2453FF]"
                }`}
              />
              {fieldErrors.name && (
                <p id="reg-name-error" className="text-xs text-[#DC2626]">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="reg-email"
                  className="block text-sm font-medium text-[#111111]"
                >
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearFieldError("email");
                  }}
                  placeholder="nama@contoh.id"
                  autoComplete="email"
                  disabled={isLoading}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? "reg-email-error" : undefined
                  }
                  className={`w-full h-11 px-3.5 text-sm bg-white text-[#111111] placeholder:text-[#6B6B6B] border rounded-lg focus:outline-none transition-colors ${
                    fieldErrors.email
                      ? "border-[#DC2626] focus:border-[#DC2626]"
                      : "border-[#E5E5E5] focus:border-[#2453FF]"
                  }`}
                />
                {fieldErrors.email && (
                  <p id="reg-email-error" className="text-xs text-[#DC2626]">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="reg-phone"
                  className="block text-sm font-medium text-[#111111]"
                >
                  No. HP
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearFieldError("phone");
                  }}
                  placeholder="081234567890"
                  autoComplete="tel"
                  disabled={isLoading}
                  aria-invalid={Boolean(fieldErrors.phone)}
                  aria-describedby={
                    fieldErrors.phone ? "reg-phone-error" : undefined
                  }
                  className={`w-full h-11 px-3.5 text-sm bg-white text-[#111111] placeholder:text-[#6B6B6B] border rounded-lg focus:outline-none transition-colors ${
                    fieldErrors.phone
                      ? "border-[#DC2626] focus:border-[#DC2626]"
                      : "border-[#E5E5E5] focus:border-[#2453FF]"
                  }`}
                />
                {fieldErrors.phone && (
                  <p id="reg-phone-error" className="text-xs text-[#DC2626]">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>
            </div>

            <PasswordInput
              id="reg-password"
              label="Kata sandi"
              value={password}
              onChange={(val) => {
                setPassword(val);
                clearFieldError("password");
              }}
              placeholder="Minimal 8 karakter"
              autoComplete="new-password"
              error={fieldErrors.password}
              disabled={isLoading}
            />

            <PasswordInput
              id="reg-confirm-password"
              label="Konfirmasi kata sandi"
              value={confirmPassword}
              onChange={(val) => {
                setConfirmPassword(val);
                clearFieldError("confirmPassword");
              }}
              placeholder="Ulangi kata sandi"
              autoComplete="new-password"
              error={fieldErrors.confirmPassword}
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
              className="w-full h-11 rounded-lg bg-[#2453FF] text-white text-sm font-medium hover:bg-[#1a43db] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gm-btn"
            >
              {isLoading ? "Memproses..." : "Buat akun dan masuk"}
            </button>
          </form>
        </div>

        <div className="pt-4 border-t border-[#E5E5E5] flex items-center justify-between text-sm">
          <span className="text-[#6B6B6B]">Sudah punya akun?</span>
          <Link
            href={loginHref}
            className="inline-flex items-center min-h-[44px] font-medium text-[#2453FF] hover:underline"
          >
            Masuk di sini
          </Link>
        </div>
      </div>
    </div>
  );
}
