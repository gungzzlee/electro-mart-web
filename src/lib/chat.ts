import { DEMO_ACCOUNT } from "@/lib/auth";
import { PRODUCTS } from "@/data/products";
import { addNotification } from "@/lib/notifications";

export type ChatSenderRole = "buyer" | "seller";

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderRole: ChatSenderRole;
  text: string;
  imageUrl: string | null;
  productId: string | null;
  orderId: string | null;
  createdAt: string;
  readAt: string | null;
}

export const CHAT_CHANGE_EVENT = "gungmart:chat-change";

export function getConversationId(userId: string): string {
  return `conv-${userId}-gungmart`;
}

function chatStorageKey(userId: string): string {
  return `gungmart_chat_v1_${userId}`;
}

function createDemoSeedMessages(userId: string): ChatMessage[] {
  const convId = getConversationId(userId);
  return [
    {
      id: "msg-demo-01",
      conversationId: convId,
      senderRole: "buyer",
      text: "Halo admin, apakah Corebook 14 masih ready dan bergaransi resmi?",
      imageUrl: null,
      productId: "gm-01",
      orderId: null,
      createdAt: "2026-12-08T01:30:00.000Z",
      readAt: "2026-12-08T01:31:00.000Z",
    },
    {
      id: "msg-demo-02",
      conversationId: convId,
      senderRole: "seller",
      text: "Halo Andi, stok Corebook 14 tersedia 14 unit dan siap dikirim hari ini dari gudang Jakarta Selatan. Setiap unit bergaransi resmi toko 12 bulan.",
      imageUrl: null,
      productId: null,
      orderId: null,
      createdAt: "2026-12-08T01:40:00.000Z",
      readAt: null,
    },
  ];
}

function createDefaultWelcomeMessages(userId: string): ChatMessage[] {
  const convId = getConversationId(userId);
  return [
    {
      id: `msg-welcome-${userId}`,
      conversationId: convId,
      senderRole: "seller",
      text: "Halo! Selamat datang di layanan chat resmi GUNG MART. Silakan tanyakan detail produk atau status pesanan Anda di sini.",
      imageUrl: null,
      productId: null,
      orderId: null,
      createdAt: new Date().toISOString(),
      readAt: null,
    },
  ];
}

function saveMessages(userId: string, messages: ChatMessage[]): void {
  if (typeof window === "undefined" || !userId) return;
  window.localStorage.setItem(chatStorageKey(userId), JSON.stringify(messages));
  window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
}

export function getMessages(userId: string): ChatMessage[] {
  if (typeof window === "undefined" || !userId) return [];
  try {
    const raw = window.localStorage.getItem(chatStorageKey(userId));
    if (!raw) {
      const seed =
        userId === DEMO_ACCOUNT.id
          ? createDemoSeedMessages(userId)
          : createDefaultWelcomeMessages(userId);
      window.localStorage.setItem(chatStorageKey(userId), JSON.stringify(seed));
      return [...seed].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as ChatMessage[]).sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt)
    );
  } catch {
    return [];
  }
}

export function getUnreadChatCount(userId: string): number {
  return getMessages(userId).filter(
    (m) => m.senderRole === "seller" && m.readAt === null
  ).length;
}

export function markSellerMessagesRead(userId: string): void {
  const existing = getMessages(userId);
  const hasUnread = existing.some(
    (m) => m.senderRole === "seller" && m.readAt === null
  );
  if (!hasUnread) return;
  const nowIso = new Date().toISOString();
  const updated = existing.map((m) =>
    m.senderRole === "seller" && m.readAt === null
      ? { ...m, readAt: nowIso }
      : m
  );
  saveMessages(userId, updated);
}

export function markBuyerMessagesRead(userId: string): void {
  const existing = getMessages(userId);
  const hasUnread = existing.some(
    (m) => m.senderRole === "buyer" && m.readAt === null
  );
  if (!hasUnread) return;
  const nowIso = new Date().toISOString();
  const updated = existing.map((m) =>
    m.senderRole === "buyer" && m.readAt === null
      ? { ...m, readAt: nowIso }
      : m
  );
  saveMessages(userId, updated);
}

export function sendBuyerMessage(
  userId: string,
  input: {
    text: string;
    imageUrl?: string | null;
    productId?: string | null;
    orderId?: string | null;
  }
): ChatMessage {
  const existing = getMessages(userId);
  const msg: ChatMessage = {
    id: `msg-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    conversationId: getConversationId(userId),
    senderRole: "buyer",
    text: input.text,
    imageUrl: input.imageUrl ?? null,
    productId: input.productId ?? null,
    orderId: input.orderId ?? null,
    createdAt: new Date().toISOString(),
    readAt: null,
  };
  saveMessages(userId, [...existing, msg]);
  return msg;
}

export function simulateSellerReply(
  userId: string,
  context: {
    text: string;
    productId?: string | null;
    orderId?: string | null;
    isChatActive?: boolean;
  }
): ChatMessage {
  // First mark buyer messages as read
  markBuyerMessagesRead(userId);

  const product = context.productId
    ? PRODUCTS.find((p) => p.id === context.productId)
    : undefined;

  let replyText =
    "Terima kasih telah menghubungi GUNG MART. Tim kami telah menerima pesan Anda dan siap membantu kebutuhan perangkat elektronik Anda.";

  if (product) {
    replyText = `Terima kasih sudah menanyakan ${product.name}. Unit tersedia dengan garansi resmi toko 12 bulan dan pengiriman langsung dari gudang Jakarta Selatan.`;
  } else if (context.orderId) {
    replyText =
      "Terima kasih atas konfirmasinya. Pesanan Anda sudah tercatat di sistem GUNG MART dan dapat dipantau perkembangannya secara langsung di halaman detail pesanan.";
  } else if (context.text.toLowerCase().includes("garansi")) {
    replyText =
      "Semua produk di GUNG MART dilindungi garansi resmi toko 12 bulan terhitung sejak pesanan selesai.";
  } else if (
    context.text.toLowerCase().includes("kirim") ||
    context.text.toLowerCase().includes("ongkir")
  ) {
    replyText =
      "Pengiriman dilakukan dari gudang Jakarta Selatan pada hari kerja Senin–Sabtu (09.00–18.00 WIB). Ongkos kirim dihitung di halaman checkout.";
  }

  const existing = getMessages(userId);
  const nowIso = new Date().toISOString();
  const reply: ChatMessage = {
    id: `msg-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    conversationId: getConversationId(userId),
    senderRole: "seller",
    text: replyText,
    imageUrl: null,
    productId: null,
    orderId: null,
    createdAt: nowIso,
    readAt: context.isChatActive ? nowIso : null,
  };

  saveMessages(userId, [...existing, reply]);

  if (!context.isChatActive) {
    addNotification({
      userId,
      type: "CHAT_NEW",
      title: "Pesan baru dari GUNG MART",
      message: replyText,
      conversationId: reply.conversationId,
    });
  }

  return reply;
}
