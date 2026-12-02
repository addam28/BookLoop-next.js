'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  authAPI,
  booksAPI,
  cartAPI,
  wishlistAPI,
  ordersAPI,
  exchangesAPI,
} from '@/lib/api';

const BookContext = createContext(null);

export function BookProvider({ children }) {
  // Current user state (hydrated from /api/auth/me)
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Books catalogue state
  const [books, setBooks] = useState([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [booksPagination, setBooksPagination] = useState({ total: 0, page: 1, pages: 1 });

  // User-specific state loaded from backend
  const [userListings, setUserListings] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const [sales, setSales] = useState([]);
  const [exchangeRequests, setExchangeRequests] = useState([]);

  // UI state (modals, drawers, toasts)
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [quickViewBook, setQuickViewBook] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = 'info') => {
    setToastMessage({ message, type, id: Date.now() });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Helper to normalize book object (ensure id, _id, price, seller exist consistently)
  const normalizeBook = (b) => {
    if (!b) return null;
    return {
      ...b,
      id: b._id || b.id,
      _id: b._id || b.id,
      isbn: b.isbn || b.ISBN || "",
      coverImage: b.image || b.coverImage || "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600",
      originalPrice: b.originalPrice || Math.round(Number(b.price || 0) * 1.4),
      rating: b.rating || 4.5,
      reviewsCount: b.reviewsCount || 12,
    };
  };

  // 1. Fetch public books from backend
  const fetchBooks = useCallback(async (params = {}) => {
    setBooksLoading(true);
    try {
      const res = await booksAPI.getAll(params);
      if (res && res.books) {
        const normalized = res.books.map(normalizeBook);
        setBooks(normalized);
        setBooksPagination({
          total: res.total || normalized.length,
          page: res.page || 1,
          pages: res.pages || 1,
        });
        return normalized;
      }
    } catch (err) {
      console.error('Failed to fetch books from backend:', err);
    } finally {
      setBooksLoading(false);
    }
    return [];
  }, []);

  // 2. Fetch authenticated user data (Cart, Wishlist, Listings, Orders, Exchanges)
  const fetchUserData = useCallback(async () => {
    try {
      const [cartRes, wishRes, listingsRes, ordersRes, salesRes, exchangesRes] =
        await Promise.allSettled([
          cartAPI.get(),
          wishlistAPI.get(),
          booksAPI.getMyListings(),
          ordersAPI.getMyOrders(),
          ordersAPI.getMySales(),
          exchangesAPI.getAll(),
        ]);

      if (cartRes.status === 'fulfilled' && cartRes.value?.cart) {
        const items = (cartRes.value.cart.items || []).map((item) => ({
          ...normalizeBook(item.book),
          quantity: item.quantity || 1,
        }));
        setCartItems(items);
      }

      if (wishRes.status === 'fulfilled' && wishRes.value?.wishlist) {
        const booksInWish = (wishRes.value.wishlist.books || []).map(normalizeBook);
        setWishlist(booksInWish);
      }

      if (listingsRes.status === 'fulfilled' && listingsRes.value?.books) {
        setUserListings(listingsRes.value.books.map(normalizeBook));
      }

      if (ordersRes.status === 'fulfilled' && ordersRes.value?.orders) {
        setOrders(ordersRes.value.orders);
      }

      if (salesRes.status === 'fulfilled' && salesRes.value?.sales) {
        setSales(salesRes.value.sales);
      }

      if (exchangesRes.status === 'fulfilled' && exchangesRes.value?.exchanges) {
        setExchangeRequests(exchangesRes.value.exchanges);
      }
    } catch (err) {
      console.error('Error fetching user data:', err);
    }
  }, []);

  // 3. Initialize Auth Session on App Mount (/api/auth/me)
  useEffect(() => {
    let isMounted = true;
    const initAuth = async () => {
      setAuthLoading(true);
      try {
        const res = await authAPI.getMe();
        if (isMounted && res && res.user) {
          setCurrentUser({ ...res.user, isLoggedIn: true });
        } else if (isMounted) {
          setCurrentUser(null);
        }
      } catch (err) {
        if (isMounted) setCurrentUser(null);
      } finally {
        if (isMounted) setAuthLoading(false);
      }
    };

    initAuth();
    fetchBooks();

    return () => {
      isMounted = false;
    };
  }, [fetchBooks]);

  // When currentUser changes (logged in), fetch their data; when logged out, clear
  useEffect(() => {
    if (currentUser?.isLoggedIn) {
      fetchUserData();
    } else {
      setUserListings([]);
      setCartItems([]);
      setWishlist([]);
      setOrders([]);
      setSales([]);
      setExchangeRequests([]);
    }
  }, [currentUser, fetchUserData]);

  // Auth Actions
  const login = async (credentials) => {
    const email = typeof credentials === 'object' ? credentials.email : arguments[0];
    const password = typeof credentials === 'object' ? credentials.password : arguments[1];

    try {
      const res = await authAPI.login({ email, password });
      if (res && res.user) {
        setCurrentUser({ ...res.user, isLoggedIn: true });
        setIsAuthModalOpen(false);
        showToast(`Welcome back, ${res.user.name}!`, 'success');
        return { success: true, user: res.user };
      }
      return { success: false, message: res?.message || 'Login failed' };
    } catch (err) {
      showToast(err.message || 'Login failed', 'error');
      return { success: false, message: err.message };
    }
  };

  const register = async (userData) => {
    try {
      const res = await authAPI.register(userData);
      if (res && res.user) {
        setCurrentUser({ ...res.user, isLoggedIn: true });
        setIsAuthModalOpen(false);
        showToast(`Account created! Welcome to BookLoop, ${res.user.name}.`, 'success');
        return { success: true, user: res.user };
      }
      return { success: false, message: res?.message || 'Registration failed' };
    } catch (err) {
      showToast(err.message || 'Registration failed', 'error');
      return { success: false, message: err.message };
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (err) {
      console.warn('Logout error on backend:', err);
    } finally {
      setCurrentUser(null);
      showToast('Logged out successfully', 'info');
    }
  };

  const updateProfile = async (profileData) => {
    setCurrentUser((prev) => (prev ? { ...prev, ...profileData } : null));
    showToast('Profile updated', 'success');
    return { success: true };
  };

  // Cart Actions
  const addToCart = async (book, quantity = 1) => {
    if (!currentUser?.isLoggedIn) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to add items to your cart', 'info');
      return false;
    }

    const bookId = book?._id || book?.id;
    if (!bookId) return false;

    try {
      await cartAPI.addItem(bookId, quantity);
      await fetchUserData();
      showToast(`Added "${book.title}" to cart`, 'success');
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to add item to cart', 'error');
      return false;
    }
  };

  const removeFromCart = async (bookId) => {
    try {
      await cartAPI.removeItem(bookId);
      setCartItems((prev) => prev.filter((item) => (item._id || item.id) !== bookId));
      showToast('Removed from cart', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to remove item', 'error');
    }
  };

  const updateCartQuantity = async (bookId, delta) => {
    const item = cartItems.find((i) => (i._id || i.id) === bookId);
    if (!item) return;
    const newQty = (item.quantity || 1) + delta;
    if (newQty <= 0) {
      await removeFromCart(bookId);
    } else {
      await addToCart(item, delta);
    }
  };

  const clearCart = async () => {
    for (const item of cartItems) {
      await cartAPI.removeItem(item._id || item.id).catch(() => {});
    }
    setCartItems([]);
  };

  const cartTotal = cartItems.reduce(
    (total, item) => total + (Number(item.price) || 0) * (item.quantity || 1),
    0
  );

  const cartCount = cartItems.reduce((count, item) => count + (item.quantity || 1), 0);
  const cartItemCount = cartCount;

  // Wishlist Actions
  const toggleWishlist = async (book) => {
    if (!currentUser?.isLoggedIn) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to manage your wishlist', 'info');
      return false;
    }

    const bookId = typeof book === 'object' ? (book?._id || book?.id) : book;
    if (!bookId) return false;

    const isWishlisted = wishlist.some((b) => (b._id || b.id) === bookId);

    try {
      if (isWishlisted) {
        await wishlistAPI.remove(bookId);
        setWishlist((prev) => prev.filter((b) => (b._id || b.id) !== bookId));
        showToast('Removed from wishlist', 'info');
      } else {
        await wishlistAPI.add(bookId);
        const addedBook = typeof book === 'object' ? normalizeBook(book) : { id: bookId, _id: bookId };
        setWishlist((prev) => [...prev, addedBook]);
        showToast('Added to wishlist', 'success');
      }
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to update wishlist', 'error');
      return false;
    }
  };

  const isInWishlist = (bookId) => {
    return wishlist.some((b) => (b._id || b.id) === bookId);
  };

  const isWishlisted = (bookId) => {
    return wishlist.some((b) => (b._id || b.id) === bookId);
  };

  const removeFromWishlist = async (bookId) => {
    try {
      await wishlistAPI.remove(bookId);
      setWishlist((prev) => prev.filter((b) => (b._id || b.id) !== bookId));
      showToast('Removed from wishlist', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to remove from wishlist', 'error');
    }
  };

  const moveToCart = async (book) => {
    const bookId = book?._id || book?.id;
    await addToCart(book);
    if (bookId) {
      await removeFromWishlist(bookId);
    }
  };

  const wishlistCount = wishlist.length;

  // Book Listings Actions (Backend connected)
  const addBook = async (bookData) => {
    if (!currentUser?.isLoggedIn) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to list a book', 'info');
      return { success: false, message: 'Authentication required' };
    }

    try {
      const res = await booksAPI.create(bookData);
      if (res && res.book) {
        const newBook = normalizeBook(res.book);
        setBooks((prev) => [newBook, ...prev]);
        setUserListings((prev) => [newBook, ...prev]);
        showToast('Book listing created successfully!', 'success');
        return { success: true, book: newBook };
      }
      return { success: false, message: res?.message || 'Failed to create listing' };
    } catch (err) {
      showToast(err.message || 'Failed to create listing', 'error');
      return { success: false, message: err.message };
    }
  };

  const updateBook = async (bookId, updatedFields) => {
    try {
      const res = await booksAPI.update(bookId, updatedFields);
      if (res && res.book) {
        const updated = normalizeBook(res.book);
        setBooks((prev) => prev.map((b) => ((b._id || b.id) === bookId ? updated : b)));
        setUserListings((prev) =>
          prev.map((b) => ((b._id || b.id) === bookId ? updated : b))
        );
        showToast('Listing updated successfully!', 'success');
        return { success: true, book: updated };
      }
      return { success: false, message: res?.message || 'Update failed' };
    } catch (err) {
      showToast(err.message || 'Failed to update listing', 'error');
      return { success: false, message: err.message };
    }
  };

  const deleteBook = async (bookId) => {
    try {
      await booksAPI.delete(bookId);
      setBooks((prev) => prev.filter((b) => (b._id || b.id) !== bookId));
      setUserListings((prev) => prev.filter((b) => (b._id || b.id) !== bookId));
      showToast('Book listing deleted', 'info');
      return { success: true };
    } catch (err) {
      showToast(err.message || 'Failed to delete listing', 'error');
      return { success: false, message: err.message };
    }
  };

  const toggleBookSold = async (bookId) => {
    const existing = books.find((b) => (b._id || b.id) === bookId);
    if (!existing) return;
    const newStatus = existing.status === 'sold' ? 'active' : 'sold';
    return updateBook(bookId, { status: newStatus });
  };

  // Orders Actions
  const createOrder = async (bookId) => {
    if (!currentUser?.isLoggedIn) {
      setIsAuthModalOpen(true);
      return { success: false, message: 'Authentication required' };
    }

    try {
      const res = await ordersAPI.create({ bookId });
      if (res && res.order) {
        showToast('Order placed successfully!', 'success');
        fetchBooks();
        fetchUserData();
        return { success: true, order: res.order };
      }
      return { success: false, message: res?.message || 'Failed to place order' };
    } catch (err) {
      showToast(err.message || 'Failed to place order', 'error');
      return { success: false, message: err.message };
    }
  };

  const addOrder = async (orderData) => {
    const bookId = orderData.bookId || orderData.book?._id || orderData.book?.id;
    if (bookId) {
      return createOrder(bookId);
    }
    // If placing from cart items
    if (cartItems.length > 0) {
      let lastOrder = null;
      for (const item of cartItems) {
        const itemBookId = item._id || item.id;
        const res = await createOrder(itemBookId);
        if (res && res.order) lastOrder = res.order;
      }
      await clearCart();
      return lastOrder || { id: 'ORD-' + Date.now(), status: 'Pending' };
    }
    return { id: 'ORD-' + Date.now(), status: 'Pending' };
  };

  const cancelOrder = async (orderId, reason) => {
    showToast(`Order #${orderId?.slice(-6) || ''} cancelled.`, 'info');
    setOrders((prev) =>
      prev.map((ord) => ((ord._id || ord.id) === orderId ? { ...ord, status: 'Cancelled' } : ord))
    );
    return { success: true };
  };

  const updateOrderStatus = async (orderId, status) => {
    setOrders((prev) =>
      prev.map((ord) => ((ord._id || ord.id) === orderId ? { ...ord, status } : ord))
    );
    setSales((prev) =>
      prev.map((sale) => ((sale._id || sale.id) === orderId ? { ...sale, status } : sale))
    );
    showToast(`Order status updated to ${status}`, 'success');
  };

  // Exchanges Actions
  const createExchangeRequest = async (data) => {
    if (!currentUser?.isLoggedIn) {
      setIsAuthModalOpen(true);
      return { success: false, message: 'Authentication required' };
    }

    try {
      const res = await exchangesAPI.create({
        requestedBookId: data.requestedBookId || data.bookId || data.targetBookId,
        offeredBookId: data.offeredBookId || undefined,
        message: data.message || '',
      });
      if (res && res.exchange) {
        showToast('Exchange request sent successfully!', 'success');
        fetchUserData();
        return { success: true, exchange: res.exchange };
      }
      return { success: false, message: res?.message || 'Failed to request exchange' };
    } catch (err) {
      showToast(err.message || 'Failed to send exchange request', 'error');
      return { success: false, message: err.message };
    }
  };

  const updateExchangeRequestStatus = async (exchangeId, status) => {
    try {
      const res = await exchangesAPI.updateStatus(exchangeId, status);
      if (res && res.exchange) {
        showToast(`Exchange request ${status}`, 'info');
        fetchUserData();
        return { success: true, exchange: res.exchange };
      }
      return { success: false, message: res?.message || 'Failed to update status' };
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
      return { success: false, message: err.message };
    }
  };

  // Helper getters
  const getUserBookListings = (userId) => {
    const targetId = userId || currentUser?._id || currentUser?.id;
    if (!targetId) return [];
    return books.filter((b) => {
      const sellerId = b.seller?._id || b.seller?.id || b.seller;
      return sellerId === targetId;
    });
  };

  // Calculated Seller Stats
  const sellerStats = {
    totalListings: userListings.length,
    activeListings: userListings.filter((b) => b.status === 'active').length,
    soldListings: userListings.filter((b) => b.status === 'sold').length,
    totalSalesCount: sales.length,
    totalEarnings: sales
      .filter((s) => s.status !== 'cancelled')
      .reduce((sum, s) => sum + (Number(s.amount) || 0), 0),
  };

  const value = {
    // Auth
    currentUser,
    setCurrentUser,
    authLoading,
    login,
    register,
    logout,
    updateProfile,

    // Books
    books,
    booksLoading,
    booksPagination,
    fetchBooks,
    addBook,
    updateBook,
    deleteBook,
    toggleBookSold,
    getUserBookListings,
    userListings,
    sellerStats,

    // Cart (cart and cartItems aliases provided for compatibility)
    cart: cartItems,
    cartItems,
    cartItemCount,
    cartCount,
    cartTotal,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    updateQuantity: updateCartQuantity,
    clearCart,

    // Wishlist
    wishlist,
    wishlistCount,
    toggleWishlist,
    isInWishlist,
    isWishlisted,
    removeFromWishlist,
    moveToCart,

    // Orders & Sales
    orders,
    sales,
    createOrder,
    addOrder,
    cancelOrder,
    updateOrderStatus,

    // Exchanges
    exchangeRequests,
    exchanges: exchangeRequests,
    createExchangeRequest,
    createExchange: createExchangeRequest,
    updateExchangeRequestStatus,
    updateExchangeStatus: updateExchangeRequestStatus,

    // UI State
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    quickViewBook,
    setQuickViewBook,
    isCartOpen,
    setIsCartOpen,
    isWishlistOpen,
    setIsWishlistOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    authMode,
    setAuthMode,
    authModalTab: authMode,
    setAuthModalTab: setAuthMode,
    toastMessage,
    showToast,
    refreshUserData: fetchUserData,
  };

  return <BookContext.Provider value={value}>{children}</BookContext.Provider>;
}

export function useBookContext() {
  const context = useContext(BookContext);
  if (!context) {
    throw new Error('useBookContext must be used within a BookProvider');
  }
  return context;
}

export const useBook = useBookContext;
