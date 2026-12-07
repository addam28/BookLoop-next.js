'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  authAPI,
  booksAPI,
  cartAPI,
  wishlistAPI,
  ordersAPI,
  exchangesAPI,
  notificationsAPI,
  chatsAPI,
  TOKEN_STORAGE_KEY,
  AUTH_USER_STORAGE_KEY,
  clearStoredSession,
  setStoredSession,
} from '@/lib/api';
import { BOOK_FALLBACK_IMAGE, resolveBookGallery } from '@/lib/bookImages';

const BookContext = createContext(null);

const DEFAULT_BOOK_COVER = BOOK_FALLBACK_IMAGE;

const ORDER_STATUS_LABELS = {
  pending: 'Order Placed',
  confirmed: 'Seller Confirmed',
  ready_for_pickup: 'Ready for Pickup',
  completed: 'Completed',
  cancelled: 'Cancelled',
  rejected: 'Rejected',
};

export function normalizeBookRecord(b) {
  if (!b) return null;
  const resolved = resolveBookGallery(b);
  const primaryImage = resolved.primary || DEFAULT_BOOK_COVER;
  const uniqueGallery = resolved.gallery?.length ? resolved.gallery : [primaryImage];
  const priceNum = Number(b.price) || 0;
  const origNum = b.originalPrice ? Number(b.originalPrice) : null;
  const discountPct =
    origNum && origNum > priceNum && origNum > 0
      ? `${Math.round(((origNum - priceNum) / origNum) * 100)}% off`
      : b.discount || '';

  return {
    ...b,
    id: b._id || b.id,
    _id: b._id || b.id,
    isbn: b.isbn || b.ISBN || '',
    coverImage: primaryImage,
    image: primaryImage,
    images: uniqueGallery,
    originalPrice: origNum,
    discount: discountPct,
    averageRating: typeof b.averageRating === 'number' ? b.averageRating : Number(b.rating) || 0,
    rating: typeof b.averageRating === 'number' ? b.averageRating : Number(b.rating) || 0,
    reviewCount: typeof b.reviewCount === 'number' ? b.reviewCount : Number(b.reviewsCount) || 0,
    reviewsCount: typeof b.reviewCount === 'number' ? b.reviewCount : Number(b.reviewsCount) || 0,
    availableForExchange: Boolean(b.availableForExchange),
    exchangeWishlist: b.exchangeWishlist || '',
    meetupLocation: b.meetupLocation || b.seller?.university || 'Central University Library',
  };
}

export function normalizeOrderRecord(o) {
  if (!o) return null;
  const id = o._id || o.id;
  const rawStatus = (o.status || 'pending').toLowerCase();
  const bookObj = o.book && typeof o.book === 'object' ? normalizeBookRecord(o.book) : null;
  const amount = Number(o.amount ?? o.totalPrice ?? o.price ?? bookObj?.price) || 0;
  const createdDate = o.createdAt ? new Date(o.createdAt) : new Date();

  return {
    ...o,
    id,
    _id: id,
    status: rawStatus,
    statusLabel: o.statusLabel || ORDER_STATUS_LABELS[rawStatus] || rawStatus,
    bookName: bookObj?.title || o.bookName || o.title || 'Book Listing',
    title: bookObj?.title || o.title || o.bookName || 'Book Listing',
    author: bookObj?.author || o.author || 'Campus Author',
    coverImage:
      bookObj?.coverImage ||
      resolveBookGallery({
        title: o.bookName || o.title,
        category: bookObj?.category,
        image: o.coverImage,
        images: [],
      }).primary,
    bookId: bookObj?._id || o.book,
    price: amount,
    totalPrice: amount,
    originalPrice: bookObj?.originalPrice || o.originalPrice || null,
    sellerName: o.seller?.name || o.sellerName || 'Campus Seller',
    sellerCollege: o.seller?.university || o.sellerCollege || 'Campus',
    sellerDept: o.seller?.department || o.sellerDept || 'Academic',
    buyerName: o.buyer?.name || o.buyerName || 'Student Buyer',
    orderDate: o.orderDate || createdDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    meetupLocation:
      o.pickupDetails?.location ||
      o.meetupLocation ||
      bookObj?.meetupLocation ||
      'Central University Library',
    pickupDetails: o.pickupDetails || null,
    unreadMessageCount: Number(o.unreadMessageCount) || 0,
    lastMessage: o.lastMessage || null,
    isCancelEligible: ['pending', 'confirmed', 'ready_for_pickup'].includes(rawStatus),
    timeline: Array.isArray(o.timeline) ? o.timeline : [],
  };
}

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
  const [notifications, setNotifications] = useState([]);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  // Refs for strict per-user async race-condition protection
  const activeUserIdRef = useRef(null);
  const fetchGenerationRef = useRef(0);
  const cartUpdateSeqRef = useRef({});
  const loginInFlightRef = useRef(false);

  const clearUserScopedState = useCallback(() => {
    setUserListings([]);
    setCartItems([]);
    setWishlist([]);
    setOrders([]);
    setSales([]);
    setExchangeRequests([]);
    setNotifications([]);
    setUnreadNotificationCount(0);
    setUnreadChatCount(0);
    setQuickViewBook(null);
  }, []);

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
  const normalizeBook = (b) => normalizeBookRecord(b);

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

  // 2. Fetch authenticated user data (Cart, Wishlist, Listings, Orders, Exchanges, Notifications)
  const fetchUserData = useCallback(
    async (explicitUserId) => {
      const targetUserId = String(explicitUserId || activeUserIdRef.current || '');
      if (!targetUserId) {
        clearUserScopedState();
        return;
      }

      const reqGeneration = ++fetchGenerationRef.current;

      try {
        const [cartRes, wishRes, listingsRes, ordersRes, salesRes, exchangesRes, notifRes, chatUnreadRes] =
          await Promise.allSettled([
            cartAPI.get(),
            wishlistAPI.get(),
            booksAPI.getMyListings(),
            ordersAPI.getMyOrders(),
            ordersAPI.getMySales(),
            exchangesAPI.getAll(),
            notificationsAPI.getAll({ limit: 30 }),
            chatsAPI.getUnreadCount(),
          ]);

        // Abort applying results if user logged out, switched accounts, or a newer fetch started
        if (
          activeUserIdRef.current !== targetUserId ||
          fetchGenerationRef.current !== reqGeneration
        ) {
          return;
        }

        if (cartRes.status === 'fulfilled' && cartRes.value?.cart) {
          const items = (cartRes.value.cart.items || [])
            .filter((item) => item && item.book)
            .map((item) => ({
              ...normalizeBookRecord(item.book),
              quantity: item.quantity || 1,
            }));
          setCartItems(items);
        } else {
          setCartItems([]);
        }

        if (wishRes.status === 'fulfilled' && wishRes.value?.wishlist) {
          const booksInWish = (wishRes.value.wishlist.books || []).map(normalizeBookRecord).filter(Boolean);
          setWishlist(booksInWish);
        } else {
          setWishlist([]);
        }

        if (listingsRes.status === 'fulfilled' && listingsRes.value?.books) {
          const ownedOnly = listingsRes.value.books
            .map(normalizeBookRecord)
            .filter(
              (b) =>
                b &&
                (!b.seller || String(b.seller?._id || b.seller?.id || b.seller) === targetUserId)
            );
          setUserListings(ownedOnly);
        } else {
          setUserListings([]);
        }

        if (ordersRes.status === 'fulfilled') {
          const rawOrders = ordersRes.value?.data || ordersRes.value?.orders || [];
          setOrders(Array.isArray(rawOrders) ? rawOrders.map(normalizeOrderRecord).filter(Boolean) : []);
        } else {
          setOrders([]);
        }

        if (salesRes.status === 'fulfilled') {
          const rawSales = salesRes.value?.data || salesRes.value?.sales || [];
          setSales(Array.isArray(rawSales) ? rawSales.map(normalizeOrderRecord).filter(Boolean) : []);
        } else {
          setSales([]);
        }

        if (exchangesRes.status === 'fulfilled') {
          const rawEx = exchangesRes.value?.data || exchangesRes.value?.exchanges || [];
          setExchangeRequests(Array.isArray(rawEx) ? rawEx : []);
        } else {
          setExchangeRequests([]);
        }

        if (notifRes.status === 'fulfilled' && notifRes.value) {
          const list = notifRes.value.notifications || notifRes.value.data || [];
          setNotifications(Array.isArray(list) ? list : []);
          setUnreadNotificationCount(Number(notifRes.value.unreadCount) || 0);
        } else {
          setNotifications([]);
          setUnreadNotificationCount(0);
        }

        if (chatUnreadRes.status === 'fulfilled' && chatUnreadRes.value) {
          setUnreadChatCount(Number(chatUnreadRes.value.totalUnread) || 0);
        } else {
          setUnreadChatCount(0);
        }
      } catch (err) {
        console.error('Error fetching user data:', err);
      }
    },
    [clearUserScopedState]
  );

  // 3. Initialize Auth Session on App Mount (/api/auth/me) & sync across browser tabs
  useEffect(() => {
    let isMounted = true;
    const initAuth = async () => {
      setAuthLoading(true);
      try {
        const res = await authAPI.getMe();
        if (isMounted && res && res.user) {
          const uid = String(res.user._id || res.user.id || '');
          activeUserIdRef.current = uid || null;
          setStoredSession(null, uid);
          setCurrentUser({ ...res.user, isLoggedIn: true });
        } else if (isMounted) {
          activeUserIdRef.current = null;
          clearStoredSession();
          clearUserScopedState();
          setCurrentUser(null);
        }
      } catch (err) {
        if (isMounted) {
          activeUserIdRef.current = null;
          clearStoredSession();
          clearUserScopedState();
          setCurrentUser(null);
        }
      } finally {
        if (isMounted) setAuthLoading(false);
      }
    };

    initAuth();
    fetchBooks();

    const handleStorageSync = (e) => {
      if (e.key === TOKEN_STORAGE_KEY || e.key === AUTH_USER_STORAGE_KEY) {
        activeUserIdRef.current = null;
        fetchGenerationRef.current += 1;
        clearUserScopedState();
        initAuth();
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageSync);
    }

    return () => {
      isMounted = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorageSync);
      }
    };
  }, [fetchBooks, clearUserScopedState]);

  const currentUserId = currentUser?.isLoggedIn ? String(currentUser._id || currentUser.id || '') : '';

  // When authenticated user ID changes, wipe stale state first, then fetch fresh user data
  useEffect(() => {
    if (currentUserId) {
      activeUserIdRef.current = currentUserId;
      clearUserScopedState();
      fetchUserData(currentUserId);

      const timer = setInterval(() => {
        if (activeUserIdRef.current !== currentUserId) return;
        notificationsAPI
          .getAll({ limit: 30 })
          .then((res) => {
            if (activeUserIdRef.current !== currentUserId) return;
            if (res) {
              setNotifications(Array.isArray(res.notifications) ? res.notifications : []);
              setUnreadNotificationCount(Number(res.unreadCount) || 0);
            }
          })
          .catch(() => {});
        chatsAPI
          .getUnreadCount()
          .then((res) => {
            if (activeUserIdRef.current !== currentUserId) return;
            if (res) {
              setUnreadChatCount(Number(res.totalUnread) || 0);
            }
          })
          .catch(() => {});
      }, 30000);
      return () => clearInterval(timer);
    } else {
      activeUserIdRef.current = null;
      fetchGenerationRef.current += 1;
      clearUserScopedState();
    }
  }, [currentUserId, fetchUserData, clearUserScopedState]);

  // Auth Actions
  const login = async (credentials) => {
    if (loginInFlightRef.current) {
      return { success: false, message: 'Sign-in request already in progress.' };
    }

    const email = typeof credentials === 'object' ? credentials.email : arguments[0];
    const password = typeof credentials === 'object' ? credentials.password : arguments[1];

    loginInFlightRef.current = true;
    try {
      const res = await authAPI.login({ email, password });
      if (res && res.user) {
        const uid = String(res.user._id || res.user.id || '');
        fetchGenerationRef.current += 1;
        clearUserScopedState();
        activeUserIdRef.current = uid || null;
        setCurrentUser({ ...res.user, isLoggedIn: true });
        setIsAuthModalOpen(false);
        showToast(`Welcome back, ${res.user.name}!`, 'success');
        return { success: true, user: res.user };
      }
      const msg = res?.error?.message || res?.message || 'Login failed';
      showToast(msg, 'error');
      return { success: false, message: msg };
    } catch (err) {
      const msg = err?.message || 'Login failed. Please try again.';
      showToast(msg, 'error');
      return {
        success: false,
        message: msg,
        status: err?.status,
        code: err?.code,
      };
    } finally {
      loginInFlightRef.current = false;
    }
  };

  const register = async (userData) => {
    try {
      const res = await authAPI.register(userData);
      if (res && res.user) {
        const uid = String(res.user._id || res.user.id || '');
        fetchGenerationRef.current += 1;
        clearUserScopedState();
        activeUserIdRef.current = uid || null;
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
    activeUserIdRef.current = null;
    fetchGenerationRef.current += 1;
    clearUserScopedState();
    setCurrentUser(null);
    try {
      await authAPI.logout();
    } catch (err) {
      console.warn('Logout error on backend:', err);
    } finally {
      clearStoredSession();
      showToast('Logged out successfully', 'info');
    }
  };

  const updateProfile = async (profileData) => {
    setCurrentUser((prev) => (prev ? { ...prev, ...profileData } : null));
    showToast('Profile updated', 'success');
    return { success: true };
  };

  const mapCartItems = (cart) =>
    (cart?.items || [])
      .filter((item) => item && item.book)
      .map((item) => ({
        ...normalizeBookRecord(item.book),
        quantity: Number(item.quantity) || 1,
      }));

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
      const res = await cartAPI.addItem(bookId, Math.max(1, Number(quantity) || 1));
      if (res?.cart) {
        setCartItems(mapCartItems(res.cart));
      } else {
        await fetchUserData();
      }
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
    const item = cartItems.find((i) => String(i._id || i.id) === String(bookId));
    if (!item) return;

    const currentQty = Math.max(1, Number(item.quantity) || 1);
    const step = Number(delta) || 0;
    if (step === 0) return;

    const targetQty = currentQty + step;
    if (targetQty < 1) {
      // Minimum quantity is 1; do not decrement below 1 or accidentally increment
      if (currentQty !== 1) {
        setCartItems((prev) =>
          prev.map((i) => (String(i._id || i.id) === String(bookId) ? { ...i, quantity: 1 } : i))
        );
      }
      return;
    }

    const bookKey = String(bookId);
    const seq = (cartUpdateSeqRef.current[bookKey] || 0) + 1;
    cartUpdateSeqRef.current[bookKey] = seq;

    // Immediate UI update for subtotal, total, and header badge
    setCartItems((prev) =>
      prev.map((i) => (String(i._id || i.id) === bookKey ? { ...i, quantity: targetQty } : i))
    );

    try {
      const res = await cartAPI.updateItemQuantity(bookId, targetQty);
      if (cartUpdateSeqRef.current[bookKey] !== seq) return;
      if (res?.cart) {
        setCartItems(mapCartItems(res.cart));
      }
    } catch (err) {
      if (cartUpdateSeqRef.current[bookKey] !== seq) return;
      // Roll back on failure
      setCartItems((prev) =>
        prev.map((i) => (String(i._id || i.id) === bookKey ? { ...i, quantity: currentQty } : i))
      );
      showToast(err.message || 'Failed to update quantity', 'error');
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

  // Orders Actions (Real Backend API)
  const createOrder = async (bookId, meetupLocation) => {
    if (!currentUser?.isLoggedIn) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to place an order', 'info');
      return { success: false, message: 'Authentication required' };
    }

    try {
      const res = await ordersAPI.create({ bookId, meetupLocation });
      const created = res?.order || res?.data;
      if (created) {
        const normalized = normalizeOrderRecord(created);
        showToast('Order placed successfully!', 'success');
        await Promise.allSettled([fetchBooks(), fetchUserData()]);
        return { success: true, order: normalized };
      }
      return { success: false, message: res?.message || 'Failed to place order' };
    } catch (err) {
      showToast(err.message || 'Failed to place order', 'error');
      return { success: false, message: err.message };
    }
  };

  const addOrder = async (orderData = {}) => {
    const bookId = orderData.bookId || orderData.book?._id || orderData.book?.id;
    if (bookId) {
      const res = await createOrder(bookId, orderData.meetupLocation);
      return res?.order || null;
    }
    if (cartItems.length > 0) {
      let lastOrder = null;
      for (const item of cartItems) {
        const itemBookId = item._id || item.id;
        if (!itemBookId) continue;
        const res = await createOrder(itemBookId, orderData.meetupLocation);
        if (res?.order) lastOrder = res.order;
      }
      return lastOrder;
    }
    return null;
  };

  const updateOrderStatus = async (orderId, status, noteOrExtra = '') => {
    try {
      const res = await ordersAPI.updateStatus(orderId, status, noteOrExtra);
      const updatedRaw = res?.order || res?.data;
      if (updatedRaw) {
        const updated = normalizeOrderRecord(updatedRaw);
        setOrders((prev) =>
          prev.map((ord) => ((ord._id || ord.id) === orderId ? updated : ord))
        );
        setSales((prev) =>
          prev.map((sale) => ((sale._id || sale.id) === orderId ? updated : sale))
        );
        showToast(res?.message || `Order marked as ${updated.statusLabel}`, 'success');
        fetchUserData();
        fetchBooks();
        return { success: true, order: updated };
      }
      return { success: false, message: res?.message || 'Failed to update order status' };
    } catch (err) {
      showToast(err.message || 'Could not update order status', 'error');
      return { success: false, message: err.message };
    }
  };

  const updateOrderPickupDetails = async (orderId, pickupDetails) => {
    try {
      const res = await ordersAPI.updatePickupDetails(orderId, pickupDetails);
      const updatedRaw = res?.order || res?.data;
      if (updatedRaw) {
        const updated = normalizeOrderRecord(updatedRaw);
        setOrders((prev) =>
          prev.map((ord) => ((ord._id || ord.id) === orderId ? updated : ord))
        );
        setSales((prev) =>
          prev.map((sale) => ((sale._id || sale.id) === orderId ? updated : sale))
        );
        showToast(res?.message || 'Pickup details shared with buyer.', 'success');
        fetchUserData();
        return { success: true, order: updated };
      }
      return { success: false, message: res?.message || 'Failed to update pickup details' };
    } catch (err) {
      showToast(err.message || 'Could not update pickup details', 'error');
      return { success: false, message: err.message };
    }
  };

  const cancelOrder = async (orderId, reason = '') => {
    return updateOrderStatus(orderId, 'cancelled', reason);
  };

  // Exchanges Actions (Real Backend API)
  const createExchangeRequest = async (data) => {
    if (!currentUser?.isLoggedIn) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to send an exchange request', 'info');
      return { success: false, message: 'Authentication required' };
    }

    try {
      const res = await exchangesAPI.create({
        requestedBookId: data.requestedBookId || data.requestedBook?._id || data.requestedBook?.id || data.bookId || data.targetBookId,
        offeredBookId: data.offeredBookId || data.offeredBook?._id || data.offeredBook?.id || undefined,
        message: data.message || '',
      });
      const created = res?.exchange || res?.data;
      if (created) {
        showToast('Exchange request sent successfully!', 'success');
        await fetchUserData();
        return { success: true, exchange: created };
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
      const updated = res?.exchange || res?.data;
      if (updated) {
        showToast(res?.message || `Exchange request ${status}`, 'success');
        await Promise.allSettled([fetchUserData(), fetchBooks()]);
        return { success: true, exchange: updated };
      }
      return { success: false, message: res?.message || 'Failed to update status' };
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
      return { success: false, message: err.message };
    }
  };

  // Notifications Actions
  const fetchNotifications = useCallback(async () => {
    if (!currentUser?.isLoggedIn) return [];
    try {
      const res = await notificationsAPI.getAll({ limit: 30 });
      const list = res?.notifications || res?.data || [];
      setNotifications(Array.isArray(list) ? list : []);
      setUnreadNotificationCount(Number(res?.unreadCount) || 0);
      return list;
    } catch {
      return [];
    }
  }, [currentUser?.isLoggedIn]);

  const markNotificationRead = async (notificationId) => {
    try {
      const res = await notificationsAPI.markRead(notificationId);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notificationId ? { ...n, isRead: true } : n))
      );
      if (typeof res?.unreadCount === 'number') {
        setUnreadNotificationCount(res.unreadCount);
      } else {
        setUnreadNotificationCount((c) => Math.max(0, c - 1));
      }
      return true;
    } catch {
      return false;
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await notificationsAPI.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadNotificationCount(0);
      return true;
    } catch {
      return false;
    }
  };

  const refreshChatUnread = useCallback(async () => {
    if (!currentUser?.isLoggedIn) {
      setUnreadChatCount(0);
      return 0;
    }
    try {
      const res = await chatsAPI.getUnreadCount();
      const count = Number(res?.totalUnread) || 0;
      setUnreadChatCount(count);
      return count;
    } catch {
      return 0;
    }
  }, [currentUser?.isLoggedIn]);

  // Helper getters
  const getUserBookListings = (userId) => {
    const targetId = userId || currentUser?._id || currentUser?.id;
    if (!targetId) return [];
    return books.filter((b) => {
      const sellerId = b.seller?._id || b.seller?.id || b.seller;
      return sellerId === targetId;
    });
  };

  // Calculated Seller Stats (Revenue summed strictly from completed orders)
  const sellerStats = {
    totalListings: userListings.length,
    activeListings: userListings.filter((b) => b.status === 'active').length,
    soldListings: sales.filter((s) => s.status === 'completed').length,
    totalSalesCount: sales.filter((s) => s.status === 'completed').length,
    totalEarnings: sales
      .filter((s) => s.status === 'completed')
      .reduce((sum, s) => sum + (Number(s.amount ?? s.price) || 0), 0),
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
    updateOrderPickupDetails,

    // Exchanges
    exchangeRequests,
    exchanges: exchangeRequests,
    createExchangeRequest,
    createExchange: createExchangeRequest,
    updateExchangeRequestStatus,
    updateExchangeStatus: updateExchangeRequestStatus,

    // Notifications & Real Chat Unread
    notifications,
    unreadNotificationCount,
    unreadChatCount,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    refreshChatUnread,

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
