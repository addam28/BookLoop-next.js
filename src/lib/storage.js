// Reusable safe LocalStorage helpers for BookLoop campus portal
// Prevents hydration mismatches, handles SSR safely, and eliminates duplication

export const BOOKLOOP_STORAGE_KEYS = {
  BOOKS: "bookloop_books",
  ORDERS: "bookloop_orders",
  CART: "bookloop_cart",
  WISHLIST: "bookloop_wishlist",
  USERS: "bookloop_users",
  CURRENT_USER: "bookloop_current_user",
  MESSAGES: "bookloop_messages",
  EXCHANGE_REQUESTS: "bookloop_exchange_requests",
};

/**
 * Safely read from localStorage on client-side only.
 * Returns fallback during SSR or if storage is unreadable/corrupted.
 */
export function safeGetStorage(key, fallback = null) {
  if (typeof window === "undefined") {
    return fallback;
  }
  try {
    const item = window.localStorage.getItem(key);
    if (!item) return fallback;
    const parsed = JSON.parse(item);
    return parsed !== null && parsed !== undefined ? parsed : fallback;
  } catch (error) {
    console.warn(`[BookLoop Storage] Error reading key "${key}":`, error);
    return fallback;
  }
}

/**
 * Safely write to localStorage on client-side only.
 */
export function safeSetStorage(key, value) {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`[BookLoop Storage] Error writing key "${key}":`, error);
    return false;
  }
}

/**
 * Safely remove an item from localStorage.
 */
export function safeRemoveStorage(key) {
  if (typeof window === "undefined") {
    return false;
  }
  try {
    window.localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.warn(`[BookLoop Storage] Error removing key "${key}":`, error);
    return false;
  }
}

/**
 * Safely deduplicate an array of objects by an 'id' property.
 */
export function deduplicateById(items, idKey = "id") {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  return items.filter((item) => {
    if (!item) return false;
    const identifier = typeof item === "object" ? item[idKey] : item;
    if (!identifier || seen.has(identifier)) return false;
    seen.add(identifier);
    return true;
  });
}
