"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import Header from "@/components/Header";
import { BrandMark } from "@/components/BrandLogo";
import { PRODUCTS, formatRupiah } from "@/data/products";
import {
  formatTanggalID,
  getOrderById,
  getStatusBadgeStyle,
} from "@/lib/orders";
import {
  getMessages,
  markSellerMessagesRead,
  sendBuyerMessage,
  simulateSellerReply,
} from "@/lib/chat";
import { useCurrentUser, useStoreSignal } from "@/lib/hooks";

const MAX_IMAGE_BYTES = 1_500_000;

function formatClock(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export default function ChatClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawProductId = searchParams.get("productId") ?? "";
  const rawOrderId = searchParams.get("orderId") ?? "";

  const { user, isReady } = useCurrentUser();
  const chatSignal = useStoreSignal("chat");

  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [attachedProductId, setAttachedProductId] = useState<string | null>(
    rawProductId || null
  );
  const [attachedOrderId, setAttachedOrderId] = useState<string | null>(
    rawOrderId || null
  );
  const [prevParamKey, setPrevParamKey] = useState(
    `${rawProductId}|${rawOrderId}`
  );
  const [isSellerTyping, setIsSellerTyping] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentParamKey = `${rawProductId}|${rawOrderId}`;
  if (currentParamKey !== prevParamKey) {
    setPrevParamKey(currentParamKey);
    setAttachedProductId(rawProductId || null);
    setAttachedOrderId(rawOrderId || null);
  }

  // Build redirect URL preserving context params for guests
  useEffect(() => {
    if (isReady && !user) {
      const qs = searchParams.toString();
      const target = qs ? `/chat?${qs}` : "/chat";
      router.replace(`/login?redirect=${encodeURIComponent(target)}`);
    }
  }, [isReady, user, router, searchParams]);

  // Mark incoming seller messages as read while viewing /chat
  useEffect(() => {
    if (!isReady || !user) return;
    markSellerMessagesRead(user.id);
  }, [isReady, user, chatSignal]);

  // Scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatSignal, isSellerTyping]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    };
  }, []);

  if (!isReady || !user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 max-w-[960px] w-full mx-auto px-4 sm:px-6 py-12 flex items-center justify-center">
          <p className="text-sm text-[#6B6B6B]">Memeriksa sesi akun...</p>
        </main>
      </div>
    );
  }

  void chatSignal;
  const messages = getMessages(user.id);

  const pendingProduct = attachedProductId
    ? PRODUCTS.find((p) => p.id === attachedProductId) ?? null
    : null;
  const pendingOrder = attachedOrderId
    ? getOrderById(user.id, attachedOrderId)
    : null;

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setUploadError("Pilih file gambar (PNG, JPG, atau WebP).");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError("Ukuran foto maksimal 1,5 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed && !imageUrl && !pendingProduct && !pendingOrder) return;

    const sentProductId = pendingProduct?.id ?? null;
    const sentOrderId = pendingOrder?.id ?? null;

    sendBuyerMessage(user.id, {
      text: trimmed,
      imageUrl,
      productId: sentProductId,
      orderId: sentOrderId,
    });

    setText("");
    setImageUrl(null);
    setUploadError(null);
    setAttachedProductId(null);
    setAttachedOrderId(null);

    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    setIsSellerTyping(true);
    replyTimerRef.current = setTimeout(() => {
      simulateSellerReply(user.id, {
        text: trimmed,
        productId: sentProductId,
        orderId: sentOrderId,
        isChatActive: true,
      });
      setIsSellerTyping(false);
    }, 950);
  };

  return (
    <div className="h-[100dvh] md:min-h-screen md:h-auto flex flex-col overflow-hidden md:overflow-visible">
      {/* Desktop Header (hidden on mobile so chat is full-screen) */}
      <div className="hidden md:block">
        <Header />
      </div>

      <main className="flex-1 min-h-0 w-full md:max-w-[960px] md:mx-auto md:px-6 md:py-6 flex flex-col">
        <section
          aria-label="Percakapan dengan GUNG MART"
          className="flex-1 min-h-0 flex flex-col bg-white/85 md:gm-glass-card md:rounded-[24px] md:h-[calc(100vh-176px)] md:min-h-[540px] md:max-h-[760px] overflow-hidden"
        >
          {/* Chat Conversation Top Bar */}
          <div className="shrink-0 px-4 sm:px-6 py-3.5 bg-white/85 backdrop-blur-md border-b border-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Link
                href={
                  pendingProduct
                    ? `/produk/${pendingProduct.slug}`
                    : pendingOrder
                    ? `/pesanan/${pendingOrder.id}`
                    : "/"
                }
                aria-label="Kembali"
                className="md:hidden w-9 h-9 rounded-xl bg-[#F5F5F5] text-[#111111] flex items-center justify-center shrink-0"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </Link>

              <div className="w-10 h-10 rounded-2xl bg-[#EAEFFF] border border-white flex items-center justify-center shrink-0">
                <BrandMark className="w-[20px] h-[24px]" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-sm sm:text-base font-bold text-[#111111] truncate">
                    GUNG MART
                  </h1>
                  <span className="px-2 py-0.5 rounded-full bg-[#EAEFFF] text-[#2453FF] text-[10px] font-semibold shrink-0">
                    Toko Resmi
                  </span>
                </div>
                <p className="text-xs text-[#6B6B6B] truncate">
                  {isSellerTyping
                    ? "Sedang mengetik..."
                    : "Layanan pelanggan elektronik"}
                </p>
              </div>
            </div>

            <Link
              href="/"
              className="hidden md:inline-flex items-center h-9 px-3.5 rounded-xl bg-[#F5F5F5] text-xs font-medium text-[#111111] hover:bg-[#EAEFFF] hover:text-[#2453FF] transition-colors"
            >
              Kembali ke katalog
            </Link>
          </div>

          {/* Scrollable Messages Area */}
          <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 space-y-3 bg-[#F5F5F5]/45">
            {messages.map((msg) => {
              const isBuyer = msg.senderRole === "buyer";
              const msgProduct = msg.productId
                ? PRODUCTS.find((p) => p.id === msg.productId) ?? null
                : null;
              const msgOrder = msg.orderId
                ? getOrderById(user.id, msg.orderId)
                : null;
              const orderBadge = msgOrder
                ? getStatusBadgeStyle(msgOrder.status)
                : null;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isBuyer ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[74%] rounded-[20px] p-3 sm:p-3.5 space-y-2.5 shadow-[0_2px_10px_rgba(17,17,17,0.04)] ${
                      isBuyer
                        ? "bg-[#2453FF] text-white rounded-br-md"
                        : "bg-white/95 border border-white text-[#111111] rounded-bl-md"
                    }`}
                  >
                    {/* Embedded Product Card */}
                    {msgProduct && (
                      <Link
                        href={`/produk/${msgProduct.slug}`}
                        className={`flex items-center gap-3 p-2.5 rounded-2xl border transition-colors ${
                          isBuyer
                            ? "bg-white/15 border-white/25 hover:bg-white/20 text-white"
                            : "bg-[#F5F5F5] border-[#E5E5E5] hover:border-[#2453FF] text-[#111111]"
                        }`}
                      >
                        <div className="relative w-12 h-12 rounded-xl bg-[#F5F5F5] overflow-hidden shrink-0">
                          <Image
                            src={msgProduct.images[0]}
                            alt={msgProduct.name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold line-clamp-1">
                            {msgProduct.name}
                          </p>
                          <p
                            className={`text-xs font-bold tabular-nums mt-0.5 ${
                              isBuyer ? "text-white" : "text-[#2453FF]"
                            }`}
                          >
                            {formatRupiah(msgProduct.price)}
                          </p>
                        </div>
                      </Link>
                    )}

                    {/* Embedded Order Card */}
                    {msgOrder && orderBadge && (
                      <Link
                        href={`/pesanan/${msgOrder.id}`}
                        className={`block p-3 rounded-2xl border transition-colors space-y-1.5 ${
                          isBuyer
                            ? "bg-white/15 border-white/25 hover:bg-white/20 text-white"
                            : "bg-[#F5F5F5] border-[#E5E5E5] hover:border-[#2453FF] text-[#111111]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold">
                            {msgOrder.orderNumber}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${orderBadge.bg} ${orderBadge.text} ${orderBadge.border}`}
                          >
                            {msgOrder.status}
                          </span>
                        </div>
                        <p
                          className={`text-[11px] ${
                            isBuyer ? "text-white/85" : "text-[#6B6B6B]"
                          }`}
                        >
                          {msgOrder.items.length} barang ·{" "}
                          {formatRupiah(msgOrder.total)}
                        </p>
                      </Link>
                    )}

                    {/* Uploaded Photo Attachment */}
                    {msg.imageUrl && (
                      <div className="overflow-hidden rounded-xl bg-black/5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={msg.imageUrl}
                          alt="Lampiran foto chat"
                          className="max-h-60 w-auto object-contain rounded-xl"
                        />
                      </div>
                    )}

                    {/* Plain Text Only (Never HTML) */}
                    {msg.text && (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                        {msg.text}
                      </p>
                    )}

                    {/* Timestamp & Sent/Read Status */}
                    <div
                      className={`flex items-center justify-end gap-1.5 text-[10px] ${
                        isBuyer ? "text-white/80" : "text-[#6B6B6B]"
                      }`}
                    >
                      <time
                        dateTime={msg.createdAt}
                        title={formatTanggalID(msg.createdAt)}
                      >
                        {formatClock(msg.createdAt)}
                      </time>
                      {isBuyer && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{msg.readAt ? "Dibaca" : "Terkirim"}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {isSellerTyping && (
              <div className="flex items-start">
                <div className="px-4 py-2.5 rounded-[20px] rounded-bl-md bg-white/95 border border-white text-xs text-[#6B6B6B]">
                  GUNG MART sedang mengetik...
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Pending Context / Photo Preview & Composer */}
          <div className="shrink-0 bg-white/90 backdrop-blur-md border-t border-white p-3 sm:p-4 space-y-2.5">
            {/* Attached Product or Order Context */}
            {(pendingProduct || pendingOrder) && (
              <div className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-[#EAEFFF]/75 border border-[#2453FF]/15">
                {pendingProduct ? (
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative w-10 h-10 rounded-xl bg-white overflow-hidden shrink-0">
                      <Image
                        src={pendingProduct.images[0]}
                        alt={pendingProduct.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-[#2453FF]">
                        Melampirkan produk
                      </p>
                      <p className="text-xs font-semibold text-[#111111] truncate">
                        {pendingProduct.name} ·{" "}
                        {formatRupiah(pendingProduct.price)}
                      </p>
                    </div>
                  </div>
                ) : pendingOrder ? (
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#2453FF]">
                      Melampirkan pesanan
                    </p>
                    <p className="text-xs font-semibold text-[#111111] truncate">
                      {pendingOrder.orderNumber} · {pendingOrder.status} ·{" "}
                      {formatRupiah(pendingOrder.total)}
                    </p>
                  </div>
                ) : null}

                <button
                  type="button"
                  onClick={() => {
                    setAttachedProductId(null);
                    setAttachedOrderId(null);
                  }}
                  aria-label="Hapus lampiran konteks"
                  className="w-7 h-7 rounded-full bg-white text-[#111111] hover:text-[#DC2626] flex items-center justify-center shrink-0"
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              </div>
            )}

            {/* Pending Image Preview */}
            {imageUrl && (
              <div className="flex items-center gap-3 p-2 rounded-2xl bg-[#F5F5F5] border border-[#E5E5E5] w-fit">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageUrl}
                  alt="Pratinjau foto"
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <span className="text-xs font-medium text-[#111111]">
                  Foto siap dikirim
                </span>
                <button
                  type="button"
                  onClick={() => setImageUrl(null)}
                  aria-label="Hapus foto"
                  className="w-7 h-7 rounded-full bg-white text-[#6B6B6B] hover:text-[#DC2626] flex items-center justify-center"
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              </div>
            )}

            {uploadError && (
              <p className="text-xs text-[#DC2626] font-medium" role="alert">
                {uploadError}
              </p>
            )}

            <form onSubmit={handleSend} className="flex items-end gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImagePick}
                className="sr-only"
                aria-label="Unggah foto ke chat"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Kirim foto"
                title="Kirim foto"
                className="w-11 h-11 rounded-2xl border border-[#E5E5E5] bg-[#F5F5F5] text-[#111111] hover:border-[#2453FF] hover:text-[#2453FF] flex items-center justify-center shrink-0 gm-btn"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </button>

              <label htmlFor="chat-message-input" className="sr-only">
                Tulis pesan untuk GUNG MART
              </label>
              <textarea
                id="chat-message-input"
                rows={1}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Tulis pesan untuk GUNG MART..."
                className="flex-1 min-h-[44px] max-h-28 py-2.5 px-4 text-sm bg-[#F5F5F5] text-[#111111] placeholder:text-[#6B6B6B] border border-[#E5E5E5] rounded-2xl focus:bg-white focus:border-[#2453FF] focus:outline-none resize-none"
              />

              <button
                type="submit"
                disabled={
                  !text.trim() && !imageUrl && !pendingProduct && !pendingOrder
                }
                className="h-11 px-4 sm:px-5 rounded-2xl bg-[#2453FF] text-white text-sm font-semibold hover:bg-[#1a43db] disabled:bg-[#F5F5F5] disabled:text-[#6B6B6B] disabled:border disabled:border-[#E5E5E5] disabled:cursor-not-allowed shrink-0 gm-btn"
              >
                Kirim
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
