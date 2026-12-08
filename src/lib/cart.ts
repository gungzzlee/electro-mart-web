import { PRODUCTS } from "@/data/products";
import { getEffectiveStock } from "@/lib/inventory";

export interface CartItem {
  productId: string;
  quantity: number;
  selected: boolean;
}

export const CART_CHANGE_EVENT = "gungmart:cart-change";
export const CART_TOAST_EVENT = "gungmart:cart-toast";

export function notifyCartToast(message: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<{ message: string }>(CART_TOAST_EVENT, {
      detail: { message },
    })
  );
}

function cartKey(userId: string): string {
  return `gungmart_cart_v1_${userId}`;
}

export function getCart(userId: string): CartItem[] {
  if (typeof window === "undefined" || !userId) return [];
  try {
    const raw = window.localStorage.getItem(cartKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Keep only valid products and enforce stock limits
    return parsed
      .filter((item) => PRODUCTS.some((p) => p.id === item?.productId))
      .map((item) => {
        const stock = getEffectiveStock(item.productId);
        const qty =
          stock > 0
            ? Math.min(Math.max(1, Number(item.quantity) || 1), stock)
            : 1;
        return {
          productId: item.productId,
          quantity: qty,
          selected: stock > 0 ? Boolean(item.selected) : false,
        };
      });
  } catch {
    return [];
  }
}

function saveCart(userId: string, items: CartItem[]): void {
  if (typeof window === "undefined" || !userId) return;
  window.localStorage.setItem(cartKey(userId), JSON.stringify(items));
  window.dispatchEvent(new Event(CART_CHANGE_EVENT));
}

export function getCartCount(userId: string): number {
  return getCart(userId).reduce((sum, item) => sum + item.quantity, 0);
}

export function addToCart(
  userId: string,
  productId: string,
  quantity = 1
): { ok: boolean; items: CartItem[]; message: string } {
  const stock = getEffectiveStock(productId);
  if (stock <= 0) {
    return {
      ok: false,
      items: getCart(userId),
      message: "Stok produk sedang habis.",
    };
  }

  const cart = getCart(userId);
  const existingIdx = cart.findIndex((c) => c.productId === productId);
  const safeAddQty = Math.max(1, quantity);

  if (existingIdx >= 0) {
    const nextQty = Math.min(cart[existingIdx].quantity + safeAddQty, stock);
    cart[existingIdx] = {
      ...cart[existingIdx],
      quantity: nextQty,
      selected: true,
    };
  } else {
    cart.push({
      productId,
      quantity: Math.min(safeAddQty, stock),
      selected: true,
    });
  }

  saveCart(userId, cart);
  return {
    ok: true,
    items: cart,
    message: "Produk ditambahkan ke keranjang.",
  };
}

export function updateCartQuantity(
  userId: string,
  productId: string,
  quantity: number
): CartItem[] {
  const stock = getEffectiveStock(productId);
  const cart = getCart(userId).map((item) => {
    if (item.productId !== productId) return item;
    if (stock <= 0) {
      return { ...item, quantity: 1, selected: false };
    }
    return {
      ...item,
      quantity: Math.min(Math.max(1, quantity), stock),
    };
  });
  saveCart(userId, cart);
  return cart;
}

export function toggleCartItemSelection(
  userId: string,
  productId: string
): CartItem[] {
  const stock = getEffectiveStock(productId);
  const cart = getCart(userId).map((item) => {
    if (item.productId !== productId) return item;
    if (stock <= 0) return { ...item, selected: false };
    return { ...item, selected: !item.selected };
  });
  saveCart(userId, cart);
  return cart;
}

export function toggleSelectAllCart(
  userId: string,
  selected: boolean
): CartItem[] {
  const cart = getCart(userId).map((item) => {
    const stock = getEffectiveStock(item.productId);
    if (stock <= 0) return { ...item, selected: false };
    return { ...item, selected };
  });
  saveCart(userId, cart);
  return cart;
}

export function removeCartItem(userId: string, productId: string): CartItem[] {
  const cart = getCart(userId).filter((item) => item.productId !== productId);
  saveCart(userId, cart);
  return cart;
}

export function removeCartItems(
  userId: string,
  productIds: string[]
): CartItem[] {
  const removeSet = new Set(productIds);
  const cart = getCart(userId).filter((item) => !removeSet.has(item.productId));
  saveCart(userId, cart);
  return cart;
}
