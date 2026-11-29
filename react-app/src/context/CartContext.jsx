// src/context/CartContext.jsx
import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { useToast } from './ToastContext';

const CART_STORAGE_KEY = 'bookloop_cart_items';

// Cart Action Types
const CART_ACTIONS = {
  ADD_TO_CART: 'ADD_TO_CART',
  INCREASE_QUANTITY: 'INCREASE_QUANTITY',
  DECREASE_QUANTITY: 'DECREASE_QUANTITY',
  REMOVE_FROM_CART: 'REMOVE_FROM_CART',
  CLEAR_CART: 'CLEAR_CART',
  RESTORE_CART: 'RESTORE_CART'
};

// Initial state loaded from localStorage if available
function getInitialCartState() {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return { items: parsed };
      }
    }
  } catch (err) {
    console.error('Error loading cart from localStorage:', err);
  }
  return { items: [] };
}

// Reducer function
function cartReducer(state, action) {
  switch (action.type) {
    case CART_ACTIONS.ADD_TO_CART: {
      const book = action.payload;
      const existingIndex = state.items.findIndex((item) => item.id === book.id);

      if (existingIndex > -1) {
        // Prevent duplicate entry: increment quantity
        const updatedItems = state.items.map((item, index) => {
          if (index === existingIndex) {
            return {
              ...item,
              quantity: (item.quantity || 1) + (action.payload.quantity || 1)
            };
          }
          return item;
        });
        return { ...state, items: updatedItems };
      } else {
        // New item with default quantity 1
        const newItem = {
          ...book,
          quantity: action.payload.quantity || 1
        };
        return { ...state, items: [...state.items, newItem] };
      }
    }

    case CART_ACTIONS.INCREASE_QUANTITY: {
      const bookId = action.payload;
      const updatedItems = state.items.map((item) => {
        if (item.id === bookId) {
          return { ...item, quantity: (item.quantity || 1) + 1 };
        }
        return item;
      });
      return { ...state, items: updatedItems };
    }

    case CART_ACTIONS.DECREASE_QUANTITY: {
      const bookId = action.payload;
      const updatedItems = state.items
        .map((item) => {
          if (item.id === bookId) {
            const newQty = (item.quantity || 1) - 1;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean); // remove item if quantity drops to 0

      return { ...state, items: updatedItems };
    }

    case CART_ACTIONS.REMOVE_FROM_CART: {
      const bookId = action.payload;
      return {
        ...state,
        items: state.items.filter((item) => item.id !== bookId)
      };
    }

    case CART_ACTIONS.CLEAR_CART: {
      return { ...state, items: [] };
    }

    case CART_ACTIONS.RESTORE_CART: {
      return { ...state, items: action.payload };
    }

    default:
      return state;
  }
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, null, getInitialCartState);
  const { showToast } = useToast();

  // Persist cart to localStorage whenever items change
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
    } catch (err) {
      console.error('Failed to save cart to localStorage:', err);
    }
  }, [state.items]);

  // Actions
  const addToCart = (book, silent = false) => {
    dispatch({ type: CART_ACTIONS.ADD_TO_CART, payload: book });
    if (!silent) {
      showToast(`Added "${book.title.slice(0, 24)}..." to cart!`, 'success');
    }
  };

  const increaseQuantity = (bookId) => {
    dispatch({ type: CART_ACTIONS.INCREASE_QUANTITY, payload: bookId });
  };

  const decreaseQuantity = (bookId) => {
    dispatch({ type: CART_ACTIONS.DECREASE_QUANTITY, payload: bookId });
  };

  const removeFromCart = (bookId, bookTitle) => {
    dispatch({ type: CART_ACTIONS.REMOVE_FROM_CART, payload: bookId });
    showToast(
      bookTitle
        ? `Removed "${bookTitle.slice(0, 20)}..." from cart.`
        : 'Item removed from cart.',
      'info'
    );
  };

  const clearCart = () => {
    dispatch({ type: CART_ACTIONS.CLEAR_CART });
    showToast('Your shopping cart has been cleared.', 'info');
  };

  // Dynamic calculations
  const totalItemCount = state.items.reduce(
    (total, item) => total + (item.quantity || 1),
    0
  );

  const subtotal = state.items.reduce(
    (total, item) => total + (item.price || 0) * (item.quantity || 1),
    0
  );

  const totalSavings = state.items.reduce((total, item) => {
    const orig = item.originalPrice || item.price;
    const diff = Math.max(0, orig - item.price);
    return total + diff * (item.quantity || 1);
  }, 0);

  const isBookInCart = (bookId) => {
    return state.items.some((item) => item.id === bookId);
  };

  const getItemQuantity = (bookId) => {
    const found = state.items.find((item) => item.id === bookId);
    return found ? found.quantity : 0;
  };

  return (
    <CartContext.Provider
      value={{
        cartItems: state.items,
        totalItemCount,
        subtotal,
        totalSavings,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        isBookInCart,
        getItemQuantity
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
