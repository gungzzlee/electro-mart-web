import { DEMO_ACCOUNT } from "@/lib/auth";

export type NotificationType =
  | "ORDER_PAID"
  | "ORDER_PROCESSED"
  | "ORDER_SHIPPED"
  | "ORDER_COMPLETED"
  | "CHAT_NEW";

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  orderId?: string;
  orderNumber?: string;
  conversationId?: string;
  createdAt: string;
  readAt: string | null;
}

export const NOTIFICATIONS_CHANGE_EVENT = "gungmart:notifications-change";

function notificationsKey(userId: string): string {
  return `gungmart_notifications_v1_${userId}`;
}

const DEMO_SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: "ntf-demo-01",
    userId: DEMO_ACCOUNT.id,
    type: "CHAT_NEW",
    title: "Pesan baru dari GUNG MART",
    message:
      "Halo Andi, stok Corebook 14 tersedia 14 unit dan siap dikirim hari ini.",
    conversationId: `conv-${DEMO_ACCOUNT.id}-gungmart`,
    createdAt: "2026-12-08T01:40:00.000Z",
    readAt: null,
  },
  {
    id: "ntf-demo-02",
    userId: DEMO_ACCOUNT.id,
    type: "ORDER_SHIPPED",
    title: "Pesanan sedang dikirim",
    message:
      "Pesanan GM-20261204-072 telah diserahkan ke kurir dengan resi GMEXP-8824109531.",
    orderId: "ord-demo-04",
    orderNumber: "GM-20261204-072",
    createdAt: "2026-12-06T08:10:00.000Z",
    readAt: null,
  },
  {
    id: "ntf-demo-03",
    userId: DEMO_ACCOUNT.id,
    type: "ORDER_PROCESSED",
    title: "Pesanan sedang diproses",
    message:
      "Pesanan GM-20261205-081 sedang dikemas di gudang Jakarta Selatan.",
    orderId: "ord-demo-03",
    orderNumber: "GM-20261205-081",
    createdAt: "2026-12-05T14:20:00.000Z",
    readAt: "2026-12-05T15:00:00.000Z",
  },
  {
    id: "ntf-demo-04",
    userId: DEMO_ACCOUNT.id,
    type: "ORDER_PAID",
    title: "Pembayaran berhasil dikonfirmasi",
    message:
      "Pembayaran untuk pesanan GM-20261206-094 telah diterima dan menunggu proses gudang.",
    orderId: "ord-demo-02",
    orderNumber: "GM-20261206-094",
    createdAt: "2026-12-06T09:35:00.000Z",
    readAt: "2026-12-06T10:00:00.000Z",
  },
  {
    id: "ntf-demo-05",
    userId: DEMO_ACCOUNT.id,
    type: "ORDER_COMPLETED",
    title: "Pesanan selesai",
    message:
      "Pesanan GM-20261128-043 telah diterima. Terima kasih telah berbelanja di GUNG MART.",
    orderId: "ord-demo-05",
    orderNumber: "GM-20261128-043",
    createdAt: "2026-11-30T08:25:00.000Z",
    readAt: "2026-11-30T09:00:00.000Z",
  },
];

function createWelcomeNotifications(userId: string): AppNotification[] {
  return [
    {
      id: `ntf-welcome-${userId}`,
      userId,
      type: "CHAT_NEW",
      title: "Selamat datang di GUNG MART",
      message:
        "Tim GUNG MART siap membantu pertanyaan seputar spesifikasi produk maupun pesanan Anda.",
      conversationId: `conv-${userId}-gungmart`,
      createdAt: new Date().toISOString(),
      readAt: null,
    },
  ];
}

function saveNotifications(userId: string, items: AppNotification[]): void {
  if (typeof window === "undefined" || !userId) return;
  window.localStorage.setItem(notificationsKey(userId), JSON.stringify(items));
  window.dispatchEvent(new Event(NOTIFICATIONS_CHANGE_EVENT));
}

export function getNotifications(userId: string): AppNotification[] {
  if (typeof window === "undefined" || !userId) return [];
  try {
    const raw = window.localStorage.getItem(notificationsKey(userId));
    if (!raw) {
      const seed =
        userId === DEMO_ACCOUNT.id
          ? DEMO_SEED_NOTIFICATIONS
          : createWelcomeNotifications(userId);
      window.localStorage.setItem(
        notificationsKey(userId),
        JSON.stringify(seed)
      );
      return [...seed].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as AppNotification[]).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  } catch {
    return [];
  }
}

export function getUnreadNotificationCount(userId: string): number {
  return getNotifications(userId).filter((n) => n.readAt === null).length;
}

export function addNotification(
  input: Omit<AppNotification, "id" | "createdAt" | "readAt">
): AppNotification {
  const existing = getNotifications(input.userId);
  const next: AppNotification = {
    ...input,
    id: `ntf-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    createdAt: new Date().toISOString(),
    readAt: null,
  };
  saveNotifications(input.userId, [next, ...existing]);
  return next;
}

export function markNotificationRead(
  userId: string,
  notificationId: string
): AppNotification[] {
  const nowIso = new Date().toISOString();
  const updated = getNotifications(userId).map((item) =>
    item.id === notificationId && item.readAt === null
      ? { ...item, readAt: nowIso }
      : item
  );
  saveNotifications(userId, updated);
  return updated;
}

export function markAllNotificationsRead(userId: string): AppNotification[] {
  const nowIso = new Date().toISOString();
  const updated = getNotifications(userId).map((item) =>
    item.readAt === null ? { ...item, readAt: nowIso } : item
  );
  saveNotifications(userId, updated);
  return updated;
}

export function getNotificationTargetHref(n: AppNotification): string {
  if (n.type === "CHAT_NEW") return "/chat";
  if (n.orderId) return `/pesanan/${n.orderId}`;
  return "/pesanan";
}

export function getNotificationTypeLabel(type: NotificationType): string {
  switch (type) {
    case "ORDER_PAID":
      return "Dibayar";
    case "ORDER_PROCESSED":
      return "Diproses";
    case "ORDER_SHIPPED":
      return "Dikirim";
    case "ORDER_COMPLETED":
      return "Selesai";
    case "CHAT_NEW":
      return "Chat";
  }
}

export function getNotificationTypeStyle(type: NotificationType): string {
  switch (type) {
    case "ORDER_COMPLETED":
      return "bg-[#DCFCE7] text-[#15803D]";
    case "ORDER_PAID":
    case "ORDER_PROCESSED":
    case "ORDER_SHIPPED":
    case "CHAT_NEW":
      return "bg-[#EAEFFF] text-[#2453FF]";
  }
}
