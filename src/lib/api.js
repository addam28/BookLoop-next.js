// src/lib/api.js
// Reusable client for the BookLoop backend Express API

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
export const TOKEN_STORAGE_KEY = "bookloop_auth_token";
export const AUTH_USER_STORAGE_KEY = "bookloop_auth_user_id";

const LEGACY_SHARED_KEYS = [
  "bookloop_books",
  "bookloop_orders",
  "bookloop_cart",
  "bookloop_wishlist",
  "bookloop_users",
  "bookloop_current_user",
  "bookloop_messages",
  "bookloop_exchange_requests",
];

function clearLegacySharedStorage() {
  if (typeof window === "undefined") return;
  try {
    LEGACY_SHARED_KEYS.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore storage errors
  }
}

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getStoredUserId() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(AUTH_USER_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredSession(token, userId) {
  if (typeof window === "undefined") return;
  try {
    clearLegacySharedStorage();
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
    if (userId) {
      window.localStorage.setItem(AUTH_USER_STORAGE_KEY, String(userId));
    } else {
      window.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota/privacy errors
  }
}

export function clearStoredSession() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
    clearLegacySharedStorage();
  } catch {
    // Ignore storage errors
  }
}

const DEFAULT_REQUEST_TIMEOUT_MS = 18000;

/**
 * Universal fetch wrapper configured with credentials: "include" for HTTP-only cookies,
 * Authorization Bearer token fallback, and automatic request timeout protection.
 */
export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  const storedToken = getStoredToken();
  const timeoutMs =
    typeof options.timeoutMs === "number" && options.timeoutMs > 0
      ? options.timeoutMs
      : DEFAULT_REQUEST_TIMEOUT_MS;

  const defaultHeaders = {
    "Content-Type": "application/json",
    ...(storedToken ? { Authorization: `Bearer ${storedToken}` } : {}),
    ...options.headers,
  };

  const controller = new AbortController();
  const externalSignal = options.signal;
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const { timeoutMs: _ignoredTimeout, signal: _ignoredSignal, ...fetchOptions } = options;

  const config = {
    ...fetchOptions,
    credentials: "include", // Essential for cookie-based authentication across ports
    cache: options.cache || "no-store",
    headers: defaultHeaders,
    signal: controller.signal,
  };

  // If body is object and not already stringified, serialize it
  if (config.body && typeof config.body === "object") {
    config.body = JSON.stringify(config.body);
  }

  try {
    const res = await fetch(url, config);
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }

    if (!res.ok) {
      if (
        res.status === 401 &&
        !endpoint.startsWith("/auth/login") &&
        !endpoint.startsWith("/auth/register")
      ) {
        clearStoredSession();
      }
      const errorMsg =
        data?.error?.message ||
        data?.message ||
        (res.status === 503
          ? "Service or database is temporarily unavailable. Please try again."
          : res.status >= 500
          ? "Server error while processing your request. Please try again."
          : `Request failed with status ${res.status}`);
      const err = new Error(errorMsg);
      err.status = res.status;
      err.code =
        res.status === 401
          ? "INVALID_CREDENTIALS"
          : res.status === 503
          ? "SERVICE_UNAVAILABLE"
          : res.status >= 500
          ? "SERVER_ERROR"
          : "REQUEST_ERROR";
      err.data = data;
      throw err;
    }

    return data;
  } catch (error) {
    if (error?.name === "AbortError") {
      const timeoutErr = new Error(
        timedOut
          ? "The server took too long to respond and the request timed out. Please try again."
          : "Request was cancelled."
      );
      timeoutErr.status = 408;
      timeoutErr.code = timedOut ? "TIMEOUT" : "ABORTED";
      throw timeoutErr;
    }

    // Network/DNS/CORS unreachable errors across Chrome, Firefox, and Safari
    if (error instanceof TypeError) {
      const netErr = new Error(
        "Unable to connect to the BookLoop server. Please check your internet connection or ensure the backend is running."
      );
      netErr.status = 503;
      netErr.code = "NETWORK_ERROR";
      throw netErr;
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

// ==========================================
// Specialized API helper functions
// ==========================================

export const authAPI = {
  warmUp: () => apiRequest("/health", { method: "GET", timeoutMs: 12000 }).catch(() => null),
  getMe: () => apiRequest("/auth/me", { method: "GET" }),
  getSellerProfile: (id) => apiRequest(`/auth/seller/${id}`, { method: "GET" }),
  login: async (credentials) => {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: credentials,
      timeoutMs: 18000,
    });
    if (data?.token) {
      setStoredSession(data.token, data?.user?._id || data?.user?.id);
    }
    return data;
  },
  register: async (userData) => {
    const data = await apiRequest("/auth/register", { method: "POST", body: userData });
    if (data?.token) {
      setStoredSession(data.token, data?.user?._id || data?.user?.id);
    }
    return data;
  },
  logout: async () => {
    try {
      return await apiRequest("/auth/logout", { method: "POST" });
    } finally {
      clearStoredSession();
    }
  },
};

export const booksAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        query.append(key, val);
      }
    });
    const qStr = query.toString();
    return apiRequest(`/books${qStr ? `?${qStr}` : ""}`, { method: "GET" });
  },
  getById: (id) => apiRequest(`/books/${id}`, { method: "GET" }),
  getMyListings: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/books/my-listings${query ? `?${query}` : ""}`, { method: "GET" });
  },
  create: (bookData) => apiRequest("/books", { method: "POST", body: bookData }),
  uploadImages: (images) => apiRequest("/books/upload-images", { method: "POST", body: { images } }),
  update: (id, bookData) => apiRequest(`/books/${id}`, { method: "PUT", body: bookData }),
  delete: (id) => apiRequest(`/books/${id}`, { method: "DELETE" }),
};

export const cartAPI = {
  get: () => apiRequest("/cart", { method: "GET" }),
  addItem: (bookId, quantity = 1) => apiRequest("/cart/items", { method: "POST", body: { bookId, quantity } }),
  updateItemQuantity: (bookId, quantity) =>
    apiRequest(`/cart/items/${bookId}`, { method: "PATCH", body: { quantity } }),
  removeItem: (bookId) => apiRequest(`/cart/items/${bookId}`, { method: "DELETE" }),
};

export const wishlistAPI = {
  get: () => apiRequest("/wishlist", { method: "GET" }),
  add: (bookId) => apiRequest(`/wishlist/${bookId}`, { method: "POST" }),
  remove: (bookId) => apiRequest(`/wishlist/${bookId}`, { method: "DELETE" }),
};

export const ordersAPI = {
  create: (payload) =>
    apiRequest("/orders", {
      method: "POST",
      body: typeof payload === "string" ? { bookId: payload } : payload,
    }),
  getMyOrders: () => apiRequest("/orders/my-orders", { method: "GET" }),
  getMySales: () => apiRequest("/orders/sales", { method: "GET" }),
  getById: (id) => apiRequest(`/orders/${id}`, { method: "GET" }),
  updateStatus: (id, status, noteOrPayload = "") => {
    const body =
      noteOrPayload && typeof noteOrPayload === "object"
        ? { status, ...noteOrPayload }
        : { status, note: noteOrPayload };
    return apiRequest(`/orders/${id}/status`, { method: "PATCH", body });
  },
  updatePickupDetails: (id, pickupDetails) =>
    apiRequest(`/orders/${id}/pickup-details`, {
      method: "PATCH",
      body: { pickupDetails },
    }),
  getMessages: (id, after = "") => {
    const qs = after ? `?after=${encodeURIComponent(after)}` : "";
    return apiRequest(`/orders/${id}/messages${qs}`, { method: "GET" });
  },
  sendMessage: (id, message) =>
    apiRequest(`/orders/${id}/messages`, {
      method: "POST",
      body: { message },
    }),
  markMessagesRead: (id) =>
    apiRequest(`/orders/${id}/messages/read`, { method: "PATCH" }),
  getSellerAnalytics: () => apiRequest("/seller/analytics", { method: "GET" }),
};

export const exchangesAPI = {
  create: (exchangeData) => apiRequest("/exchanges", { method: "POST", body: exchangeData }),
  getAll: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/exchanges${query ? `?${query}` : ""}`, { method: "GET" });
  },
  getById: (id) => apiRequest(`/exchanges/${id}`, { method: "GET" }),
  updateStatus: (id, status) => apiRequest(`/exchanges/${id}/status`, { method: "PATCH", body: { status } }),
};

export const reviewsAPI = {
  getForBook: (bookId) => apiRequest(`/reviews/book/${bookId}`, { method: "GET" }),
  checkEligibility: (bookId) => apiRequest(`/reviews/eligibility/${bookId}`, { method: "GET" }),
  create: (reviewData) => apiRequest("/reviews", { method: "POST", body: reviewData }),
  update: (id, reviewData) => apiRequest(`/reviews/${id}`, { method: "PUT", body: reviewData }),
  delete: (id) => apiRequest(`/reviews/${id}`, { method: "DELETE" }),
};

export const notificationsAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") query.append(key, val);
    });
    const qs = query.toString();
    return apiRequest(`/notifications${qs ? `?${qs}` : ""}`, { method: "GET" });
  },
  markRead: (id) => apiRequest(`/notifications/${id}/read`, { method: "PATCH" }),
  markAllRead: () => apiRequest("/notifications/read-all", { method: "PATCH" }),
};

export const sellerAPI = {
  getAnalytics: () => apiRequest("/seller/analytics", { method: "GET" }),
  getPublicProfile: (id) => apiRequest(`/auth/seller/${id}`, { method: "GET" }),
};

export const chatsAPI = {
  getAll: () => apiRequest("/chats", { method: "GET" }),
  getUnreadCount: () => apiRequest("/chats/unread-count", { method: "GET" }),
  startOrGet: (payload) =>
    apiRequest("/chats/start", { method: "POST", body: payload }),
  getById: (id, after = "") => {
    const qs = after ? `?after=${encodeURIComponent(after)}` : "";
    return apiRequest(`/chats/${id}${qs}`, { method: "GET" });
  },
  sendMessage: (id, payload) =>
    apiRequest(`/chats/${id}/messages`, {
      method: "POST",
      body: typeof payload === "string" ? { text: payload } : payload,
    }),
  markRead: (id) => apiRequest(`/chats/${id}/read`, { method: "PATCH" }),
};

export const adminAPI = {
  getStats: () => apiRequest("/admin/stats", { method: "GET" }),
  getUsers: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "all") query.append(k, v);
    });
    const qs = query.toString();
    return apiRequest(`/admin/users${qs ? `?${qs}` : ""}`, { method: "GET" });
  },
  updateUserRole: (id, role) =>
    apiRequest(`/admin/users/${id}/role`, { method: "PATCH", body: { role } }),
  deleteUser: (id) => apiRequest(`/admin/users/${id}`, { method: "DELETE" }),
  getBooks: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "all") query.append(k, v);
    });
    const qs = query.toString();
    return apiRequest(`/admin/books${qs ? `?${qs}` : ""}`, { method: "GET" });
  },
  updateBookStatus: (id, status) =>
    apiRequest(`/admin/books/${id}/status`, { method: "PATCH", body: { status } }),
  deleteBook: (id) => apiRequest(`/admin/books/${id}`, { method: "DELETE" }),
  getOrders: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "all") query.append(k, v);
    });
    const qs = query.toString();
    return apiRequest(`/admin/orders${qs ? `?${qs}` : ""}`, { method: "GET" });
  },
  updateOrderStatus: (id, status) =>
    apiRequest(`/admin/orders/${id}/status`, { method: "PATCH", body: { status } }),
  getExchanges: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "all") query.append(k, v);
    });
    const qs = query.toString();
    return apiRequest(`/admin/exchanges${qs ? `?${qs}` : ""}`, { method: "GET" });
  },
  updateExchangeStatus: (id, status) =>
    apiRequest(`/admin/exchanges/${id}/status`, { method: "PATCH", body: { status } }),
};
