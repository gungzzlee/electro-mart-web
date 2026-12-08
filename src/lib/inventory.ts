import { PRODUCTS, Product } from "@/data/products";

const STOCK_STORAGE_KEY = "gungmart_stock_overrides_v1";
export const STOCK_CHANGE_EVENT = "gungmart:stock-change";

export function getStockOverrides(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STOCK_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function getEffectiveStock(productId: string): number {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return 0;
  const overrides = getStockOverrides();
  if (typeof overrides[productId] === "number") {
    return Math.max(0, overrides[productId]);
  }
  return product.stock;
}

export function getProductWithLiveStock(product: Product): Product {
  return {
    ...product,
    stock: getEffectiveStock(product.id),
  };
}

export function deductStockForItems(
  items: Array<{ productId: string; quantity: number }>
): void {
  if (typeof window === "undefined") return;
  const overrides = getStockOverrides();
  for (const item of items) {
    const current = getEffectiveStock(item.productId);
    overrides[item.productId] = Math.max(0, current - item.quantity);
  }
  window.localStorage.setItem(STOCK_STORAGE_KEY, JSON.stringify(overrides));
  window.dispatchEvent(new Event(STOCK_CHANGE_EVENT));
}
