import { DEMO_ACCOUNT } from "@/lib/auth";
import { deductStockForItems } from "@/lib/inventory";
import { addNotification } from "@/lib/notifications";

export type OrderStatus =
  | "Menunggu pembayaran"
  | "Dibayar"
  | "Diproses"
  | "Dikirim"
  | "Selesai"
  | "Dibatalkan";

export const ORDER_STATUSES: OrderStatus[] = [
  "Menunggu pembayaran",
  "Dibayar",
  "Diproses",
  "Dikirim",
  "Selesai",
  "Dibatalkan",
];

export const SHIPPING_FEE = 20000;

export interface OrderItemSnapshot {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface OrderAddressSnapshot {
  recipientName: string;
  phone: string;
  fullAddress: string;
  city: string;
  province: string;
  postalCode: string;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  createdAt: string;
  paymentDeadline: string;
  status: OrderStatus;
  items: OrderItemSnapshot[];
  address: OrderAddressSnapshot;
  note: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  trackingNumber?: string;
  timeline: OrderTimelineEntry[];
}

const ORDERS_STORAGE_KEY = "gungmart_orders_v1";
export const ORDERS_CHANGE_EVENT = "gungmart:orders-change";

const DEMO_SEED_ORDERS: Order[] = [
  {
    id: "ord-demo-01",
    orderNumber: "GM-20261207-101",
    userId: DEMO_ACCOUNT.id,
    createdAt: "2026-12-07T02:15:00.000Z",
    paymentDeadline: "2026-12-08T02:15:00.000Z",
    status: "Menunggu pembayaran",
    items: [
      {
        productId: "gm-07",
        slug: "keydeck-75",
        name: "KeyDeck 75",
        price: 1150000,
        image: "/products/keydeck-75/1.png",
        quantity: 1,
      },
    ],
    address: {
      recipientName: "Andi Pratama",
      phone: "081234567890",
      fullAddress: "Jl. Kemang Raya No. 42, Kelurahan Bangka, Kecamatan Mampang Prapatan",
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      postalCode: "12730",
    },
    note: "Tolong lapisi bubble wrap tambahan.",
    subtotal: 1150000,
    shippingFee: SHIPPING_FEE,
    total: 1170000,
    timeline: [
      {
        status: "Menunggu pembayaran",
        timestamp: "2026-12-07T02:15:00.000Z",
        note: "Pesanan dibuat dan menunggu pembayaran.",
      },
    ],
  },
  {
    id: "ord-demo-02",
    orderNumber: "GM-20261206-094",
    userId: DEMO_ACCOUNT.id,
    createdAt: "2026-12-06T09:30:00.000Z",
    paymentDeadline: "2026-12-07T09:30:00.000Z",
    status: "Dibayar",
    items: [
      {
        productId: "gm-09",
        slug: "voltbrick-65w",
        name: "VoltBrick 65W GaN",
        price: 349000,
        image: "/products/voltbrick-65w/1.png",
        quantity: 2,
      },
    ],
    address: {
      recipientName: "Andi Pratama",
      phone: "081234567890",
      fullAddress: "Jl. Kemang Raya No. 42, Kelurahan Bangka, Kecamatan Mampang Prapatan",
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      postalCode: "12730",
    },
    note: "",
    subtotal: 698000,
    shippingFee: SHIPPING_FEE,
    total: 718000,
    timeline: [
      {
        status: "Menunggu pembayaran",
        timestamp: "2026-12-06T09:30:00.000Z",
        note: "Pesanan dibuat.",
      },
      {
        status: "Dibayar",
        timestamp: "2026-12-06T09:42:00.000Z",
        note: "Pembayaran telah diterima.",
      },
    ],
  },
  {
    id: "ord-demo-03",
    orderNumber: "GM-20261205-082",
    userId: DEMO_ACCOUNT.id,
    createdAt: "2026-12-05T07:10:00.000Z",
    paymentDeadline: "2026-12-06T07:10:00.000Z",
    status: "Diproses",
    items: [
      {
        productId: "gm-11",
        slug: "viewcam-2k",
        name: "ViewCam 2K",
        price: 780000,
        image: "/products/viewcam-2k/1.png",
        quantity: 1,
      },
    ],
    address: {
      recipientName: "Andi Pratama (Kantor)",
      phone: "081234567890",
      fullAddress: "Jl. Jenderal Sudirman Kav. 28, Gedung Menara Lt. 7, Karet",
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      postalCode: "12920",
    },
    note: "Kirim pada jam kerja.",
    subtotal: 780000,
    shippingFee: SHIPPING_FEE,
    total: 800000,
    timeline: [
      {
        status: "Menunggu pembayaran",
        timestamp: "2026-12-05T07:10:00.000Z",
      },
      {
        status: "Dibayar",
        timestamp: "2026-12-05T07:20:00.000Z",
      },
      {
        status: "Diproses",
        timestamp: "2026-12-05T10:05:00.000Z",
        note: "Unit sedang dikemas di gudang Jakarta Selatan.",
      },
    ],
  },
  {
    id: "ord-demo-04",
    orderNumber: "GM-20261203-061",
    userId: DEMO_ACCOUNT.id,
    createdAt: "2026-12-03T04:00:00.000Z",
    paymentDeadline: "2026-12-04T04:00:00.000Z",
    status: "Dikirim",
    items: [
      {
        productId: "gm-04",
        slug: "pulse-x",
        name: "Pulse X",
        price: 2490000,
        image: "/products/pulse-x/1.png",
        quantity: 1,
      },
      {
        productId: "gm-12",
        slug: "vaultdrive-1tb",
        name: "VaultDrive 1TB",
        price: 1390000,
        image: "/products/vaultdrive-1tb/1.png",
        quantity: 1,
      },
    ],
    address: {
      recipientName: "Andi Pratama",
      phone: "081234567890",
      fullAddress: "Jl. Kemang Raya No. 42, Kelurahan Bangka, Kecamatan Mampang Prapatan",
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      postalCode: "12730",
    },
    note: "",
    subtotal: 3880000,
    shippingFee: SHIPPING_FEE,
    total: 3900000,
    trackingNumber: "GMEXP-8841209341",
    timeline: [
      {
        status: "Menunggu pembayaran",
        timestamp: "2026-12-03T04:00:00.000Z",
      },
      {
        status: "Dibayar",
        timestamp: "2026-12-03T04:12:00.000Z",
      },
      {
        status: "Diproses",
        timestamp: "2026-12-03T06:30:00.000Z",
      },
      {
        status: "Dikirim",
        timestamp: "2026-12-03T11:45:00.000Z",
        note: "Paket diserahkan ke kurir ekspedisi.",
      },
    ],
  },
  {
    id: "ord-demo-05",
    orderNumber: "GM-20261128-043",
    userId: DEMO_ACCOUNT.id,
    createdAt: "2026-11-28T03:45:00.000Z",
    paymentDeadline: "2026-11-29T03:45:00.000Z",
    status: "Selesai",
    items: [
      {
        productId: "gm-01",
        slug: "corebook-14",
        name: "Corebook 14",
        price: 11490000,
        image: "/products/corebook-14/1.png",
        quantity: 1,
      },
    ],
    address: {
      recipientName: "Andi Pratama",
      phone: "081234567890",
      fullAddress: "Jl. Kemang Raya No. 42, Kelurahan Bangka, Kecamatan Mampang Prapatan",
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      postalCode: "12730",
    },
    note: "Sertakan kartu garansi di dalam paket.",
    subtotal: 11490000,
    shippingFee: SHIPPING_FEE,
    total: 11510000,
    trackingNumber: "GMEXP-7731904412",
    timeline: [
      {
        status: "Menunggu pembayaran",
        timestamp: "2026-11-28T03:45:00.000Z",
      },
      {
        status: "Dibayar",
        timestamp: "2026-11-28T03:52:00.000Z",
      },
      {
        status: "Diproses",
        timestamp: "2026-11-28T06:15:00.000Z",
      },
      {
        status: "Dikirim",
        timestamp: "2026-11-28T10:30:00.000Z",
      },
      {
        status: "Selesai",
        timestamp: "2026-11-30T08:20:00.000Z",
        note: "Paket diterima oleh Andi Pratama.",
      },
    ],
  },
  {
    id: "ord-demo-06",
    orderNumber: "GM-20261121-019",
    userId: DEMO_ACCOUNT.id,
    createdAt: "2026-11-21T11:00:00.000Z",
    paymentDeadline: "2026-11-22T11:00:00.000Z",
    status: "Dibatalkan",
    items: [
      {
        productId: "gm-05",
        slug: "pulse-buds-lite",
        name: "Pulse Buds Lite",
        price: 649000,
        image: "/products/pulse-buds-lite/1.png",
        quantity: 1,
      },
    ],
    address: {
      recipientName: "Andi Pratama",
      phone: "081234567890",
      fullAddress: "Jl. Kemang Raya No. 42, Kelurahan Bangka, Kecamatan Mampang Prapatan",
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      postalCode: "12730",
    },
    note: "",
    subtotal: 649000,
    shippingFee: SHIPPING_FEE,
    total: 669000,
    timeline: [
      {
        status: "Menunggu pembayaran",
        timestamp: "2026-11-21T11:00:00.000Z",
      },
      {
        status: "Dibatalkan",
        timestamp: "2026-11-21T12:15:00.000Z",
        note: "Dibatalkan oleh pembeli.",
      },
    ],
  },
];

function readAllOrders(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        ORDERS_STORAGE_KEY,
        JSON.stringify(DEMO_SEED_ORDERS)
      );
      return [...DEMO_SEED_ORDERS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAllOrders(orders: Order[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  window.dispatchEvent(new Event(ORDERS_CHANGE_EVENT));
}

export function getOrdersByUser(userId: string): Order[] {
  return readAllOrders()
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getOrderById(userId: string, orderId: string): Order | null {
  return (
    readAllOrders().find((o) => o.id === orderId && o.userId === userId) ?? null
  );
}

export function createOrder(input: {
  userId: string;
  items: OrderItemSnapshot[];
  address: OrderAddressSnapshot;
  note: string;
}): Order {
  const now = new Date();
  const deadline = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const subtotal = input.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const total = subtotal + SHIPPING_FEE;

  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const suffix = String(Math.floor(100 + Math.random() * 900));

  const newOrder: Order = {
    id: `ord-${Date.now()}-${suffix}`,
    orderNumber: `GM-${y}${m}${d}-${suffix}`,
    userId: input.userId,
    createdAt: now.toISOString(),
    paymentDeadline: deadline.toISOString(),
    status: "Menunggu pembayaran",
    items: input.items.map((item) => ({ ...item })),
    address: { ...input.address },
    note: input.note.trim(),
    subtotal,
    shippingFee: SHIPPING_FEE,
    total,
    timeline: [
      {
        status: "Menunggu pembayaran",
        timestamp: now.toISOString(),
        note: "Pesanan dibuat dan menunggu pembayaran.",
      },
    ],
  };

  const all = readAllOrders();
  writeAllOrders([newOrder, ...all]);
  return newOrder;
}

export function markOrderPaid(userId: string, orderId: string): Order | null {
  const all = readAllOrders();
  const idx = all.findIndex((o) => o.id === orderId && o.userId === userId);
  if (idx === -1) return null;

  const order = all[idx];
  if (order.status !== "Menunggu pembayaran") {
    return order;
  }

  const nowIso = new Date().toISOString();
  const updated: Order = {
    ...order,
    status: "Dibayar",
    timeline: [
      ...order.timeline,
      {
        status: "Dibayar",
        timestamp: nowIso,
        note: "Simulasi pembayaran berhasil. Pesanan diteruskan ke admin untuk diproses.",
      },
    ],
  };

  all[idx] = updated;
  writeAllOrders(all);

  // Deduct stock when payment succeeds
  deductStockForItems(
    order.items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
  );

  addNotification({
    userId,
    type: "ORDER_PAID",
    title: "Pembayaran berhasil dikonfirmasi",
    message: `Pembayaran untuk pesanan ${updated.orderNumber} telah diterima.`,
    orderId: updated.id,
    orderNumber: updated.orderNumber,
  });

  return updated;
}

export function cancelOrder(userId: string, orderId: string): Order | null {
  const all = readAllOrders();
  const idx = all.findIndex((o) => o.id === orderId && o.userId === userId);
  if (idx === -1) return null;

  const order = all[idx];
  if (order.status !== "Menunggu pembayaran") {
    return order;
  }

  const updated: Order = {
    ...order,
    status: "Dibatalkan",
    timeline: [
      ...order.timeline,
      {
        status: "Dibatalkan",
        timestamp: new Date().toISOString(),
        note: "Dibatalkan oleh pembeli.",
      },
    ],
  };

  all[idx] = updated;
  writeAllOrders(all);
  return updated;
}

export function formatTanggalID(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function getStatusBadgeStyle(status: OrderStatus): {
  bg: string;
  text: string;
  border: string;
} {
  switch (status) {
    case "Menunggu pembayaran":
      return {
        bg: "bg-[#FEF3C7]",
        text: "text-[#B45309]",
        border: "border-[#FDE68A]",
      };
    case "Dibayar":
    case "Diproses":
    case "Dikirim":
      return {
        bg: "bg-[#EEF2FF]",
        text: "text-[#2453FF]",
        border: "border-[#C7D2FE]",
      };
    case "Selesai":
      return {
        bg: "bg-[#DCFCE7]",
        text: "text-[#15803D]",
        border: "border-[#BBF7D0]",
      };
    case "Dibatalkan":
      return {
        bg: "bg-[#FEE2E2]",
        text: "text-[#DC2626]",
        border: "border-[#FECACA]",
      };
  }
}
