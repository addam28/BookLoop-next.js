"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";
import { featuredBooksData } from "@/data/booksData";
import { initialOrdersData, buildTrackingHistory } from "@/data/ordersData";
import { defaultDemoUsers } from "@/data/usersData";
import { initialExchangeRequests } from "@/data/exchangeData";
import { initialConversations } from "@/data/messagesData";
import {
  BOOKLOOP_STORAGE_KEYS,
  safeGetStorage,
  safeSetStorage,
  deduplicateById,
} from "@/lib/storage";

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
  const [currentUser, setCurrentUser] = useState(defaultDemoUsers[0]);
  const currentUserRef = useRef(currentUser);
  useEffect(() => { currentUserRef.current = currentUser; }, [currentUser]);

  // Registered Users State with localStorage persistence
  const [users, setUsers] = useState(defaultDemoUsers);
  const usersRef = useRef(users);
  useEffect(() => { usersRef.current = users; }, [users]);

  // Load auth state and users from localStorage on client mount
  useEffect(() => {
    try {
      const savedUsers = localStorage.getItem("bookloop_users");
      if (savedUsers) {
        const parsed = JSON.parse(savedUsers);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setUsers(parsed);
        }
      } else {
        localStorage.setItem("bookloop_users", JSON.stringify(defaultDemoUsers));
      }

      // Check current session
      const savedSession = localStorage.getItem("bookloop_current_user");
      if (savedSession) {
        const parsedSession = JSON.parse(savedSession);
        if (parsedSession && parsedSession.isLoggedIn) {
          setCurrentUser(parsedSession);
        } else if (parsedSession === null) {
          setCurrentUser(null);
        }
      } else {
        localStorage.setItem("bookloop_current_user", JSON.stringify(defaultDemoUsers[0]));
      }
    } catch (err) {
      console.warn("Auth initialization error:", err);
    }
  }, []);

  const saveUsers = (updated) => {
    setUsers(updated);
    try {
      localStorage.setItem("bookloop_users", JSON.stringify(updated));
    } catch (err) {
      console.warn("Could not save users to localStorage:", err);
    }
  };

  // 1. Login Function
  const login = ({ email, password }) => {
    const trimmedEmail = email?.trim()?.toLowerCase();
    const trimmedPass = password?.trim();

    if (!trimmedEmail) {
      return { success: false, error: "Please enter your college email ID." };
    }
    if (!trimmedPass) {
      return { success: false, error: "Please enter your account password." };
    }

    const foundUser = usersRef.current.find(
      (u) => u.email.toLowerCase() === trimmedEmail
    );

    if (!foundUser) {
      return {
        success: false,
        error: "No account found with this email. Please register first.",
      };
    }

    if (foundUser.password !== trimmedPass) {
      return {
        success: false,
        error: "Incorrect password. Please verify and try again.",
      };
    }

    const loggedInUser = {
      ...foundUser,
      isLoggedIn: true,
    };

    setCurrentUser(loggedInUser);
    try {
      localStorage.setItem("bookloop_current_user", JSON.stringify(loggedInUser));
    } catch (err) {}

    showToast(`Welcome back, ${loggedInUser.name.split(" ")[0]}!`, "success");
    return { success: true, user: loggedInUser };
  };

  // 2. Register Function
  const register = ({ name, email, password, confirmPassword, college, department }) => {
    const trimmedName = name?.trim();
    const trimmedEmail = email?.trim()?.toLowerCase();
    const trimmedPass = password?.trim();
    const trimmedConfirm = confirmPassword?.trim();

    if (!trimmedName) {
      return { success: false, error: "Please enter your full name." };
    }
    if (!trimmedEmail) {
      return { success: false, error: "Please enter your college email ID." };
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return { success: false, error: "Please enter a valid email address." };
    }
    if (!trimmedPass) {
      return { success: false, error: "Please choose a password." };
    }
    if (trimmedPass.length < 6) {
      return {
        success: false,
        error: "Password must be at least 6 characters long.",
      };
    }
    if (trimmedPass !== trimmedConfirm) {
      return {
        success: false,
        error: "Passwords do not match. Please re-enter carefully.",
      };
    }

    const existingUser = usersRef.current.find(
      (u) => u.email.toLowerCase() === trimmedEmail
    );
    if (existingUser) {
      return {
        success: false,
        error: "An account with this email already exists. Please log in.",
      };
    }

    const newUser = {
      id: `usr-${Date.now()}`,
      name: trimmedName,
      email: trimmedEmail,
      password: trimmedPass,
      college: college?.trim() || "Delhi Technological University (DTU)",
      department: department?.trim() || "Engineering & Technology",
      phone: "+91 98765 00000",
      upiId: `${trimmedName.toLowerCase().replace(/\s+/g, ".")}@okhdfcbank`,
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120",
      role: "Student Seller & Buyer",
      bio: "Student exploring textbooks on BookLoop.",
      joined: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
      isLoggedIn: true,
    };

    const updatedUsers = [...usersRef.current, newUser];
    saveUsers(updatedUsers);

    setCurrentUser(newUser);
    try {
      localStorage.setItem("bookloop_current_user", JSON.stringify(newUser));
    } catch (err) {}

    showToast(`Account created! Welcome to BookLoop, ${trimmedName}!`, "success");
    return { success: true, user: newUser };
  };

  // 3. Logout Function
  const logout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem("bookloop_current_user");
    } catch (err) {}
    showToast("You have been logged out successfully.", "info");
  };

  // 4. Update Profile Function
  const updateProfile = (updatedFields) => {
    if (!currentUserRef.current) return;
    const updated = {
      ...currentUserRef.current,
      ...updatedFields,
    };
    setCurrentUser(updated);

    // Also update in users list
    const updatedUsers = usersRef.current.map((u) =>
      u.email.toLowerCase() === updated.email.toLowerCase() ? updated : u
    );
    saveUsers(updatedUsers);

    try {
      localStorage.setItem("bookloop_current_user", JSON.stringify(updated));
    } catch (err) {}

    showToast("Profile details updated successfully!", "success");
  };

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

  // Wishlist and Cart State with localStorage persistence
  const defaultInitialCart = [
    {
      id: "book-2",
      title: "Clean Code: A Handbook of Agile Craftsmanship",
      author: "Robert C. Martin",
      price: 499,
      originalPrice: 999,
      seller: {
        name: "Priya Nair",
        college: "Delhi Technological University (DTU)",
      },
      sellerName: "Priya Nair",
      coverImage:
        "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=600",
      condition: "Like New",
      quantity: 1,
    },
  ];

  const defaultInitialWishlist = ["book-1", "book-4"];

  const [wishlist, setWishlist] = useState(defaultInitialWishlist);
  const [cart, setCart] = useState(defaultInitialCart);

  // Load cart and wishlist from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("bookloop_cart");
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          setCart(parsed);
        }
      } else {
        localStorage.setItem("bookloop_cart", JSON.stringify(defaultInitialCart));
      }

      const savedWishlist = localStorage.getItem("bookloop_wishlist");
      if (savedWishlist) {
        const parsedWish = JSON.parse(savedWishlist);
        if (Array.isArray(parsedWish)) {
          setWishlist(parsedWish);
        }
      } else {
        localStorage.setItem("bookloop_wishlist", JSON.stringify(defaultInitialWishlist));
      }
    } catch (err) {
      console.warn("Could not load cart or wishlist from localStorage:", err);
    }
  }, []);

  const [quickViewBook, setQuickViewBook] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const toggleWishlist = (book) => {
    setWishlist((prev) => {
      const bookId = typeof book === "object" ? book.id : book;
      const exists = prev.some((item) => (typeof item === "object" ? item.id === bookId : item === bookId));
      let updated;
      if (exists) {
        showToast(`Removed "${(book.title || "Book").slice(0, 24)}..." from Wishlist`, "info");
        updated = prev.filter((item) => (typeof item === "object" ? item.id !== bookId : item !== bookId));
      } else {
        showToast(`Added "${(book.title || "Book").slice(0, 24)}..." to Wishlist!`, "success");
        updated = [...prev, bookId];
      }
      try {
        localStorage.setItem("bookloop_wishlist", JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });
  };

  const removeFromWishlist = (bookId) => {
    setWishlist((prev) => {
      const updated = prev.filter((item) => (typeof item === "object" ? item.id !== bookId : item !== bookId));
      try {
        localStorage.setItem("bookloop_wishlist", JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });
    showToast("Removed from Wishlist", "info");
  };

  const isWishlisted = (bookId) => {
    return wishlist.some((item) => (typeof item === "object" ? item.id === bookId : item === bookId));
  };

  const addToCart = (book) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === book.id);
      let updated;
      if (existing) {
        showToast(`Increased quantity for "${book.title.slice(0, 22)}..."`, "info");
        updated = prev.map((item) =>
          item.id === book.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        showToast(`Added "${book.title.slice(0, 22)}..." to your Cart!`, "success");
        updated = [
          ...prev,
          {
            id: book.id,
            title: book.title,
            author: book.author,
            price: Number(book.price) || 0,
            originalPrice: Number(book.originalPrice) || Number(book.price) * 1.5,
            seller: book.seller || { name: "Campus Student Seller", college: "DTU" },
            sellerName: book.seller?.name || book.sellerName || "Campus Student Seller",
            coverImage: book.coverImage,
            condition: book.condition || "Like New",
            quantity: 1,
          },
        ];
      }
      try {
        localStorage.setItem("bookloop_cart", JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });
  };

  const removeFromCart = (bookId) => {
    setCart((prev) => {
      const updated = prev.filter((item) => item.id !== bookId);
      try {
        localStorage.setItem("bookloop_cart", JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });
    showToast("Item removed from Cart", "info");
  };

  const updateQuantity = (bookId, delta) => {
    setCart((prev) => {
      const updated = prev
        .map((item) => {
          if (item.id === bookId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean);
      try {
        localStorage.setItem("bookloop_cart", JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });
  };

  const clearCart = () => {
    setCart([]);
    try {
      localStorage.setItem("bookloop_cart", JSON.stringify([]));
    } catch (err) {}
  };

  const moveToCart = (book) => {
    addToCart(book);
    removeFromWishlist(book.id);
    showToast(`Moved "${book.title.slice(0, 22)}..." to your Cart!`, "success");
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Orders State with localStorage persistence
  const [orders, setOrders] = useState(initialOrdersData);
  const ordersRef = useRef(orders);
  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  // Load orders from localStorage
  useEffect(() => {
    try {
      const savedOrders = localStorage.getItem("bookloop_orders");
      if (savedOrders) {
        const parsed = JSON.parse(savedOrders);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setOrders(parsed);
        }
      } else {
        localStorage.setItem("bookloop_orders", JSON.stringify(initialOrdersData));
      }
    } catch (err) {
      console.warn("Could not load orders from localStorage:", err);
    }
  }, []);

  const saveOrders = (updated) => {
    setOrders(updated);
    try {
      localStorage.setItem("bookloop_orders", JSON.stringify(updated));
    } catch (err) {
      console.warn("Could not save orders to localStorage:", err);
    }
  };

  const updateOrderStatus = (orderId, newStatus) => {
    const updated = ordersRef.current.map((ord) => {
      if (ord.id === orderId) {
        return {
          ...ord,
          status: newStatus,
          isCancelEligible: newStatus !== "Delivered" && newStatus !== "Cancelled",
          trackingHistory: buildTrackingHistory(newStatus, ord.orderDate),
        };
      }
      return ord;
    });
    saveOrders(updated);
    showToast(`Order ${orderId} updated to "${newStatus}"!`, "success");
  };

  const cancelOrder = (orderId, reason = "Cancelled by user") => {
    const updated = ordersRef.current.map((ord) => {
      if (ord.id === orderId) {
        return {
          ...ord,
          status: "Cancelled",
          cancelReason: reason,
          isCancelEligible: false,
          trackingHistory: buildTrackingHistory("Cancelled", ord.orderDate),
        };
      }
      return ord;
    });
    saveOrders(updated);
    showToast(`Order ${orderId} has been cancelled successfully.`, "info");
  };

  const addOrder = (orderPayload) => {
    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder = {
      id: orderId,
      bookId: orderPayload.bookId || `book-${Date.now()}`,
      title: orderPayload.title || "Academic Textbook",
      bookName: orderPayload.title || "Academic Textbook",
      author: orderPayload.author || "Faculty Author",
      coverImage:
        orderPayload.coverImage ||
        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600",
      sellerName: orderPayload.sellerName || "Campus Student Seller",
      sellerCollege: orderPayload.sellerCollege || "Delhi Technological University (DTU)",
      sellerDept: orderPayload.sellerDept || "Computer Science",
      sellerPhone: orderPayload.sellerPhone || "+91 98765 43210",
      orderDate: new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      totalPrice: Number(orderPayload.price) || 450,
      price: Number(orderPayload.price) || 450,
      originalPrice: Number(orderPayload.originalPrice) || Number(orderPayload.price) * 1.6,
      discount: "45% OFF",
      deliveryFee: 0,
      paymentMethod: orderPayload.paymentMethod || "UPI / Direct Handover",
      transactionId: `TXN-${Date.now()}`,
      meetupLocation: orderPayload.meetupLocation || "Central Library Fountain",
      status: "Order Placed",
      isCancelEligible: true,
      buyer: {
        name: currentUserRef.current?.name || "Aarav Sharma",
        email: currentUserRef.current?.email || "aarav.sharma@dtu.ac.in",
        phone: currentUserRef.current?.phone || "+91 98765 12340",
        hostel: "Campus Hostel Desk",
      },
      trackingHistory: buildTrackingHistory("Order Placed", "Today"),
    };

    const updated = [newOrder, ...ordersRef.current];
    saveOrders(updated);
    showToast(`Order ${orderId} created successfully!`, "success");
    return newOrder;
  };

  const getOrderById = (orderId) => {
    return ordersRef.current.find((o) => o.id === orderId) || null;
  };

  // Exchange Requests State with localStorage persistence
  const [exchangeRequests, setExchangeRequests] = useState(initialExchangeRequests);
  const exchangeRequestsRef = useRef(exchangeRequests);
  useEffect(() => {
    exchangeRequestsRef.current = exchangeRequests;
  }, [exchangeRequests]);

  // Load exchange requests from localStorage
  useEffect(() => {
    try {
      const savedEx = localStorage.getItem("bookloop_exchange_requests");
      if (savedEx) {
        const parsed = JSON.parse(savedEx);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setExchangeRequests(parsed);
        }
      } else {
        localStorage.setItem("bookloop_exchange_requests", JSON.stringify(initialExchangeRequests));
      }
    } catch (err) {
      console.warn("Could not load exchange requests from localStorage:", err);
    }
  }, []);

  const saveExchangeRequests = (updated) => {
    setExchangeRequests(updated);
    try {
      localStorage.setItem("bookloop_exchange_requests", JSON.stringify(updated));
    } catch (err) {
      console.warn("Could not save exchange requests to localStorage:", err);
    }
  };

  const createExchangeRequest = ({ requestedBook, offeredBook, message }) => {
    const newId = `EX-${Math.floor(100 + Math.random() * 900)}`;
    const newReq = {
      id: newId,
      requestedBook: {
        id: requestedBook.id,
        title: requestedBook.title,
        coverImage: requestedBook.coverImage,
        ownerName: requestedBook.seller?.name || requestedBook.ownerName || "Student Owner",
        condition: requestedBook.condition || "Good",
        exchangePreference:
          requestedBook.exchangeWishlist ||
          requestedBook.exchangePreference ||
          "Open to relevant course syllabus books",
      },
      offeredBook: {
        id: offeredBook.id || `offered-${Date.now()}`,
        title: offeredBook.title,
        author: offeredBook.author || "Academic Author",
        coverImage:
          offeredBook.coverImage ||
          "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600",
        condition: offeredBook.condition || "Like New",
      },
      senderName: currentUserRef.current?.name || "Aarav Sharma",
      senderCollege: currentUserRef.current?.college || "Delhi Technological University (DTU)",
      senderDept: currentUserRef.current?.department || "Computer Science",
      senderPhone: currentUserRef.current?.phone || "+91 98765 43210",
      senderAvatar:
        currentUserRef.current?.avatar ||
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120",
      message:
        message?.trim() ||
        "Hi! I am interested in exchanging books for this semester. Let me know if you would like to swap!",
      status: "Pending", // 'Pending' | 'Accepted' | 'Rejected'
      date: new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      meetupLocation: requestedBook.seller?.meetupLocation || "Central Library Lawn",
    };

    const updated = [newReq, ...exchangeRequestsRef.current];
    saveExchangeRequests(updated);
    showToast(`Exchange request for "${requestedBook.title.slice(0, 22)}..." sent!`, "success");
    return newReq;
  };

  const updateExchangeRequestStatus = (requestId, newStatus) => {
    const updated = exchangeRequestsRef.current.map((req) => {
      if (req.id === requestId) {
        return {
          ...req,
          status: newStatus,
        };
      }
      return req;
    });
    saveExchangeRequests(updated);
    if (newStatus === "Accepted") {
      showToast(`Exchange request ${requestId} Accepted! Coordinate meetup in Messages.`, "success");
    } else if (newStatus === "Rejected") {
      showToast(`Exchange request ${requestId} Rejected.`, "info");
    } else {
      showToast(`Exchange request ${requestId} marked as ${newStatus}.`, "info");
    }
  };

  // Conversations State with localStorage persistence (Requirement 8 & 9)
  const [conversations, setConversations] = useState(initialConversations);
  const conversationsRef = useRef(conversations);
  useEffect(() => {
    conversationsRef.current = conversations;
  }, [conversations]);

  // Load conversations from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("bookloop_messages");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setConversations(parsed);
        } else {
          localStorage.setItem("bookloop_messages", JSON.stringify(initialConversations));
        }
      } else {
        localStorage.setItem("bookloop_messages", JSON.stringify(initialConversations));
      }
    } catch (err) {
      console.warn("Could not load conversations from localStorage:", err);
    }
  }, []);

  const saveConversations = (updated) => {
    setConversations(updated);
    try {
      localStorage.setItem("bookloop_messages", JSON.stringify(updated));
    } catch (err) {
      console.warn("Could not save conversations to localStorage:", err);
    }
  };

  const sendMessageToSeller = ({ seller, book, message, buyer }) => {
    const sellerName = seller?.name || "Campus Seller";
    const currentList = conversationsRef.current || [];
    const formattedTime = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const newMsg = {
      id: `m-${Date.now()}`,
      senderRole: "Buyer",
      senderName: buyer?.name || currentUserRef.current?.name || "You",
      text: message,
      time: formattedTime,
      date: "Today",
    };

    // Check if an existing thread exists with this seller or for this book
    const existingIndex = currentList.findIndex(
      (c) =>
        c.user?.name?.toLowerCase() === sellerName.toLowerCase() ||
        (book?.title && c.book?.title?.toLowerCase() === book.title.toLowerCase())
    );

    let updatedList;
    let targetConvId;

    if (existingIndex >= 0) {
      const existingConv = currentList[existingIndex];
      targetConvId = existingConv.id;
      const updatedConv = {
        ...existingConv,
        messages: [...(existingConv.messages || []), newMsg],
      };
      updatedList = [
        updatedConv,
        ...currentList.filter((_, idx) => idx !== existingIndex),
      ];
    } else {
      targetConvId = `conv-${Date.now()}`;
      const newConv = {
        id: targetConvId,
        user: {
          name: sellerName,
          role: "Seller",
          dept: seller?.department || "Campus Department",
          college: seller?.college || "Delhi Technological University (DTU)",
          avatar:
            seller?.avatar ||
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120",
          online: true,
          phone: seller?.phone || "+91 98765 43210",
        },
        book: {
          title: book?.title || "Academic Textbook",
          price: book?.price || 400,
          condition: book?.condition || "Good",
          coverImage:
            book?.coverImage ||
            "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=300",
        },
        unread: 0,
        messages: [newMsg],
      };
      updatedList = [newConv, ...currentList];
    }

    saveConversations(updatedList);
    showToast(`Message sent to ${sellerName}!`, "success");
    return targetConvId;
  };

  const sendConversationMessage = (convId, { text, senderRole = "Buyer", senderName = "You" }) => {
    const formattedTime = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    const newMsg = {
      id: `m-${Date.now()}`,
      senderRole,
      senderName,
      text,
      time: formattedTime,
      date: "Today",
    };

    const updatedList = conversationsRef.current.map((c) => {
      if (c.id === convId) {
        return {
          ...c,
          messages: [...(c.messages || []), newMsg],
          unread: senderRole === "Seller" ? (c.unread || 0) + 1 : 0,
        };
      }
      return c;
    });

    saveConversations(updatedList);
    return newMsg;
  };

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
        removeFromWishlist,
        isWishlisted,
        wishlistCount: wishlist.length,
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        moveToCart,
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
        users,
        login,
        register,
        logout,
        updateProfile,
        isAuthenticated: Boolean(currentUser && currentUser.isLoggedIn),
        toastMessage,
        showToast,
        orders,
        updateOrderStatus,
        cancelOrder,
        addOrder,
        getOrderById,
        exchangeRequests,
        createExchangeRequest,
        updateExchangeRequestStatus,
        conversations,
        sendMessageToSeller,
        sendConversationMessage,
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
