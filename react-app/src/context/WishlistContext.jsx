// src/context/WishlistContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useToast } from './ToastContext';
import { useCart } from './CartContext';

const WISHLIST_STORAGE_KEY = 'bookloop_wishlist_items';

function getInitialWishlistState() {
  try {
    const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error loading wishlist from localStorage:', err);
  }
  return [];
}

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [wishlistItems, setWishlistItems] = useState(getInitialWishlistState);
  const { showToast } = useToast();
  const { addToCart } = useCart();

  // Persist to localStorage on change
  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistItems));
    } catch (err) {
      console.error('Failed to save wishlist to localStorage:', err);
    }
  }, [wishlistItems]);

  const isInWishlist = (bookId) => {
    return wishlistItems.some((item) => item.id === bookId);
  };

  const addToWishlist = (book) => {
    if (!isInWishlist(book.id)) {
      setWishlistItems((prev) => [...prev, book]);
      showToast(`Saved "${book.title.slice(0, 24)}..." to your wishlist!`, 'success');
    }
  };

  const removeFromWishlist = (bookId, bookTitle) => {
    setWishlistItems((prev) => prev.filter((item) => item.id !== bookId));
    showToast(
      bookTitle
        ? `Removed "${bookTitle.slice(0, 20)}..." from wishlist.`
        : 'Removed from wishlist.',
      'info'
    );
  };

  const toggleWishlist = (book) => {
    if (isInWishlist(book.id)) {
      removeFromWishlist(book.id, book.title);
    } else {
      addToWishlist(book);
    }
  };

  const moveToCart = (book) => {
    // Add to cart with silent toast then show specific move toast
    addToCart(book, true);
    setWishlistItems((prev) => prev.filter((item) => item.id !== book.id));
    showToast(`Moved "${book.title.slice(0, 24)}..." to Cart!`, 'success');
  };

  const clearWishlist = () => {
    setWishlistItems([]);
    showToast('Your wishlist has been cleared.', 'info');
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        isInWishlist,
        addToWishlist,
        removeFromWishlist,
        toggleWishlist,
        moveToCart,
        clearWishlist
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
