// src/context/CartContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';
import { cartAPI } from '../api/apiClient';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { showToast } = useToast();
  const { currentUser, isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Normalize book item from backend cart
  const normalizeCartItem = (item) => {
    if (!item) return null;
    const book = item.book || item;
    return {
      ...book,
      id: book._id || book.id,
      _id: book._id || book.id,
      coverImage:
        book.image ||
        book.coverImage ||
        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
      quantity: item.quantity || 1,
      price: Number(book.price || 0),
      originalPrice:
        Number(book.originalPrice) || Math.round(Number(book.price || 0) * 1.4),
    };
  };

  const activeUserId = currentUser?._id || currentUser?.id || null;

  // Fetch cart from backend ONLY when authenticated
  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || !activeUserId) {
      setCartItems([]);
      return;
    }

    try {
      setLoading(true);
      const res = await cartAPI.get();
      const cartObj = res?.data || res?.cart;
      if (cartObj && Array.isArray(cartObj.items)) {
        const normalized = cartObj.items
          .map(normalizeCartItem)
          .filter(Boolean);
        setCartItems(normalized);
      } else {
        setCartItems([]);
      }
    } catch (err) {
      // 401 is normal when session is absent or expired
      if (err.status !== 401) {
        console.warn('Could not load cart:', err);
      }
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, activeUserId]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Check if book is in cart (supports both string IDs and object IDs)
  const isBookInCart = useCallback((bookId) => {
    if (!bookId) return false;
    const targetId = typeof bookId === 'object' ? (bookId._id || bookId.id) : bookId;
    return cartItems.some((item) => (item.id === targetId || item._id === targetId));
  }, [cartItems]);

  const isInCart = isBookInCart;

  // Add to cart via backend POST /api/cart/items
  const addToCart = async (book, silent = false) => {
    if (!isAuthenticated) {
      showToast('Please sign in to add items to your cart.', 'info');
      return false;
    }

    const bookId = book._id || book.id;
    if (!bookId) return false;

    try {
      await cartAPI.addItem(bookId, 1);
      await fetchCart();
      if (!silent) {
        showToast(`Added "${(book.title || 'Book').slice(0, 24)}..." to Cart!`, 'success');
      }
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to add item to cart', 'error');
      return false;
    }
  };

  // Increase quantity
  const increaseQuantity = async (bookId) => {
    if (!isAuthenticated) return;
    try {
      await cartAPI.addItem(bookId, 1);
      await fetchCart();
    } catch (err) {
      showToast(err.message || 'Failed to update quantity', 'error');
    }
  };

  // Decrease quantity
  const decreaseQuantity = async (bookId) => {
    if (!isAuthenticated) return;
    const existing = cartItems.find((item) => item.id === bookId || item._id === bookId);
    if (!existing) return;

    if (existing.quantity <= 1) {
      await removeFromCart(bookId);
    } else {
      await removeFromCart(bookId);
      if (existing.quantity > 1) {
        await cartAPI.addItem(bookId, existing.quantity - 1);
        await fetchCart();
      }
    }
  };

  // Remove from cart via backend DELETE /api/cart/items/:bookId
  const removeFromCart = async (bookId) => {
    if (!isAuthenticated) return;
    try {
      await cartAPI.removeItem(bookId);
      setCartItems((prev) => prev.filter((item) => item.id !== bookId && item._id !== bookId));
      showToast('Removed from cart.', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to remove item', 'error');
    }
  };

  // Clear cart
  const clearCart = async () => {
    if (!isAuthenticated) {
      setCartItems([]);
      return;
    }
    for (const item of cartItems) {
      const id = item.id || item._id;
      await cartAPI.removeItem(id).catch(() => {});
    }
    setCartItems([]);
  };

  // Computed values
  const totalItemCount = cartItems.reduce(
    (sum, item) => sum + (item.quantity || 1),
    0
  );

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (item.quantity || 1),
    0
  );

  const totalSavings = cartItems.reduce((sum, item) => {
    const orig = Number(item.originalPrice) || Number(item.price) * 1.4;
    const diff = orig - Number(item.price);
    return sum + (diff > 0 ? diff * (item.quantity || 1) : 0);
  }, 0);

  const getItemQuantity = (bookId) => {
    if (!bookId) return 0;
    const targetId = typeof bookId === 'object' ? (bookId._id || bookId.id) : bookId;
    const found = cartItems.find((i) => i.id === targetId || i._id === targetId);
    return found ? found.quantity || 1 : 0;
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        totalItemCount,
        subtotal,
        totalSavings,
        loading,
        fetchCart,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        getItemQuantity,
        isBookInCart,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
