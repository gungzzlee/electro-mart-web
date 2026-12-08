"use client";

import { useSyncExternalStore } from "react";
import { AUTH_CHANGE_EVENT, getUser, UserProfile } from "@/lib/auth";
import { CART_CHANGE_EVENT, getCartCount } from "@/lib/cart";
import { STOCK_CHANGE_EVENT, getStockOverrides } from "@/lib/inventory";
import { ADDRESS_CHANGE_EVENT } from "@/lib/addresses";
import { ORDERS_CHANGE_EVENT } from "@/lib/orders";
import { CHAT_CHANGE_EVENT, getUnreadChatCount } from "@/lib/chat";
import {
  NOTIFICATIONS_CHANGE_EVENT,
  getUnreadNotificationCount,
} from "@/lib/notifications";

function subscribeEvents(events: string[]) {
  return (onStoreChange: () => void) => {
    if (typeof window === "undefined") return () => {};
    const handler = () => onStoreChange();
    for (const ev of events) {
      window.addEventListener(ev, handler);
    }
    window.addEventListener("storage", handler);
    return () => {
      for (const ev of events) {
        window.removeEventListener(ev, handler);
      }
      window.removeEventListener("storage", handler);
    };
  };
}

const subscribeAuth = subscribeEvents([AUTH_CHANGE_EVENT]);
const subscribeCart = subscribeEvents([AUTH_CHANGE_EVENT, CART_CHANGE_EVENT]);
const subscribeStock = subscribeEvents([STOCK_CHANGE_EVENT]);
const subscribeAddresses = subscribeEvents([
  AUTH_CHANGE_EVENT,
  ADDRESS_CHANGE_EVENT,
]);
const subscribeOrders = subscribeEvents([AUTH_CHANGE_EVENT, ORDERS_CHANGE_EVENT]);
const subscribeChat = subscribeEvents([AUTH_CHANGE_EVENT, CHAT_CHANGE_EVENT]);
const subscribeNotifications = subscribeEvents([
  AUTH_CHANGE_EVENT,
  NOTIFICATIONS_CHANGE_EVENT,
]);

export function useCurrentUser(): { user: UserProfile | null; isReady: boolean } {
  const serialized = useSyncExternalStore(
    subscribeAuth,
    () => {
      const u = getUser();
      return u ? JSON.stringify(u) : "null";
    },
    () => "SSR"
  );

  if (serialized === "SSR") {
    return { user: null, isReady: false };
  }
  if (serialized === "null") {
    return { user: null, isReady: true };
  }
  try {
    return { user: JSON.parse(serialized) as UserProfile, isReady: true };
  } catch {
    return { user: null, isReady: true };
  }
}

export function useCartCount(): number {
  return useSyncExternalStore(
    subscribeCart,
    () => {
      const u = getUser();
      return u ? getCartCount(u.id) : 0;
    },
    () => 0
  );
}

export function useUnreadChatCount(): number {
  return useSyncExternalStore(
    subscribeChat,
    () => {
      const u = getUser();
      return u ? getUnreadChatCount(u.id) : 0;
    },
    () => 0
  );
}

export function useUnreadNotificationCount(): number {
  return useSyncExternalStore(
    subscribeNotifications,
    () => {
      const u = getUser();
      return u ? getUnreadNotificationCount(u.id) : 0;
    },
    () => 0
  );
}

export function useStockSnapshot(): string {
  return useSyncExternalStore(
    subscribeStock,
    () => JSON.stringify(getStockOverrides()),
    () => "{}"
  );
}

export function useStoreSignal(
  type: "address" | "orders" | "cart" | "chat" | "notifications"
): string {
  const sub =
    type === "address"
      ? subscribeAddresses
      : type === "orders"
      ? subscribeOrders
      : type === "chat"
      ? subscribeChat
      : type === "notifications"
      ? subscribeNotifications
      : subscribeCart;
  return useSyncExternalStore(
    sub,
    () => {
      if (typeof window === "undefined") return "0";
      const u = getUser();
      const uid = u?.id ?? "";
      return [
        window.localStorage.length,
        window.localStorage.getItem("gungmart_orders_v1")?.length ?? 0,
        window.localStorage.getItem("gungmart_addresses_v1")?.length ?? 0,
        window.localStorage.getItem(`gungmart_chat_v1_${uid}`) ?? "",
        window.localStorage.getItem(`gungmart_notifications_v1_${uid}`) ?? "",
      ].join("|");
    },
    () => "SSR"
  );
}
