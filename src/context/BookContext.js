"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { featuredBooksData } from "@/data/booksData";

const BookContext = createContext(null);

const defaultBooks = featuredBooksData.map((b, idx) => ({
  ...b,
  status: idx === 4 ? "Sold" : "Available",
  seller: {
    ...b.seller,
    name: idx === 0 || idx === 1 || idx === 4 ? "Aarav Sharma" : b.seller.name,
    college: idx === 0 || idx === 1 || idx === 4 ? "Delhi Technological University (DTU)" : b.seller.college,
  },
}));

export function BookProvider({ children }) {
  // Books list with localStorage persistence
  const [books, setBooks] = useState(defaultBooks);

  // Refs so callbacks always see the latest values without stale closure issues
  const booksRef = useRef(books);
  useEffect(() => { booksRef.current = books; }, [books]);

  // Toast state declared early so it's available to all helpers
  const [toastMessage, setToastMessage] = useState(null);
  const showToast = (message, type = "success") => {
    setToastMessage({ message, type, id: Date.now() });
    setTimeout(() => setToastMessage(null), 3200);
  };
  const toastRef = useRef(showToast);
  useEffect(() => { toastRef.current = showToast; }); // always latest

  // Current user (declared early for addBook)
  const [currentUser, setCurrentUser] = useState({
    name: "Aarav Sharma",
    email: "aarav.sharma@dtu.ac.in",
    college: "Delhi Technological University (DTU)",
    department: "Computer Science & Engineering",
    phone: "+91 98765 43210",
    upiId: "aarav.sharma@okhdfcbank",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120",
    isLoggedIn: true,
  });
  const currentUserRef = useRef(currentUser);
  useEffect(() => { currentUserRef.current = currentUser; }, [currentUser]);

  // Load books from localStorage on client mount
  useEffect(() => {
    try {
      const savedBooks = localStorage.getItem("bookloop_books");
      if (savedBooks) {
        const parsed = JSON.parse(savedBooks);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setBooks(parsed);
        }
      } else {
        localStorage.setItem("bookloop_books", JSON.stringify(defaultBooks));
      }
    } catch (err) {
      console.warn("Could not load books from localStorage:", err);
    }
  }, []);

  // Save books helper
  const saveBooks = (updatedBooks) => {
    setBooks(updatedBooks);
    try {
      localStorage.setItem("bookloop_books", JSON.stringify(updatedBooks));
    } catch (err) {
      console.warn("Could not save books to localStorage:", err);
    }
  };

  // Add new book — uses refs to avoid stale closures
  const addBook = (newBookData) => {
    const newId = `book-${Date.now()}`;
    const sellerName = currentUserRef.current?.name || "Aarav Sharma";
    const sellerCollege = currentUserRef.current?.college || "Delhi Technological University (DTU)";
    const newBook = {
      id: newId,
      title: newBookData.title,
      author: newBookData.author,
      isbn: newBookData.isbn || "N/A",
      category: newBookData.category || "Computer Science",
      description: newBookData.description || "Student-verified textbook in good study condition.",
      price: Number(newBookData.price) || 0,
      originalPrice: Number(newBookData.originalPrice) || Number(newBookData.price) * 1.5,
      discount:
        newBookData.originalPrice && newBookData.price
          ? `${Math.round(
              ((newBookData.originalPrice - newBookData.price) / newBookData.originalPrice) * 100
            )}% OFF`
          : "50% OFF",
      condition: newBookData.condition || "Like New",
      coverImage:
        newBookData.coverImage && newBookData.coverImage.startsWith("http")
          ? newBookData.coverImage
          : "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600",
      listingType: newBookData.listingType || "Sell",
      availableForExchange:
        newBookData.listingType === "Exchange" || newBookData.allowExchange === true,
      exchangeWishlist: newBookData.exchangeWishlist || "Open for relevant course books",
      edition: newBookData.edition || "Latest Edition",
      semester: "Semester Course",
      status: "Available",
      rating: 5.0,
      reviewCount: 1,
      seller: {
        name: sellerName,
        college: sellerCollege,
        department: "Computer Engineering, 3rd Year",
        rating: 4.9,
        dealsCompleted: 15,
        meetupLocation: newBookData.meetupLocation || "Central Library Lawn or Main Canteen",
      },
      createdAt: new Date().toISOString(),
    };

    const updated = [newBook, ...booksRef.current];
    saveBooks(updated);
    toastRef.current(`"${newBook.title.slice(0, 24)}..." published successfully!`, "success");
    return newBook;
  };

  // Edit existing book
  const updateBook = (bookId, updatedFields) => {
    const updated = booksRef.current.map((b) => {
      if (b.id === bookId) {
        return {
          ...b,
          ...updatedFields,
          price: updatedFields.price !== undefined ? Number(updatedFields.price) : b.price,
          originalPrice:
            updatedFields.originalPrice !== undefined
              ? Number(updatedFields.originalPrice)
              : b.originalPrice,
        };
      }
      return b;
    });
    saveBooks(updated);
    showToast("Book updated successfully!", "success");
  };

  // Delete book
  const deleteBook = (bookId) => {
    const bookToDelete = booksRef.current.find((b) => b.id === bookId);
    const updated = booksRef.current.filter((b) => b.id !== bookId);
    saveBooks(updated);
    showToast(`Deleted "${bookToDelete?.title?.slice(0, 20) || "book"}"`, "info");
  };

  // Toggle book sold status
  const toggleBookSold = (bookId) => {
    const updated = booksRef.current.map((b) => {
      if (b.id === bookId) {
        const newStatus = b.status === "Sold" ? "Available" : "Sold";
        showToast(`Book marked as ${newStatus}`, newStatus === "Sold" ? "success" : "info");
        return { ...b, status: newStatus };
      }
      return b;
    });
    saveBooks(updated);
  };

  // Wishlist and Cart
  const [wishlist, setWishlist] = useState(["book-1", "book-4"]);
  const [cart, setCart] = useState([
    {
      id: "book-2",
      title: "Clean Code: A Handbook of Agile Craftsmanship",
      author: "Robert C. Martin",
      price: 499,
      coverImage:
        "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=600",
      condition: "Like New",
      quantity: 1,
    },
  ]);
  const [quickViewBook, setQuickViewBook] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const toggleWishlist = (book) => {
    setWishlist((prev) => {
      const exists = prev.includes(book.id);
      if (exists) {
        showToast(`Removed "${book.title.slice(0, 24)}..." from Wishlist`, "info");
        return prev.filter((id) => id !== book.id);
      } else {
        showToast(`Added "${book.title.slice(0, 24)}..." to Wishlist!`, "success");
        return [...prev, book.id];
      }
    });
  };

  const isWishlisted = (bookId) => wishlist.includes(bookId);

  const addToCart = (book) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === book.id);
      if (existing) {
        showToast(`Increased quantity for "${book.title.slice(0, 22)}..."`, "info");
        return prev.map((item) =>
          item.id === book.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        showToast(`Added "${book.title.slice(0, 22)}..." to your Cart!`, "success");
        return [
          ...prev,
          {
            id: book.id,
            title: book.title,
            author: book.author,
            price: book.price,
            coverImage: book.coverImage,
            condition: book.condition,
            quantity: 1,
          },
        ];
      }
    });
  };

  const removeFromCart = (bookId) => {
    setCart((prev) => prev.filter((item) => item.id !== bookId));
    showToast("Item removed from Cart", "info");
  };

  const updateQuantity = (bookId, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === bookId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <BookContext.Provider
      value={{
        books,
        addBook,
        updateBook,
        deleteBook,
        toggleBookSold,
        wishlist,
        toggleWishlist,
        isWishlisted,
        wishlistCount: wishlist.length,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        cartTotal,
        cartItemCount,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        quickViewBook,
        setQuickViewBook,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authMode,
        setAuthMode,
        currentUser,
        setCurrentUser,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </BookContext.Provider>
  );
}

export function useBookContext() {
  const context = useContext(BookContext);
  if (!context) {
    throw new Error("useBookContext must be used within a BookProvider");
  }
  return context;
}
