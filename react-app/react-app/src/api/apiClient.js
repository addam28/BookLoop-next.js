// src/api/apiClient.js
// Universal API client for BookLoop backend Express API

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

/**
 * Universal fetch wrapper configured with credentials: "include" for cookie-based auth
 */
export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const config = {
    ...options,
    credentials: 'include', // Sends and receives HTTP-only cookies across origins/ports
    headers: defaultHeaders,
  };

  if (config.body && typeof config.body === 'object') {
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
      const errorMsg =
        data?.error?.message ||
        data?.message ||
        `Request failed with status ${res.status}`;
      const err = new Error(errorMsg);
      err.status = res.status;
      err.data = data;
      throw err;
    }

    return data;
  } catch (error) {
    if (!error.status) {
      error.message = error.message || 'Unable to connect to BookLoop API server';
    }
    throw error;
  }
}

// 1. Authentication Endpoints
export const authAPI = {
  getMe: () => apiRequest('/auth/me', { method: 'GET' }),
  login: (credentials) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
    }),
  register: (userData) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: userData,
    }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
};

// 2. Book Listings Endpoints
export const booksAPI = {
  getAll: (params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.category && params.category !== 'All') query.append('category', params.category);
    if (params.condition && params.condition !== 'All') query.append('condition', params.condition);
    if (params.minPrice) query.append('minPrice', params.minPrice);
    if (params.maxPrice) query.append('maxPrice', params.maxPrice);
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiRequest(`/books${qs}`, { method: 'GET' });
  },
  getById: (id) => apiRequest(`/books/${id}`, { method: 'GET' }),
  getMyListings: (params = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.append('status', params.status);
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiRequest(`/books/my-listings${qs}`, { method: 'GET' });
  },
  create: (bookData) =>
    apiRequest('/books', {
      method: 'POST',
      body: bookData,
    }),
  update: (id, bookData) =>
    apiRequest(`/books/${id}`, {
      method: 'PUT',
      body: bookData,
    }),
  delete: (id) =>
    apiRequest(`/books/${id}`, {
      method: 'DELETE',
    }),
};

// 3. Cart Endpoints
export const cartAPI = {
  get: () => apiRequest('/cart', { method: 'GET' }),
  addItem: (bookId, quantity = 1) =>
    apiRequest('/cart/items', {
      method: 'POST',
      body: { bookId, quantity },
    }),
  removeItem: (bookId) =>
    apiRequest(`/cart/items/${bookId}`, {
      method: 'DELETE',
    }),
};

// 4. Wishlist Endpoints
export const wishlistAPI = {
  get: () => apiRequest('/wishlist', { method: 'GET' }),
  add: (bookId) =>
    apiRequest(`/wishlist/${bookId}`, {
      method: 'POST',
    }),
  remove: (bookId) =>
    apiRequest(`/wishlist/${bookId}`, {
      method: 'DELETE',
    }),
};

// 5. Orders & Sales Endpoints
export const ordersAPI = {
  create: (data) =>
    apiRequest('/orders', {
      method: 'POST',
      body: data,
    }),
  getMyOrders: () => apiRequest('/orders/my-orders', { method: 'GET' }),
  getMySales: () => apiRequest('/orders/sales', { method: 'GET' }),
  getById: (id) => apiRequest(`/orders/${id}`, { method: 'GET' }),
};

// 6. Exchanges Endpoints
export const exchangesAPI = {
  create: (data) =>
    apiRequest('/exchanges', {
      method: 'POST',
      body: data,
    }),
  getAll: (params = {}) => {
    const query = new URLSearchParams();
    if (params.type) query.append('type', params.type);
    if (params.status) query.append('status', params.status);
    const qs = query.toString() ? `?${query.toString()}` : '';
    return apiRequest(`/exchanges${qs}`, { method: 'GET' });
  },
  updateStatus: (id, status) =>
    apiRequest(`/exchanges/${id}/status`, {
      method: 'PATCH',
      body: { status },
    }),
};
