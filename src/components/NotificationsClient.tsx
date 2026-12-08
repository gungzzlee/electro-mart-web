"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { formatTanggalID } from "@/lib/orders";
import {
  getNotifications,
  getNotificationTargetHref,
  getNotificationTypeLabel,
  getNotificationTypeStyle,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications";
import { useCurrentUser, useStoreSignal } from "@/lib/hooks";

type NotifTab = "semua" | "belum-dibaca";

export default function NotificationsClient() {
  const router = useRouter();
  const { user, isReady } = useCurrentUser();
  const notifSignal = useStoreSignal("notifications");

  const [activeTab, setActiveTab] = useState<NotifTab>("semua");

  useEffect(() => {
    if (isReady && !user) {
      router.replace("/login?redirect=/notifikasi");
    }
  }, [isReady, user, router]);

  if (!isReady || !user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 max-w-[960px] w-full mx-auto px-4 sm:px-6 py-12 flex items-center justify-center">
          <p className="text-sm text-[#6B6B6B]">Memeriksa sesi akun...</p>
        </main>
        <Footer />
      </div>
    );
  }

  void notifSignal;
  const allNotifications = getNotifications(user.id);
  const unreadCount = allNotifications.filter((n) => n.readAt === null).length;
  const filtered =
    activeTab === "belum-dibaca"
      ? allNotifications.filter((n) => n.readAt === null)
      : allNotifications;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 max-w-[960px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-[#111111] tracking-tight">
              Notifikasi
            </h1>
            <p className="text-sm text-[#6B6B6B] mt-0.5">
              Pembaruan status pesanan dan pesan masuk dari GUNG MART.
            </p>
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={() => markAllNotificationsRead(user.id)}
              className="self-start sm:self-auto h-10 px-4 rounded-2xl bg-[#EAEFFF] text-[#2453FF] text-xs sm:text-sm font-semibold hover:bg-[#2453FF] hover:text-white transition-colors gm-btn"
            >
              Tandai semua dibaca ({unreadCount})
            </button>
          )}
        </div>

        {/* Filter Tabs */}
        <div
          className="flex items-center gap-2"
          role="tablist"
          aria-label="Filter notifikasi"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "semua"}
            onClick={() => setActiveTab("semua")}
            className={`h-10 px-4 rounded-2xl text-sm font-medium border transition-colors ${
              activeTab === "semua"
                ? "bg-[#2453FF] border-[#2453FF] text-white"
                : "bg-white/85 border-white text-[#111111] hover:border-[#2453FF]"
            }`}
          >
            Semua ({allNotifications.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "belum-dibaca"}
            onClick={() => setActiveTab("belum-dibaca")}
            className={`h-10 px-4 rounded-2xl text-sm font-medium border transition-colors ${
              activeTab === "belum-dibaca"
                ? "bg-[#2453FF] border-[#2453FF] text-white"
                : "bg-white/85 border-white text-[#111111] hover:border-[#2453FF]"
            }`}
          >
            Belum dibaca ({unreadCount})
          </button>
        </div>

        {/* Notifications List */}
        {filtered.length === 0 ? (
          <section className="gm-glass-card rounded-[24px] px-6 py-14 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-[#EAEFFF] mx-auto flex items-center justify-center text-[#2453FF]">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            </div>
            <h2 className="text-base sm:text-lg font-semibold text-[#111111]">
              {activeTab === "belum-dibaca"
                ? "Tidak ada notifikasi belum dibaca"
                : "Belum ada notifikasi"}
            </h2>
            <p className="text-sm text-[#6B6B6B] max-w-md mx-auto">
              Notifikasi pesanan dan balasan chat dari GUNG MART akan muncul di
              sini.
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center h-10 px-5 rounded-2xl bg-[#2453FF] text-white text-sm font-semibold gm-btn"
            >
              Jelajahi katalog
            </Link>
          </section>
        ) : (
          <div className="space-y-3">
            {filtered.map((notif) => {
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
                  }}
                  className={`block gm-glass-card rounded-[22px] p-4 sm:p-5 transition-colors hover:border-[#2453FF]/40 ${
                    isUnread ? "ring-1 ring-[#2453FF]/25 bg-white/95" : ""
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getNotificationTypeStyle(
                          notif.type
                        )}`}
                      >
                        {getNotificationTypeLabel(notif.type)}
                      </span>
                      {notif.orderNumber && (
                        <span className="text-xs font-medium text-[#6B6B6B]">
                          {notif.orderNumber}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <time
                        dateTime={notif.createdAt}
                        className="text-xs text-[#6B6B6B]"
                      >
                        {formatTanggalID(notif.createdAt)}
                      </time>
                      {isUnread && (
                        <span
                          className="w-2.5 h-2.5 rounded-full bg-[#2453FF]"
                          aria-label="Belum dibaca"
                        />
                      )}
                    </div>
                  </div>

                  <h2 className="text-sm sm:text-base font-semibold text-[#111111]">
                    {notif.title}
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-[#6B6B6B] leading-relaxed">
                    {notif.message}
                  </p>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
