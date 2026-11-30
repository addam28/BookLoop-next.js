"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  Package,
  MessageSquare,
  User,
  LogOut,
  TrendingUp,
  DollarSign,
  CheckCircle2,
  Clock,
  Sparkles,
  Edit3,
  Trash2,
  Eye,
  Barcode,
  Search,
  Filter,
  ArrowRight,
  ShieldCheck,
  Send,
  X,
  Menu,
  ChevronRight,
  Repeat,
  MapPin,
  Star,
  ExternalLink,
  Tag,
  AlertCircle,
  ArrowLeftRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useBookContext } from "@/context/BookContext";

// Sample Sales Trends for Recharts (Sales Overview Chart)
const salesChartData = [
  { month: "Jun", earnings: 650, booksSold: 1 },
  { month: "Jul", earnings: 1150, booksSold: 2 },
  { month: "Aug", earnings: 2850, booksSold: 5 }, // Semester start surge
  { month: "Sep", earnings: 3400, booksSold: 6 },
  { month: "Oct", earnings: 1900, booksSold: 3 },
  { month: "Nov", earnings: 4200, booksSold: 7 }, // Current placement & exam rush
];

export default function SellerDashboardPage() {
  const router = useRouter();
  const context = useBookContext();
  const books = context?.books || [];
  const addBook = context?.addBook;
  const updateBook = context?.updateBook;
  const deleteBook = context?.deleteBook;
  const toggleBookSold = context?.toggleBookSold;
  const currentUser = context?.currentUser;
  const setCurrentUser = context?.setCurrentUser;
  const showToast = context?.showToast || console.log;
  const exchangeRequests = context?.exchangeRequests || [];
  const updateExchangeRequestStatus = context?.updateExchangeRequestStatus;
  const contextOrders = context?.orders || [];
  const updateOrderStatus = context?.updateOrderStatus;
  const conversations = context?.conversations || [];
  const sendConversationMessage = context?.sendConversationMessage;

  const [activeTab, setActiveTab] = useState("overview"); // 'overview' | 'my-books' | 'add-book' | 'orders' | 'exchange-requests' | 'messages' | 'profile'
  const [exchangeFilter, setExchangeFilter] = useState("all");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  // Filter books listed by the current seller
  const sellerBooks = useMemo(() => {
    if (context?.userListings && Array.isArray(context.userListings) && context.userListings.length > 0) {
      return context.userListings;
    }
    const bookList = Array.isArray(books) ? books : [];
    const userId = currentUser?._id || currentUser?.id;
    const sellerName = currentUser?.name;
    return bookList.filter((b) => {
      const bSellerId = b.seller?._id || b.seller?.id || b.seller;
      if (userId && bSellerId) {
        return bSellerId === userId;
      }
      if (sellerName && b.seller?.name) {
        return b.seller.name.toLowerCase() === sellerName.toLowerCase();
      }
      return false;
    });
  }, [books, currentUser, context?.userListings]);

  // Statistics calculation for OVERVIEW (Requirement 11)
  const stats = useMemo(() => {
    if (context?.sellerStats && (context.sellerStats.totalListings > 0 || context.sellerStats.totalEarnings > 0)) {
      return {
        totalListed: context.sellerStats.totalListings,
        totalSold: context.sellerStats.soldListings + context.sellerStats.totalSalesCount,
        activeOrders: (Array.isArray(contextOrders) ? contextOrders : []).filter(
          (o) => o.status !== "Delivered" && o.status !== "Completed" && o.status !== "Cancelled"
        ).length,
        totalEarnings: context.sellerStats.totalEarnings,
      };
    }
    const totalListed = sellerBooks.length;
    const soldListingsCount = sellerBooks.filter((b) => b.status === "Sold" || b.status === "sold").length;

    // Count orders from context
    const allOrders = Array.isArray(contextOrders) && contextOrders.length > 0 ? contextOrders : [];
    const activeOrdersCount = allOrders.filter(
      (o) => o.status !== "Delivered" && o.status !== "Completed" && o.status !== "Cancelled"
    ).length;
    const completedOrders = allOrders.filter(
      (o) => o.status === "Delivered" || o.status === "Completed"
    );
    const totalSold = soldListingsCount + completedOrders.length;

    const soldBooksEarnings = sellerBooks
      .filter((b) => b.status === "Sold" || b.status === "sold")
      .reduce((sum, b) => sum + (Number(b.price) || 0), 0);
    const completedOrdersEarnings = completedOrders.reduce(
      (sum, o) => sum + (Number(o.price || o.totalPrice || o.amount) || 0),
      0
    );
    const totalEarnings = soldBooksEarnings + completedOrdersEarnings;

    return {
      totalListed,
      totalSold,
      activeOrders: activeOrdersCount,
      totalEarnings,
    };
  }, [sellerBooks, contextOrders, context?.sellerStats]);

  // Add Book Form State (ADD NEW BOOK)
  const [newBookForm, setNewBookForm] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "Computer Science",
    description: "",
    price: "",
    originalPrice: "",
    condition: "Like New",
    coverImage: "",
    listingType: "Sell", // 'Sell' | 'Exchange'
  });

  const handleAddBookChange = (e) => {
    const { name, value } = e.target;
    setNewBookForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePublishBook = (e) => {
    e.preventDefault();
    if (!newBookForm.title.trim() || !newBookForm.author.trim() || !newBookForm.price) {
      showToast("Please fill in required fields (Title, Author, Price)", "info");
      return;
    }

    addBook({
      ...newBookForm,
      coverImage:
        newBookForm.coverImage.trim() ||
        "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600",
    });

    // Reset form and switch to My Books
    setNewBookForm({
      title: "",
      author: "",
      isbn: "",
      category: "Computer Science",
      description: "",
      price: "",
      originalPrice: "",
      condition: "Like New",
      coverImage: "",
      listingType: "Sell",
    });

    setActiveTab("my-books");
  };

  // Edit Book Modal State
  const [editingBook, setEditingBook] = useState(null);
  const [bookToDelete, setBookToDelete] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: "",
    price: "",
    originalPrice: "",
    condition: "Good",
    status: "Available",
    description: "",
  });

  const handleOpenEdit = (book) => {
    setEditingBook(book);
    setEditFormData({
      title: book.title,
      price: book.price,
      originalPrice: book.originalPrice,
      condition: book.condition,
      status: book.status || "Available",
      description: book.description || "",
    });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingBook) return;

    updateBook(editingBook.id, {
      title: editFormData.title,
      price: Number(editFormData.price),
      originalPrice: Number(editFormData.originalPrice),
      condition: editFormData.condition,
      status: editFormData.status,
      description: editFormData.description,
    });

    setEditingBook(null);
  };

  // Orders derived from BookContext + sample fallback (Requirement 11)
  const displayOrders = useMemo(() => {
    if (Array.isArray(contextOrders) && contextOrders.length > 0) {
      return contextOrders.map((ord) => ({
        id: ord.id,
        bookTitle: ord.bookTitle || ord.title || ord.bookName || "Campus Textbook",
        buyerName: ord.buyerName || ord.buyer?.name || "Devansh Gupta",
        buyerDept: ord.buyerDept || ord.buyer?.hostel || "DTU Student",
        date: ord.orderDate || ord.date || "Today",
        price: Number(ord.price || ord.totalPrice) || 450,
        status: ord.status,
        meetupLocation: ord.meetupLocation || "Central Library Fountain",
      }));
    }
    return [
      {
        id: "ORD-9201",
        bookTitle: "Clean Code: Agile Craftsmanship",
        buyerName: "Devansh Gupta",
        buyerDept: "Civil 2nd Year, DTU",
        date: "14 Nov 2026, 2:30 PM",
        price: 499,
        status: "Ready for Handover",
        meetupLocation: "Central Library Fountain",
      },
      {
        id: "ORD-8812",
        bookTitle: "Introduction to Algorithms (CLRS)",
        buyerName: "Ananya Iyer",
        buyerDept: "Economics 2nd Year",
        date: "13 Nov 2026",
        price: 650,
        status: "Handover Scheduled",
        meetupLocation: "North Canteen Bench #4",
      },
      {
        id: "ORD-7619",
        bookTitle: "Quantitative Aptitude (RS Aggarwal)",
        buyerName: "Vikram Sengupta",
        buyerDept: "Production Final Year",
        date: "10 Nov 2026",
        price: 340,
        status: "Completed",
        meetupLocation: "Main Gate Coffee Point",
      },
    ];
  }, [contextOrders]);

  // Messages derived from BookContext (Requirement 9 & 10)
  const displayMessages = useMemo(() => {
    if (Array.isArray(conversations) && conversations.length > 0) {
      return conversations.map((c) => {
        const lastMsg =
          c.messages && c.messages.length > 0
            ? c.messages[c.messages.length - 1]
            : null;
        return {
          id: c.id,
          sender: c.user?.name || "Student Buyer",
          dept: c.user?.dept || "Campus Student",
          avatar:
            c.user?.avatar ||
            "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120",
          book: c.book?.title || "Campus Textbook",
          lastMessage: lastMsg?.text || "Hi! Is this book still available?",
          time: lastMsg?.time || "Today",
          unread: Boolean(c.unread),
          allMessages: c.messages || [],
        };
      });
    }
    return [
      {
        id: "conv-1",
        sender: "Sneha Patel",
        dept: "IT 3rd Year",
        avatar:
          "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120",
        book: "Introduction to Algorithms (CLRS)",
        lastMessage: "Hi Aarav! Is CLRS still available? Can we meet at the library around 3 PM today?",
        time: "10 mins ago",
        unread: true,
        allMessages: [],
      },
      {
        id: "conv-2",
        sender: "Rohan Verma",
        dept: "Mechanical 2nd Year",
        avatar:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120",
        book: "Clean Code",
        lastMessage: "Thanks for the deal yesterday! The book was in excellent condition.",
        time: "Yesterday",
        unread: false,
        allMessages: [],
      },
    ];
  }, [conversations]);

  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const selectedMessage = useMemo(() => {
    if (selectedMessageId) {
      return displayMessages.find((m) => m.id === selectedMessageId) || displayMessages[0];
    }
    return displayMessages[0];
  }, [displayMessages, selectedMessageId]);

  const [replyText, setReplyText] = useState("");

  const handleSendReply = (e) => {
    e.preventDefault();
    if (replyText.trim() && selectedMessage) {
      if (sendConversationMessage) {
        sendConversationMessage(selectedMessage.id, {
          text: replyText.trim(),
          senderRole: "Seller",
          senderName: currentUser?.name || "Aarav Sharma",
        });
      }
      showToast(`Reply sent to ${selectedMessage.sender}!`, "success");
      setReplyText("");
    }
  };

  // Profile Form state
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || "Aarav Sharma",
    email: currentUser?.email || "aarav.sharma@dtu.ac.in",
    college: currentUser?.college || "Delhi Technological University (DTU)",
    department: currentUser?.department || "Computer Science & Engineering",
    phone: currentUser?.phone || "+91 98765 43210",
    upiId: currentUser?.upiId || "aarav.sharma@okhdfcbank",
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setCurrentUser((prev) => ({
      ...prev,
      ...profileForm,
    }));
    showToast("Profile details updated successfully!", "success");
  };

  const handleLogout = () => {
    showToast("Logged out of Seller Dashboard", "info");
    router.push("/");
  };

  // Sidebar Items
  const pendingExchangeCount = exchangeRequests.filter(
    (r) => r.status === "Pending"
  ).length;

  const sidebarNavItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "my-books", label: "My Books", icon: BookOpen, count: sellerBooks.length },
    { id: "add-book", label: "Add New Book", icon: PlusCircle, highlight: true },
    { id: "orders", label: "Orders", icon: Package, count: stats.activeOrders },
    {
      id: "exchange-requests",
      label: "Exchange Requests",
      icon: ArrowLeftRight,
      count: exchangeRequests.length,
      badge: pendingExchangeCount > 0 ? `${pendingExchangeCount} New` : undefined,
    },
    { id: "messages", label: "Messages", icon: MessageSquare, badge: "1 New" },
    { id: "profile", label: "Profile", icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col">
      {/* Top Mobile Bar */}
      <div className="lg:hidden bg-white border-b border-stone-200 px-4 py-3 flex items-center justify-between sticky top-16 z-30 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-2 rounded-xl text-stone-700 hover:bg-stone-100"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="font-extrabold text-[#0F382C] text-sm">
            Seller Dashboard
          </span>
        </div>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
          {currentUser?.name || "Seller"}
        </span>
      </div>

      <div className="flex-1 flex max-w-[1600px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 gap-4 lg:gap-6">
        {/* =========================================================================
            SIDEBAR (Desktop & Responsive Mobile Overlay)
           ========================================================================= */}
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs z-30 lg:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}
        <aside
          className={`w-56 xl:w-64 shrink-0 transition-all duration-300 ${
            mobileSidebarOpen
              ? "fixed inset-y-0 left-0 z-40 bg-white p-6 shadow-2xl block overflow-y-auto"
              : "hidden lg:block"
          }`}
        >
          <div className="bg-white rounded-3xl p-4 xl:p-5 border border-stone-200/90 shadow-md space-y-4 xl:space-y-6 sticky top-20 max-h-[calc(100vh-5.5rem)] overflow-y-auto">
            {/* Seller Info Header */}
            <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
              <div className="w-12 h-12 rounded-2xl bg-[#0F382C] text-amber-300 font-bold flex items-center justify-center text-base shadow-md shrink-0">
                {currentUser?.name?.charAt(0) || "A"}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-stone-900 text-sm truncate">
                  {currentUser?.name || "Aarav Sharma"}
                </h3>
                <p className="text-[11px] text-stone-500 truncate">
                  {currentUser?.college?.split("(")[0] || "DTU Delhi"}
                </p>
                <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 mt-0.5">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Verified Student Seller</span>
                </div>
              </div>
            </div>

            {/* Sidebar Navigation Items */}
            <nav className="space-y-1">
              {sidebarNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? "bg-[#0F382C] text-amber-300 shadow-sm"
                        : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? "text-amber-400" : "text-stone-500"}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.count !== undefined && (
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                          isActive
                            ? "bg-amber-400/20 text-amber-200"
                            : "bg-stone-100 text-stone-600"
                        }`}
                      >
                        {item.count}
                      </span>
                    )}

                    {item.badge && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full font-bold bg-amber-500 text-stone-950">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* 7. Logout Item */}
              <div className="pt-4 mt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </nav>

            {/* Quick Link to Campus Catalog */}
            <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/70 text-xs space-y-1.5">
              <span className="font-bold text-amber-900 block text-[11px]">
                Explore Campus Catalog
              </span>
              <p className="text-[10px] text-stone-600 leading-tight">
                See how other students view your active book listings.
              </p>
              <Link
                href="/books"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F382C] hover:underline"
              >
                <span>Go to /books</span>
                <ExternalLink className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </aside>

        {/* =========================================================================
            MAIN CONTENT AREA
           ========================================================================= */}
        <main className="flex-1 min-w-0 space-y-6">
          {/* TAB 1: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Welcome Header */}
              <div className="bg-gradient-to-r from-[#0F382C] via-[#144436] to-[#0A261E] rounded-3xl p-5 sm:p-7 text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-950/70 border border-amber-600/30 px-2.5 py-0.5 rounded">
                    Seller Portal
                  </span>
                  <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
                    Welcome Back, {currentUser?.name || "Aarav"}!
                  </h1>
                  <p className="text-xs sm:text-sm text-stone-200 mt-0.5">
                    Here's how your books are performing this semester at {currentUser?.college?.split("(")[0] || "DTU"}.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("add-book")}
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs shadow-md transition-colors flex items-center gap-1.5 shrink-0"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>List New Book</span>
                </button>
              </div>

              {/* 4 Statistics Cards (Requirement: Total Books Listed, Total Books Sold, Active Orders, Total Earnings) */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                {/* 1. Total Books Listed */}
                <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-stone-500">
                      Total Books Listed
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <span className="text-2xl sm:text-3xl font-black text-[#0F382C]">
                      {stats.totalListed}
                    </span>
                    <span className="text-[11px] text-stone-400 block mt-0.5">
                      On campus shelf
                    </span>
                  </div>
                </div>

                {/* 2. Total Books Sold */}
                <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-stone-500">
                      Total Books Sold
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <span className="text-2xl sm:text-3xl font-black text-emerald-700">
                      {stats.totalSold}
                    </span>
                    <span className="text-[11px] text-stone-400 block mt-0.5">
                      Completed handovers
                    </span>
                  </div>
                </div>

                {/* 3. Active Orders */}
                <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-stone-500">
                      Active Orders
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                      <Package className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <span className="text-2xl sm:text-3xl font-black text-amber-600">
                      {stats.activeOrders}
                    </span>
                    <span className="text-[11px] text-stone-400 block mt-0.5">
                      Pending campus pickup
                    </span>
                  </div>
                </div>

                {/* 4. Total Earnings */}
                <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-stone-500">
                      Total Earnings
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center">
                      <DollarSign className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <span className="text-2xl sm:text-3xl font-black text-[#0F382C]">
                      ₹{stats.totalEarnings}
                    </span>
                    <span className="text-[11px] text-emerald-600 font-semibold block mt-0.5">
                      100% direct cash/UPI
                    </span>
                  </div>
                </div>
              </div>

              {/* Sales Overview Chart (Using Recharts) */}
              <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/90 shadow-md space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-stone-900">
                      Sales & Earnings Overview (₹)
                    </h2>
                    <p className="text-xs text-stone-500">
                      Monthly book sale performance across semester examination and admission periods.
                    </p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    +34% vs Last Semester
                  </span>
                </div>

                {/* Recharts Area Chart */}
                <div className="h-72 w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={salesChartData}
                      margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0F382C" stopOpacity={0.6} />
                          <stop offset="95%" stopColor="#0F382C" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                      <XAxis
                        dataKey="month"
                        stroke="#9CA3AF"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#9CA3AF"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `₹${value}`}
                      />
                      <Tooltip
                        formatter={(value) => [`₹${value}`, "Earnings"]}
                        labelFormatter={(label) => `Month: ${label}`}
                        contentStyle={{
                          backgroundColor: "#0F382C",
                          borderColor: "#D97706",
                          color: "#FFFFFF",
                          borderRadius: "12px",
                          fontSize: "12px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="earnings"
                        stroke="#0F382C"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorEarnings)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recent Activity Quick Strip */}
              <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <h3 className="text-sm font-bold text-stone-900">
                    Recent Buyer Inquiries & Requests
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="text-xs font-bold text-amber-800 hover:underline"
                  >
                    View All Orders →
                  </button>
                </div>

                <div className="divide-y divide-stone-100">
                  {displayOrders.slice(0, 2).map((order) => (
                    <div key={order.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-bold text-stone-900">{order.bookTitle}</p>
                        <p className="text-stone-500 text-[11px]">
                          Buyer: {order.buyerName} • Meetup: {order.meetupLocation}
                        </p>
                      </div>
                      <span className="font-extrabold text-[#0F382C] text-sm">
                        ₹{order.price}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MY BOOKS */}
          {activeTab === "my-books" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold text-[#0F382C]">
                    My Books ({sellerBooks.length})
                  </h1>
                  <p className="text-xs text-stone-500">
                    Manage and update books currently listed under your account.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("add-book")}
                  className="px-4 py-2.5 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] text-amber-300 font-bold text-xs shadow flex items-center gap-1.5 self-start sm:self-auto"
                >
                  <PlusCircle className="w-4 h-4 text-amber-400" />
                  <span>Add New Book</span>
                </button>
              </div>

              {sellerBooks.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm space-y-3">
                  <BookOpen className="w-12 h-12 text-stone-300 mx-auto" />
                  <h3 className="font-bold text-stone-800 text-base">
                    No books listed yet
                  </h3>
                  <p className="text-xs text-stone-500 max-w-sm mx-auto">
                    Got finished semester textbooks? List them to help juniors and earn cash.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("add-book")}
                    className="px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow"
                  >
                    Add Your First Book
                  </button>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {sellerBooks.map((book) => {
                    const isSold = book.status === "Sold";
                    return (
                      <div
                        key={book.id}
                        className={`bg-white rounded-2xl p-4 sm:p-5 border transition-all duration-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                          isSold ? "opacity-75 bg-stone-50/70 border-stone-200" : "border-stone-200 hover:shadow-md"
                        }`}
                      >
                        {/* Book Image & Details */}
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-16 h-20 rounded-lg overflow-hidden shrink-0 bg-stone-100 border border-stone-200 relative">
                            <img
                              src={book.coverImage}
                              alt={book.title}
                              className="w-full h-full object-cover"
                            />
                            {isSold && (
                              <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-[10px] font-black text-white uppercase tracking-wider">
                                Sold
                              </div>
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 mb-1">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                  isSold
                                    ? "bg-stone-200 text-stone-700"
                                    : "bg-emerald-100 text-emerald-800"
                                }`}
                              >
                                {isSold ? "Sold Out" : "Available on Campus"}
                              </span>

                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                                {book.condition}
                              </span>

                              {book.availableForExchange && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0F382C] text-amber-300">
                                  Exchange OK
                                </span>
                              )}
                            </div>

                            <h3 className="font-bold text-stone-900 text-sm sm:text-base leading-snug truncate">
                              {book.title}
                            </h3>

                            <p className="text-xs text-stone-500 truncate">
                              by {book.author}
                            </p>

                            <p className="text-[11px] font-mono text-stone-400 mt-0.5">
                              ISBN: {book.isbn || "N/A"}
                            </p>
                          </div>
                        </div>

                        {/* Price & Actions */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-0 border-stone-100">
                          <div className="text-left sm:text-right">
                            <span className="text-xl font-black text-[#0F382C]">
                              ₹{book.price}
                            </span>
                            {book.originalPrice && (
                              <span className="text-xs text-stone-400 line-through ml-1.5">
                                ₹{book.originalPrice}
                              </span>
                            )}
                          </div>

                          {/* Action Buttons: Mark as Sold, Edit, Delete */}
                          <div className="flex items-center gap-1.5">
                            {/* Toggle Sold */}
                            <button
                              type="button"
                              onClick={() => toggleBookSold(book.id)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                                isSold
                                  ? "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100"
                                  : "bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100"
                              }`}
                              title={isSold ? "Relist as Available" : "Mark as Sold"}
                            >
                              {isSold ? "Relist Book" : "Mark as Sold"}
                            </button>

                            {/* Edit Button */}
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(book)}
                              className="p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 border border-stone-200 transition-colors"
                              title="Edit Book Details"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            {/* Delete Button */}
                            <button
                              type="button"
                              onClick={() => setBookToDelete(book)}
                              className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 border border-stone-200 transition-colors"
                              title="Delete Book Listing"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ADD NEW BOOK */}
          {activeTab === "add-book" && (
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/90 shadow-md space-y-6 animate-in fade-in duration-200">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md">
                  New Campus Listing
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C] mt-2">
                  Add New Book to Campus Catalog
                </h1>
                <p className="text-xs sm:text-sm text-stone-600 mt-1">
                  Once published, your book will immediately appear in the Explore Books catalog (`/books`) for fellow students.
                </p>
              </div>

              <form onSubmit={handlePublishBook} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Book Title */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Book Title <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      name="title"
                      value={newBookForm.title}
                      onChange={handleAddBookChange}
                      placeholder="e.g. Operating System Concepts (Dinosaur Book)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>

                  {/* Author */}
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Author(s) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      name="author"
                      value={newBookForm.author}
                      onChange={handleAddBookChange}
                      placeholder="e.g. Abraham Silberschatz, Peter Galvin"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>

                  {/* ISBN */}
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      ISBN (10 or 13 Digits)
                    </label>
                    <input
                      type="text"
                      name="isbn"
                      value={newBookForm.isbn}
                      onChange={handleAddBookChange}
                      placeholder="e.g. 9781119456339"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm font-mono focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Category
                    </label>
                    <select
                      name="category"
                      value={newBookForm.category}
                      onChange={handleAddBookChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C] bg-white cursor-pointer"
                    >
                      <option value="Computer Science">Computer Science</option>
                      <option value="Engineering">Engineering</option>
                      <option value="Programming">Programming</option>
                      <option value="Fiction">Fiction</option>
                      <option value="Competitive Exams">Competitive Exams</option>
                      <option value="School Books">School Books</option>
                    </select>
                  </div>

                  {/* Listing Type: Sell or Exchange */}
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Listing Type
                    </label>
                    <select
                      name="listingType"
                      value={newBookForm.listingType}
                      onChange={handleAddBookChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C] bg-white cursor-pointer"
                    >
                      <option value="Sell">Direct Sale for Cash/UPI</option>
                      <option value="Exchange">Book-for-Book Exchange (₹0 Swap)</option>
                    </select>
                  </div>

                  {/* Price */}
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Selling Price (₹) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      required
                      name="price"
                      value={newBookForm.price}
                      onChange={handleAddBookChange}
                      placeholder="450"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm font-bold text-stone-900 focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>

                  {/* Original Price */}
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Original Retail Price (₹)
                    </label>
                    <input
                      type="number"
                      name="originalPrice"
                      value={newBookForm.originalPrice}
                      onChange={handleAddBookChange}
                      placeholder="999"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm text-stone-600 focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>

                  {/* Condition */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      Condition
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {["Like New", "Good", "Acceptable"].map((cond) => (
                        <label
                          key={cond}
                          className={`p-3 rounded-xl border text-center cursor-pointer text-xs font-bold transition-all ${
                            newBookForm.condition === cond
                              ? "border-[#0F382C] bg-emerald-50 text-[#0F382C] shadow-xs"
                              : "border-stone-200 text-stone-700 hover:bg-stone-50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="condition"
                            value={cond}
                            checked={newBookForm.condition === cond}
                            onChange={handleAddBookChange}
                            className="sr-only"
                          />
                          <span>{cond}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Book Cover Image URL */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Book Cover Image URL (Optional)
                    </label>
                    <input
                      type="url"
                      name="coverImage"
                      value={newBookForm.coverImage}
                      onChange={handleAddBookChange}
                      placeholder="https://images.unsplash.com/... or leave blank for automatic cover"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>

                  {/* Description */}
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Description & Syllabus Notes
                    </label>
                    <textarea
                      rows={3}
                      name="description"
                      value={newBookForm.description}
                      onChange={handleAddBookChange}
                      placeholder="Describe book highlights, edition year, included CDs, companion bookmarks..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("my-books")}
                    className="px-5 py-2.5 rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-8 py-3 rounded-xl bg-[#0F382C] hover:bg-[#144838] active:scale-[0.98] text-amber-300 font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2"
                  >
                    <PlusCircle className="w-4 h-4 text-amber-400" />
                    <span>Publish Book</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 4: ORDERS */}
          {activeTab === "orders" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div>
                <h1 className="text-2xl font-extrabold text-[#0F382C]">
                  Campus Orders ({displayOrders.length})
                </h1>
                <p className="text-xs text-stone-500">
                  Track student buyers, meetup points, and mark orders fulfilled.
                </p>
              </div>

              <div className="space-y-3.5">
                {displayOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-stone-400">
                          {ord.id}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            ord.status === "Completed" || ord.status === "Delivered"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-900 animate-pulse"
                          }`}
                        >
                          {ord.status === "Delivered" ? "Completed" : ord.status}
                        </span>
                      </div>
                      <h3 className="font-bold text-stone-900 text-base">
                        {ord.bookTitle}
                      </h3>
                      <p className="text-xs text-stone-600 mt-0.5">
                        Buyer: <strong>{ord.buyerName}</strong> ({ord.buyerDept})
                      </p>
                      <p className="text-xs text-stone-500 flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>Meetup Landmark: {ord.meetupLocation}</span>
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                      <span className="text-xl font-black text-[#0F382C]">
                        ₹{ord.price}
                      </span>
                      {ord.status !== "Completed" && ord.status !== "Delivered" && (
                        <button
                          type="button"
                          onClick={() => {
                            if (updateOrderStatus) {
                              updateOrderStatus(ord.id, "Delivered");
                            }
                            showToast(`Order ${ord.id} marked as Completed!`, "success");
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-300 text-xs font-bold"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: EXCHANGE REQUESTS */}
          {activeTab === "exchange-requests" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {/* Header Card */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="p-2 rounded-xl bg-amber-100 text-amber-900">
                        <ArrowLeftRight className="w-5 h-5 text-amber-700" />
                      </span>
                      <h2 className="text-xl font-black text-stone-900">
                        Book Exchange Requests
                      </h2>
                    </div>
                    <p className="text-xs text-stone-500 mt-1">
                      Review, accept, or reject peer-to-peer textbook barter proposals from campus students.
                    </p>
                  </div>

                  <Link
                    href="/exchange"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F382C] bg-stone-100 hover:bg-stone-200 px-3.5 py-2 rounded-xl transition-all self-start sm:self-auto"
                  >
                    <span>Browse Exchange Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-stone-100">
                  {[
                    { id: "all", label: "All Requests", count: exchangeRequests.length },
                    {
                      id: "Pending",
                      label: "Pending",
                      count: exchangeRequests.filter((r) => r.status === "Pending").length,
                    },
                    {
                      id: "Accepted",
                      label: "Accepted",
                      count: exchangeRequests.filter((r) => r.status === "Accepted").length,
                    },
                    {
                      id: "Rejected",
                      label: "Rejected",
                      count: exchangeRequests.filter((r) => r.status === "Rejected").length,
                    },
                  ].map((filterTab) => (
                    <button
                      key={filterTab.id}
                      type="button"
                      onClick={() => setExchangeFilter(filterTab.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
                        exchangeFilter === filterTab.id
                          ? "bg-[#0F382C] text-white shadow-xs"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      <span>{filterTab.label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                          exchangeFilter === filterTab.id
                            ? "bg-emerald-800 text-emerald-100"
                            : "bg-stone-200 text-stone-600"
                        }`}
                      >
                        {filterTab.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Requests List */}
              {(() => {
                const filtered = exchangeRequests.filter((req) => {
                  if (exchangeFilter === "all") return true;
                  return req.status === exchangeFilter;
                });

                if (filtered.length === 0) {
                  return (
                    <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-stone-300 shadow-xs">
                      <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-3 shadow-inner">
                        <ArrowLeftRight className="w-8 h-8" />
                      </div>
                      <h3 className="font-extrabold text-stone-800 text-lg">
                        No {exchangeFilter !== "all" ? exchangeFilter.toLowerCase() : ""} exchange requests found
                      </h3>
                      <p className="text-xs text-stone-500 max-w-sm mx-auto mt-1 mb-5">
                        Students can send swap requests directly from the Book Exchange portal when you list books for exchange.
                      </p>
                      <Link
                        href="/exchange"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs hover:bg-[#154d3d] transition-all shadow-md"
                      >
                        <span>Explore Books for Exchange</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {filtered.map((req) => {
                      const isPending = req.status === "Pending";
                      const isAccepted = req.status === "Accepted";
                      const isRejected = req.status === "Rejected";

                      return (
                        <div
                          key={req.id}
                          className="bg-white rounded-3xl p-6 border border-stone-200 shadow-md hover:shadow-lg transition-all space-y-5"
                        >
                          {/* Card Header: ID, Date, Status */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
                            <div className="flex items-center gap-2.5">
                              <span className="font-mono text-xs font-black px-2.5 py-1 rounded-lg bg-stone-100 text-stone-700">
                                {req.id}
                              </span>
                              <span className="text-xs text-stone-400">
                                Received {req.date}
                              </span>
                            </div>

                            {/* Status Badge */}
                            <div>
                              {isPending && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                  <Clock className="w-3.5 h-3.5" />
                                  <span>Pending Review</span>
                                </span>
                              )}
                              {isAccepted && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Exchange Accepted</span>
                                </span>
                              )}
                              {isRejected && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                  <X className="w-3.5 h-3.5" />
                                  <span>Request Declined</span>
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Swap Comparison Box */}
                          <div className="grid grid-cols-1 xl:grid-cols-11 gap-4 items-center bg-[#FAF8F4] p-4 rounded-2xl border border-stone-200/80">
                            {/* Requested Book (from seller) */}
                            <div className="xl:col-span-5 flex items-start gap-3">
                              <img
                                src={
                                  req.requestedBook?.coverImage ||
                                  "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=200"
                                }
                                alt={req.requestedBook?.title || "Requested Book"}
                                className="w-16 h-22 object-cover rounded-xl shadow-xs border border-stone-200 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-md">
                                  Your Book Requested
                                </span>
                                <h4 className="font-bold text-stone-900 text-sm mt-1 leading-snug line-clamp-2">
                                  {req.requestedBook?.title}
                                </h4>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-[11px] text-stone-500">
                                    Condition: <strong>{req.requestedBook?.condition || "Good"}</strong>
                                  </span>
                                </div>
                                {req.requestedBook?.exchangePreference && (
                                  <p className="text-[11px] text-stone-500 mt-1 line-clamp-1 italic">
                                    Preferred: {req.requestedBook.exchangePreference}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Arrow Divider */}
                            <div className="xl:col-span-1 flex justify-center py-2 xl:py-0">
                              <div className="w-10 h-10 rounded-full bg-white border border-stone-200 flex items-center justify-center text-[#0F382C] shadow-xs">
                                <ArrowLeftRight className="w-5 h-5" />
                              </div>
                            </div>

                            {/* Offered Book (from requester) */}
                            <div className="xl:col-span-5 flex items-start gap-3">
                              <img
                                src={
                                  req.offeredBook?.coverImage ||
                                  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=200"
                                }
                                alt={req.offeredBook?.title || "Offered Book"}
                                className="w-16 h-22 object-cover rounded-xl shadow-xs border border-stone-200 shrink-0"
                              />
                              <div className="min-w-0 flex-1">
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                                  Book Offered In Return
                                </span>
                                <h4 className="font-bold text-stone-900 text-sm mt-1 leading-snug line-clamp-2">
                                  {req.offeredBook?.title}
                                </h4>
                                <p className="text-xs text-stone-500 mt-0.5 line-clamp-1">
                                  by {req.offeredBook?.author || "Author"}
                                </p>
                                <span className="inline-block text-[11px] text-stone-600 mt-1">
                                  Condition: <strong>{req.offeredBook?.condition || "Good"}</strong>
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Requester Info & Message Note */}
                          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/70 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={
                                    req.senderAvatar ||
                                    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120"
                                  }
                                  alt={req.senderName}
                                  className="w-8 h-8 rounded-full object-cover border border-stone-200"
                                />
                                <div>
                                  <p className="font-bold text-xs text-stone-900">
                                    {req.senderName}
                                  </p>
                                  <p className="text-[11px] text-stone-500">
                                    {req.senderDept} • {req.senderCollege}
                                  </p>
                                </div>
                              </div>

                              {req.meetupLocation && (
                                <div className="flex items-center gap-1.5 text-xs text-stone-600 bg-white px-2.5 py-1 rounded-lg border border-stone-200">
                                  <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                  <span>{req.meetupLocation}</span>
                                </div>
                              )}
                            </div>

                            {req.message && (
                              <div className="text-xs text-stone-700 bg-white p-3 rounded-xl border border-stone-200 italic">
                                &ldquo;{req.message}&rdquo;
                              </div>
                            )}
                          </div>

                          {/* Action Buttons */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <div className="text-xs text-stone-500">
                              {isPending && (
                                <span>No money exchanged • Free campus barter</span>
                              )}
                              {isAccepted && (
                                <span className="text-emerald-700 font-medium">
                                  Ready for campus exchange meetup!
                                </span>
                              )}
                              {isRejected && (
                                <span className="text-stone-400">
                                  Request was declined.
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-2">
                              {isPending && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (updateExchangeRequestStatus) {
                                        updateExchangeRequestStatus(req.id, "Rejected");
                                      }
                                    }}
                                    className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-bold transition-all"
                                  >
                                    Decline Request
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (updateExchangeRequestStatus) {
                                        updateExchangeRequestStatus(req.id, "Accepted");
                                      }
                                    }}
                                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5"
                                  >
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span>Accept Exchange</span>
                                  </button>
                                </>
                              )}

                              {isAccepted && (
                                <>
                                  <Link
                                    href="/messages"
                                    className="px-4 py-2 rounded-xl bg-[#0F382C] text-amber-300 hover:bg-[#154d3d] text-xs font-bold shadow-xs transition-all flex items-center gap-1.5"
                                  >
                                    <MessageSquare className="w-3.5 h-3.5" />
                                    <span>Message {req.senderName.split(" ")[0]}</span>
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (updateExchangeRequestStatus) {
                                        updateExchangeRequestStatus(req.id, "Rejected");
                                      }
                                    }}
                                    className="px-3 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-medium transition-all"
                                  >
                                    Cancel Deal
                                  </button>
                                </>
                              )}

                              {isRejected && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (updateExchangeRequestStatus) {
                                      updateExchangeRequestStatus(req.id, "Accepted");
                                    }
                                  }}
                                  className="px-3.5 py-2 rounded-xl border border-emerald-300 text-emerald-800 hover:bg-emerald-50 text-xs font-bold transition-all"
                                >
                                  Reconsider & Accept
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 5: MESSAGES */}
          {activeTab === "messages" && (
            <div className="bg-white rounded-3xl border border-stone-200 shadow-md overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[500px] animate-in fade-in duration-200">
              {/* Message Threads List */}
              <div className="md:col-span-5 border-r border-stone-200 p-4 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <h2 className="font-bold text-stone-900 text-sm flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#0F382C]" />
                    <span>Buyer Inquiries ({displayMessages.length})</span>
                  </h2>
                  <Link
                    href="/messages"
                    className="text-[11px] font-bold text-[#0F382C] hover:underline"
                  >
                    Open Messages ↗
                  </Link>
                </div>

                <div className="space-y-2">
                  {displayMessages.map((msg) => (
                    <button
                      key={msg.id}
                      type="button"
                      onClick={() => setSelectedMessageId(msg.id)}
                      className={`w-full text-left p-3 rounded-2xl border transition-all ${
                        selectedMessage?.id === msg.id
                          ? "bg-amber-50/70 border-amber-300 shadow-xs"
                          : "border-stone-100 hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        <img
                          src={msg.avatar}
                          alt={msg.sender}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-xs text-stone-900 truncate">
                            {msg.sender}
                          </p>
                          <p className="text-[10px] text-stone-400 truncate">
                            {msg.dept}
                          </p>
                        </div>
                        <span className="text-[10px] text-stone-400">{msg.time}</span>
                      </div>
                      <p className="text-xs text-stone-600 line-clamp-1">
                        {msg.lastMessage}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Window */}
              <div className="md:col-span-7 p-6 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4">
                    <div>
                      <h3 className="font-bold text-stone-900 text-sm">
                        {selectedMessage?.sender}
                      </h3>
                      <p className="text-xs text-stone-500">
                        Discussing: {selectedMessage?.book}
                      </p>
                    </div>
                    <Link
                      href={`/messages?convId=${selectedMessage?.id || ""}`}
                      className="text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-3 py-1 rounded-full transition-colors"
                    >
                      Open Full Chat ↗
                    </Link>
                  </div>

                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                    {selectedMessage?.allMessages && selectedMessage.allMessages.length > 0 ? (
                      selectedMessage.allMessages.map((m) => {
                        const isMe = m.senderRole === "Seller" || m.senderName === "You";
                        return (
                          <div
                            key={m.id || Math.random()}
                            className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`p-3 rounded-2xl text-xs max-w-sm ${
                                isMe
                                  ? "bg-[#0F382C] text-white rounded-br-none"
                                  : "bg-stone-100 text-stone-800 rounded-bl-none"
                              }`}
                            >
                              <p>{m.text}</p>
                              <span
                                className={`text-[9px] block mt-1 ${
                                  isMe ? "text-amber-300/80 text-right" : "text-stone-400"
                                }`}
                              >
                                {m.time}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-3.5 rounded-2xl bg-stone-100 text-xs text-stone-800 max-w-sm">
                        {selectedMessage?.lastMessage}
                      </div>
                    )}
                  </div>
                </div>

                {/* Reply Form */}
                <form onSubmit={handleSendReply} className="pt-4 border-t border-stone-100 flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type your message / confirm meetup spot..."
                    className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#0F382C] text-amber-300 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 6: PROFILE */}
          {activeTab === "profile" && (
            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/90 shadow-md space-y-6 animate-in fade-in duration-200">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md">
                  Student Seller Profile
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C] mt-2">
                  Seller Account & Campus Meetup Settings
                </h1>
                <p className="text-xs sm:text-sm text-stone-600 mt-1">
                  Keep your phone and UPI details updated so buyers can transfer payment on meetup without delays.
                </p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      College Email
                    </label>
                    <input
                      type="email"
                      required
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      College / Campus
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.college}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, college: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Department / Semester
                    </label>
                    <input
                      type="text"
                      value={profileForm.department}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, department: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Contact Phone (for SMS / WhatsApp handover)
                    </label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      UPI ID for Cashless Payments
                    </label>
                    <input
                      type="text"
                      value={profileForm.upiId}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, upiId: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-100 flex items-center justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow hover:bg-[#144838] transition-colors"
                  >
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* Edit Book Modal */}
      {editingBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 bg-gradient-to-r from-[#0F382C] to-[#154b3b] text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">Edit Book Listing</h3>
                <p className="text-[11px] text-stone-200">ID: {editingBook.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingBook(null)}
                className="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Book Title
                </label>
                <input
                  type="text"
                  required
                  value={editFormData.title}
                  onChange={(e) =>
                    setEditFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Selling Price (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={editFormData.price}
                    onChange={(e) =>
                      setEditFormData((prev) => ({ ...prev, price: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 font-bold focus:outline-none focus:border-[#0F382C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Condition
                  </label>
                  <select
                    value={editFormData.condition}
                    onChange={(e) =>
                      setEditFormData((prev) => ({ ...prev, condition: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-[#0F382C]"
                  >
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Acceptable">Acceptable</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Availability Status
                </label>
                <select
                  value={editFormData.status}
                  onChange={(e) =>
                    setEditFormData((prev) => ({ ...prev, status: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-[#0F382C]"
                >
                  <option value="Available">Available on Campus</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Description / Notes
                </label>
                <textarea
                  rows={3}
                  value={editFormData.description}
                  onChange={(e) =>
                    setEditFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                />
              </div>

              <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingBook(null)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold shadow hover:bg-[#154b3a]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Book Confirmation Dialog */}
      {bookToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-stone-200 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div className="text-center space-y-1">
              <h3 className="text-lg font-bold text-stone-900">
                Delete Book Listing?
              </h3>
              <p className="text-xs text-stone-500 leading-relaxed">
                Are you sure you want to remove <strong className="text-stone-800">"{bookToDelete.title}"</strong> from your campus listings? This cannot be undone.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setBookToDelete(null)}
                className="py-2.5 px-4 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 text-xs font-bold transition-colors"
              >
                Keep Listing
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteBook(bookToDelete.id);
                  setBookToDelete(null);
                  showToast(`"${bookToDelete.title}" removed from listings.`, "info");
                }}
                className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md transition-colors"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
