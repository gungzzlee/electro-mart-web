"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import BrandLogo from "@/components/BrandLogo";
import { CATEGORIES, ProductCategory } from "@/data/products";
import { logout } from "@/lib/auth";
import { CART_TOAST_EVENT } from "@/lib/cart";
import { formatTanggalID } from "@/lib/orders";
import {
  getNotifications,
  getNotificationTargetHref,
  getNotificationTypeLabel,
  getNotificationTypeStyle,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications";
import {
  useCurrentUser,
  useCartCount,
  useUnreadChatCount,
  useUnreadNotificationCount,
  useStoreSignal,
} from "@/lib/hooks";

interface HeaderProps {
  searchQuery?: string;
  onSearchChange?: (value: string) => void;
  selectedCategory?: "Semua" | ProductCategory;
  onCategoryChange?: (category: "Semua" | ProductCategory) => void;
  onLogoClick?: () => void;
}

const PROTECTED_PREFIXES = [
  "/keranjang",
  "/checkout",
  "/bayar",
  "/pesanan",
  "/profil",
  "/chat",
  "/notifikasi",
];

const POPULAR_SEARCHES = [
  "Corebook 14",
  "Pulse X",
  "KeyDeck 75",
  "VoltBrick 65W",
  "TabNote 11",
  "VaultDrive 1TB",
];

export default function Header({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  onLogoClick,
}: HeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isReady } = useCurrentUser();
  const cartCount = useCartCount();
  const unreadChatCount = useUnreadChatCount();
  const unreadNotifCount = useUnreadNotificationCount();
  const notifSignal = useStoreSignal("notifications");

  const [localQuery, setLocalQuery] = useState(searchQuery ?? "");
  const [localCategory, setLocalCategory] = useState<"Semua" | ProductCategory>(
    selectedCategory ?? "Semua"
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [cartToast, setCartToast] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isControlledSearch = typeof onSearchChange === "function";
  const isControlledCategory = typeof onCategoryChange === "function";
  const currentValue = isControlledSearch ? (searchQuery ?? "") : localQuery;
  const currentCategory = isControlledCategory
    ? (selectedCategory ?? "Semua")
    : localCategory;

  useEffect(() => {
    const handleToast = (e: Event) => {
      const detail = (e as CustomEvent<{ message?: string }>).detail;
      if (!detail?.message) return;
      setCartToast(detail.message);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => setCartToast(null), 3500);
    };
    window.addEventListener(CART_TOAST_EVENT, handleToast);
    return () => {
      window.removeEventListener(CART_TOAST_EVENT, handleToast);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen && !notifOpen) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (menuOpen && menuRef.current && !menuRef.current.contains(target)) {
        setMenuOpen(false);
      }
      if (notifOpen && notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEsc);
    };
  }, [menuOpen, notifOpen]);

  const handleInput = (val: string) => {
    if (isControlledSearch) {
      onSearchChange(val);
    } else {
      setLocalQuery(val);
    }
  };

  const handleCategorySelect = (val: "Semua" | ProductCategory) => {
    if (isControlledCategory) {
      onCategoryChange(val);
    } else {
      setLocalCategory(val);
    }
  };

  const navigateWithFilters = (q: string, cat: "Semua" | ProductCategory) => {
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (cat !== "Semua") params.set("kategori", cat);
    const qs = params.toString();
    router.push(qs ? `/?${qs}` : "/");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isControlledSearch) {
      navigateWithFilters(currentValue, currentCategory);
    }
  };

  const handlePopularClick = (term: string) => {
    if (isControlledSearch) {
      onSearchChange(term);
      if (isControlledCategory && currentCategory !== "Semua") {
        onCategoryChange("Semua");
      }
    } else {
      setLocalQuery(term);
      navigateWithFilters(term, "Semua");
    }
  };

  const handleLogout = () => {
    setMenuOpen(false);
    setNotifOpen(false);
    logout();
    if (PROTECTED_PREFIXES.some((prefix) => pathname?.startsWith(prefix))) {
      router.push("/");
    }
  };

  void notifSignal;
  const recentNotifications =
    isReady && user ? getNotifications(user.id).slice(0, 5) : [];

  const firstName = user?.name.split(" ")[0] ?? "Akun";
  const initial = user?.name.trim().charAt(0).toUpperCase() || "A";
  const cartHref = user ? "/keranjang" : "/login?redirect=/keranjang";

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-white/90 shadow-[0_4px_24px_rgba(17,17,17,0.04)]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-3">
          {/* Top Row: Logo + Wide Search (desktop) + Chat/Bell/Cart & Auth */}
          <div className="flex items-center justify-between gap-2 sm:gap-5">
            {/* Brand Logo */}
            <Link
              href="/"
              onClick={() => {
                if (onLogoClick) onLogoClick();
              }}
              className="flex items-center shrink-0 min-h-[44px]"
              aria-label="Beranda GUNG MART"
            >
              <BrandLogo size="md" />
            </Link>

            {/* Desktop Wide Search Bar with Category Dropdown & "Cari" Button */}
            <form
              onSubmit={handleSubmit}
              className="hidden md:flex flex-1 max-w-2xl items-center bg-white/90 border border-[#E5E5E5] rounded-2xl p-1 gap-1 shadow-[0_2px_10px_rgba(17,17,17,0.03)] focus-within:border-[#2453FF] focus-within:ring-2 focus-within:ring-[#2453FF]/15 transition-all"
              role="search"
            >
              <label htmlFor="header-category-select" className="sr-only">
                Kategori pencarian
              </label>
              <select
                id="header-category-select"
                value={currentCategory}
                onChange={(e) =>
                  handleCategorySelect(
                    e.target.value as "Semua" | ProductCategory
                  )
                }
                className="h-9 pl-3 pr-2 text-xs sm:text-sm font-medium text-[#111111] bg-[#F5F5F5] rounded-xl border border-transparent hover:border-[#E5E5E5] focus:border-[#2453FF] focus:outline-none cursor-pointer shrink-0"
              >
                <option value="Semua">Semua kategori</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <label htmlFor="desktop-search" className="sr-only">
                Cari produk elektronik
              </label>
              <input
                id="desktop-search"
                type="search"
                value={currentValue}
                onChange={(e) => handleInput(e.target.value)}
                placeholder="Cari laptop, headphone, aksesori..."
                className="flex-1 min-w-0 h-9 px-3 text-sm bg-transparent text-[#111111] placeholder:text-[#6B6B6B] focus:outline-none"
              />

              {currentValue && (
                <button
                  type="button"
                  onClick={() => handleInput("")}
                  aria-label="Hapus pencarian"
                  className="h-8 px-2.5 rounded-lg text-xs font-medium text-[#6B6B6B] hover:text-[#111111] hover:bg-[#F5F5F5] shrink-0"
                >
                  Hapus
                </button>
              )}

              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-[#2453FF] text-white text-xs sm:text-sm font-semibold hover:bg-[#1a43db] flex items-center gap-1.5 shrink-0 gm-btn"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <span>Cari</span>
              </button>
            </form>

            {/* Right Actions: Chat & Bell (logged in) + Cart Badge Icon + Auth / Account Dropdown */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {isReady && user && (
                <>
                  {/* Chat Icon with Unread Badge */}
                  <Link
                    href="/chat"
                    aria-label={`Chat penjual (${unreadChatCount} pesan belum dibaca)`}
                    className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl border bg-white/90 flex items-center justify-center gm-btn ${
                      pathname?.startsWith("/chat")
                        ? "border-[#2453FF] text-[#2453FF] bg-[#EAEFFF]"
                        : "border-[#E5E5E5] text-[#111111] hover:border-[#2453FF] hover:text-[#2453FF]"
                    }`}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                    {unreadChatCount > 0 && (
                      <span
                        className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#2453FF] text-white text-[11px] font-semibold flex items-center justify-center leading-none tabular-nums shadow-sm"
                        aria-hidden="true"
                      >
                        {unreadChatCount > 99 ? "99+" : unreadChatCount}
                      </span>
                    )}
                  </Link>

                  {/* Notification Bell Icon + Dropdown (5 Terbaru + /notifikasi) */}
                  <div className="relative" ref={notifRef}>
                    <button
                      type="button"
                      onClick={() => {
                        setNotifOpen((prev) => !prev);
                        setMenuOpen(false);
                      }}
                      aria-expanded={notifOpen}
                      aria-haspopup="true"
                      aria-label={`Notifikasi (${unreadNotifCount} belum dibaca)`}
                      className={`relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl border bg-white/90 flex items-center justify-center gm-btn ${
                        notifOpen || pathname?.startsWith("/notifikasi")
                          ? "border-[#2453FF] text-[#2453FF] bg-[#EAEFFF]"
                          : "border-[#E5E5E5] text-[#111111] hover:border-[#2453FF] hover:text-[#2453FF]"
                      }`}
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                      </svg>
                      {unreadNotifCount > 0 && (
                        <span
                          className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#2453FF] text-white text-[11px] font-semibold flex items-center justify-center leading-none tabular-nums shadow-sm"
                          aria-hidden="true"
                        >
                          {unreadNotifCount > 99 ? "99+" : unreadNotifCount}
                        </span>
                      )}
                    </button>

                    {notifOpen && (
                      <div
                        role="dialog"
                        aria-label="Notifikasi terbaru"
                        className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-[72px] sm:top-auto sm:mt-2 sm:w-88 md:w-96 bg-white/95 backdrop-blur-md border border-white rounded-[20px] z-50 shadow-[0_18px_40px_rgba(17,17,17,0.14)] overflow-hidden"
                      >
                        <div className="px-4 py-3 border-b border-[#E5E5E5] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#111111]">
                              Notifikasi
                            </span>
                            {unreadNotifCount > 0 && (
                              <span className="px-2 py-0.5 rounded-full bg-[#EAEFFF] text-[#2453FF] text-[11px] font-semibold tabular-nums">
                                {unreadNotifCount} baru
                              </span>
                            )}
                          </div>
                          {unreadNotifCount > 0 && (
                            <button
                              type="button"
                              onClick={() => markAllNotificationsRead(user.id)}
                              className="text-xs font-semibold text-[#2453FF] hover:underline"
                            >
                              Tandai dibaca
                            </button>
                          )}
                        </div>

                        <div className="max-h-[340px] overflow-y-auto divide-y divide-[#E5E5E5]">
                          {recentNotifications.length === 0 ? (
                            <div className="px-4 py-8 text-center text-xs text-[#6B6B6B]">
                              Belum ada notifikasi.
                            </div>
                          ) : (
                            recentNotifications.map((notif) => {
                              const isUnread = notif.readAt === null;
                              const href = getNotificationTargetHref(notif);
                              return (
                                <Link
                                  key={notif.id}
                                  href={href}
                                  onClick={() => {
                                    if (isUnread) {
                                      markNotificationRead(user.id, notif.id);
                                    }
                                    setNotifOpen(false);
                                  }}
                                  className={`block px-4 py-3 transition-colors hover:bg-[#EAEFFF]/50 ${
                                    isUnread ? "bg-[#EAEFFF]/30" : ""
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 mb-1">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${getNotificationTypeStyle(
                                        notif.type
                                      )}`}
                                    >
                                      {getNotificationTypeLabel(notif.type)}
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[11px] text-[#6B6B6B]">
                                        {formatTanggalID(notif.createdAt)}
                                      </span>
                                      {isUnread && (
                                        <span
                                          className="w-2 h-2 rounded-full bg-[#2453FF]"
                                          aria-label="Belum dibaca"
                                        />
                                      )}
                                    </div>
                                  </div>
                                  <p className="text-xs font-semibold text-[#111111]">
                                    {notif.title}
                                  </p>
                                  <p className="text-xs text-[#6B6B6B] line-clamp-2 mt-0.5">
                                    {notif.message}
                                  </p>
                                </Link>
                              );
                            })
                          )}
                        </div>

                        <div className="px-4 py-2.5 border-t border-[#E5E5E5] bg-white/80 text-center">
                          <Link
                            href="/notifikasi"
                            onClick={() => setNotifOpen(false)}
                            className="inline-flex items-center justify-center w-full py-1 text-xs font-semibold text-[#2453FF] hover:underline"
                          >
                            Lihat semua notifikasi
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Cart Icon with Badge */}
              <Link
                href={cartHref}
                aria-label={`Keranjang belanja (${cartCount} barang)`}
                className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl border border-[#E5E5E5] bg-white/90 flex items-center justify-center text-[#111111] hover:border-[#2453FF] hover:text-[#2453FF] gm-btn"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                <span
                  className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#2453FF] text-white text-[11px] font-semibold flex items-center justify-center leading-none tabular-nums shadow-sm"
                  aria-hidden="true"
                >
                  {cartCount}
                </span>
              </Link>

              {isReady && user ? (
                <div className="relative" ref={menuRef}>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen((prev) => !prev);
                      setNotifOpen(false);
                    }}
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    className="h-10 sm:h-11 px-2 sm:px-3.5 rounded-2xl border border-[#E5E5E5] bg-white/90 text-xs sm:text-sm font-medium text-[#111111] hover:border-[#2453FF] flex items-center gap-1.5 sm:gap-2 gm-btn"
                  >
                    <span
                      className="w-6 h-6 rounded-full bg-[#2453FF] text-white text-xs font-semibold flex items-center justify-center shrink-0"
                      aria-hidden="true"
                    >
                      {initial}
                    </span>
                    <span className="hidden sm:inline max-w-[110px] truncate">
                      {firstName}
                    </span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={`text-[#6B6B6B] transition-transform ${
                        menuOpen ? "rotate-180" : ""
                      }`}
                      aria-hidden="true"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      aria-label="Menu akun"
                      className="absolute right-0 mt-2 w-60 bg-white/95 backdrop-blur-md border border-white rounded-[20px] py-2 z-50 shadow-[0_18px_40px_rgba(17,17,17,0.12)]"
                    >
                      <div className="px-4 py-2.5 border-b border-[#E5E5E5]">
                        <p className="text-sm font-semibold text-[#111111] truncate">
                          {user.name}
                        </p>
                        <p className="text-xs text-[#6B6B6B] truncate">
                          {user.email}
                        </p>
                      </div>

                      <Link
                        href="/profil"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center px-4 min-h-[42px] text-sm text-[#111111] hover:bg-[#EAEFFF] hover:text-[#2453FF] transition-colors"
                      >
                        Profil
                      </Link>
                      <Link
                        href="/keranjang"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between px-4 min-h-[42px] text-sm text-[#111111] hover:bg-[#EAEFFF] hover:text-[#2453FF] transition-colors"
                      >
                        <span>Keranjang</span>
                        {cartCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#EAEFFF] text-[#2453FF] text-xs font-semibold tabular-nums">
                            {cartCount}
                          </span>
                        )}
                      </Link>
                      <Link
                        href="/pesanan"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center px-4 min-h-[42px] text-sm text-[#111111] hover:bg-[#EAEFFF] hover:text-[#2453FF] transition-colors"
                      >
                        Pesanan saya
                      </Link>
                      <Link
                        href="/chat"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between px-4 min-h-[42px] text-sm text-[#111111] hover:bg-[#EAEFFF] hover:text-[#2453FF] transition-colors"
                      >
                        <span>Chat penjual</span>
                        {unreadChatCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#EAEFFF] text-[#2453FF] text-xs font-semibold tabular-nums">
                            {unreadChatCount}
                          </span>
                        )}
                      </Link>
                      <Link
                        href="/notifikasi"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center justify-between px-4 min-h-[42px] text-sm text-[#111111] hover:bg-[#EAEFFF] hover:text-[#2453FF] transition-colors"
                      >
                        <span>Notifikasi</span>
                        {unreadNotifCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#EAEFFF] text-[#2453FF] text-xs font-semibold tabular-nums">
                            {unreadNotifCount}
                          </span>
                        )}
                      </Link>

                      <div className="my-1 border-t border-[#E5E5E5]" />

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="w-full text-left flex items-center px-4 min-h-[42px] text-sm font-medium text-[#DC2626] hover:bg-[#FEE2E2]/40 transition-colors"
                      >
                        Keluar
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="h-10 sm:h-11 px-3 sm:px-4 rounded-2xl border border-[#E5E5E5] bg-white/90 text-xs sm:text-sm font-medium text-[#111111] hover:border-[#2453FF] hover:text-[#2453FF] flex items-center justify-center gm-btn whitespace-nowrap"
                  >
                    Masuk
                  </Link>

                  <Link
                    href="/daftar"
                    className="h-10 sm:h-11 px-3 sm:px-4 rounded-2xl bg-[#2453FF] text-white text-xs sm:text-sm font-medium hover:bg-[#1a43db] flex items-center justify-center gm-btn whitespace-nowrap"
                  >
                    Daftar
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Mobile Search Bar with Category Dropdown & "Cari" Button */}
          <form
            onSubmit={handleSubmit}
            className="mt-3 md:hidden flex items-center bg-white/90 border border-[#E5E5E5] rounded-2xl p-1 gap-1 focus-within:border-[#2453FF]"
            role="search"
          >
            <label htmlFor="mobile-category-select" className="sr-only">
              Kategori pencarian
            </label>
            <select
              id="mobile-category-select"
              value={currentCategory}
              onChange={(e) =>
                handleCategorySelect(
                  e.target.value as "Semua" | ProductCategory
                )
              }
              className="h-9 pl-2 pr-1 text-xs font-medium text-[#111111] bg-[#F5F5F5] rounded-xl focus:outline-none max-w-[105px] truncate shrink-0"
            >
              <option value="Semua">Semua</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <label htmlFor="mobile-search" className="sr-only">
              Cari produk elektronik
            </label>
            <input
              id="mobile-search"
              type="search"
              value={currentValue}
              onChange={(e) => handleInput(e.target.value)}
              placeholder="Cari produk elektronik..."
              className="flex-1 min-w-0 h-9 px-2 text-sm bg-transparent text-[#111111] placeholder:text-[#6B6B6B] focus:outline-none"
            />

            <button
              type="submit"
              className="h-9 px-3 rounded-xl bg-[#2453FF] text-white text-xs font-semibold shrink-0"
            >
              Cari
            </button>
          </form>

          {/* Popular Search Links below Search */}
          <div className="mt-2.5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 md:justify-center">
            <span className="text-[11px] font-medium text-[#6B6B6B] shrink-0">
              Pencarian populer:
            </span>
            <div className="flex items-center gap-1.5">
              {POPULAR_SEARCHES.map((term) => {
                const isActive =
                  currentValue.trim().toLowerCase() === term.toLowerCase();
                return (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handlePopularClick(term)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? "bg-[#2453FF] text-white"
                        : "bg-[#EAEFFF] text-[#2453FF] hover:bg-[#2453FF] hover:text-white"
                    }`}
                  >
                    {term}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {cartToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-4 sm:right-6 z-50 max-w-sm bg-white/95 backdrop-blur-md text-[#111111] px-4 py-3 rounded-2xl border border-white shadow-[0_16px_36px_rgba(17,17,17,0.14)] flex items-center justify-between gap-4"
        >
          <span className="text-xs sm:text-sm font-medium">{cartToast}</span>
          <Link
            href="/keranjang"
            onClick={() => setCartToast(null)}
            className="text-xs font-semibold text-[#2453FF] hover:underline shrink-0"
          >
            Lihat keranjang
          </Link>
        </div>
      )}
    </>
  );
}
