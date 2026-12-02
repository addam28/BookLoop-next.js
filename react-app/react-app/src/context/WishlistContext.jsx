// src/context/WishlistContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';
import { useCart } from './CartContext';
import { wishlistAPI } from '../api/apiClient';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();
  const { currentUser, isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const activeUserId = currentUser?._id || currentUser?.id || null;

  const normalizeWishlistBook = (b) => {
    if (!b) return null;
    return {
      ...b,
      id: b._id || b.id,
      _id: b._id || b.id,
      coverImage:
        b.image ||
        b.coverImage ||
        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
      price: Number(b.price || 0),
      originalPrice:
        Number(b.originalPrice) || Math.round(Number(b.price || 0) * 1.4),
      rating: b.rating || 4.5,
      reviewsCount: b.reviewsCount || 10,
    };
  };

  // Fetch wishlist from backend ONLY when authenticated
  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated || !activeUserId) {
      setWishlistItems([]);
      return;
    }

    try {
      setLoading(true);
      const res = await wishlistAPI.get();
      const wishObj = res?.data || res?.wishlist;
      if (wishObj && Array.isArray(wishObj.books)) {
        const normalized = wishObj.books
          .map(normalizeWishlistBook)
          .filter(Boolean);
        setWishlistItems(normalized);
      } else {
        setWishlistItems([]);
      }
    } catch (err) {
      if (err.status !== 401) {
        console.warn('Could not load wishlist:', err);
      }
      setWishlistItems([]);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, activeUserId]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isInWishlist = useCallback((bookId) => {
    if (!bookId) return false;
    const targetId = typeof bookId === 'object' ? (bookId._id || bookId.id) : bookId;
    return wishlistItems.some((item) => item.id === targetId || item._id === targetId);
  }, [wishlistItems]);

  const isBookInWishlist = isInWishlist;

  const addToWishlist = async (book) => {
    if (!isAuthenticated) {
      showToast('Please sign in to save books to your wishlist.', 'info');
      return false;
    }

    const bookId = book._id || book.id;
    if (!bookId) return false;

    try {
      await wishlistAPI.add(bookId);
      await fetchWishlist();
      showToast(
        `Saved "${(book.title || 'Book').slice(0, 24)}..." to your wishlist!`,
        'success'
      );
      return true;
    } catch (err) {
      showToast(err.message || 'Failed to save to wishlist', 'error');
      return false;
    }
  };

  const removeFromWishlist = async (bookId, bookTitle) => {
    if (!isAuthenticated) return;
    try {
      await wishlistAPI.remove(bookId);
      setWishlistItems((prev) =>
        prev.filter((item) => item.id !== bookId && item._id !== bookId)
      );
      showToast(
        bookTitle
          ? `Removed "${bookTitle.slice(0, 20)}..." from wishlist.`
          : 'Removed from wishlist.',
        'info'
      );
    } catch (err) {
      showToast(err.message || 'Failed to remove from wishlist', 'error');
    }
  };

  const toggleWishlist = async (book) => {
    if (!isAuthenticated) {
      showToast('Please sign in to manage your wishlist.', 'info');
      return false;
    }
    const bookId = book._id || book.id;
    if (isInWishlist(bookId)) {
      await removeFromWishlist(bookId, book.title);
    } else {
      await addToWishlist(book);
    }
  };

  const moveToCart = async (book) => {
    if (!isAuthenticated) {
      showToast('Please sign in to move books to your cart.', 'info');
      return;
    }
    const bookId = book._id || book.id;
    await addToCart(book, true);
    await removeFromWishlist(bookId);
    showToast(`Moved "${(book.title || 'Book').slice(0, 24)}..." to Cart!`, 'success');
  };

  const clearWishlist = async () => {
    if (!isAuthenticated) {
      setWishlistItems([]);
      return;
    }
    for (const item of wishlistItems) {
      const id = item.id || item._id;
      await wishlistAPI.remove(id).catch(() => {});
    }
    setWishlistItems([]);
    showToast('Your wishlist has been cleared.', 'info');
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        loading,
        fetchWishlist,
        isInWishlist,
        isBookInWishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        moveToCart,
        clearWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
