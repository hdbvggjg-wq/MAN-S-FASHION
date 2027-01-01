import type { CartItem, CodOrder } from '../types/store';

const STORAGE_KEYS = {
  cart: 'mf_store_cart_v1',
  wishlist: 'mf_store_wishlist_v1',
  orders: 'mf_store_orders_v1',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

/**
 * Storage adapter shaped for straightforward swap to Firebase Firestore
 * and an Admin COD Orders dashboard in the next phase.
 */
export const storeRepository = {
  getCart(): CartItem[] {
    return readJson<CartItem[]>(STORAGE_KEYS.cart, []);
  },

  saveCart(items: CartItem[]): void {
    writeJson(STORAGE_KEYS.cart, items);
  },

  getWishlist(): string[] {
    return readJson<string[]>(STORAGE_KEYS.wishlist, []);
  },

  saveWishlist(productIds: string[]): void {
    writeJson(STORAGE_KEYS.wishlist, productIds);
  },

  getOrders(): CodOrder[] {
    return readJson<CodOrder[]>(STORAGE_KEYS.orders, []);
  },

  saveOrder(order: CodOrder): CodOrder {
    const existing = readJson<CodOrder[]>(STORAGE_KEYS.orders, []);
    const updated = [order, ...existing];
    writeJson(STORAGE_KEYS.orders, updated);
    return order;
  },

  async createCodOrder(order: CodOrder): Promise<CodOrder> {
    return this.saveOrder(order);
  },

  removeOrder(orderId: string): CodOrder[] {
    const existing = readJson<CodOrder[]>(STORAGE_KEYS.orders, []);
    const updated = existing.filter((o) => o.orderId !== orderId);
    writeJson(STORAGE_KEYS.orders, updated);
    return updated;
  },
};

export function generateOrderId(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  return `MF-${year}-${suffix}`;
}
