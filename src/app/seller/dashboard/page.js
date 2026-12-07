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
import { useBookContext, normalizeOrderRecord } from "@/context/BookContext";
import { sellerAPI, booksAPI, chatsAPI } from "@/lib/api";
import BookPhotoUploader, { resolveUploadedPhotoUrls } from "@/components/BookPhotoUploader";
import PickupDetailsModal from "@/components/PickupDetailsModal";

export default function SellerDashboardPage() {
  const router = useRouter();
  const context = useBookContext();
  const books = context?.books || [];
  const addBook = context?.addBook;
  const updateBook = context?.updateBook;
  const deleteBook = context?.deleteBook;
  const toggleBookSold = context?.toggleBookSold;
  const currentUser = context?.currentUser;
  const authLoading = context?.authLoading;
  const setCurrentUser = context?.setCurrentUser;
  const showToast = context?.showToast || console.log;
  const exchangeRequests = context?.exchangeRequests || [];
  const updateExchangeRequestStatus = context?.updateExchangeRequestStatus;
  const contextSales = context?.sales || [];
  const updateOrderStatus = context?.updateOrderStatus;
  const updateOrderPickupDetails = context?.updateOrderPickupDetails;
  const refreshChatUnread = context?.refreshChatUnread;
  const unreadChatCount = context?.unreadChatCount || 0;

  const [activeTab, setActiveTab] = useState("overview");
  const [exchangeFilter, setExchangeFilter] = useState("all");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState(null);
  const [busyOrderId, setBusyOrderId] = useState(null);
  const [pickupOrderTarget, setPickupOrderTarget] = useState(null); // { order, mode: 'ready' | 'edit' }
  const [realChats, setRealChats] = useState([]);
  const [sendingReply, setSendingReply] = useState(false);

  const currentUserId = currentUser?.isLoggedIn ? String(currentUser._id || currentUser.id || "") : "";
  const activeSellerIdRef = React.useRef(currentUserId);

  const loadChats = React.useCallback(async () => {
    const targetId = currentUserId;
    if (!targetId) {
      setRealChats([]);
      return;
    }
    try {
      const res = await chatsAPI.getAll();
      if (activeSellerIdRef.current !== targetId) return;
      setRealChats(Array.isArray(res?.conversations) ? res.conversations : []);
    } catch {
      if (activeSellerIdRef.current === targetId) setRealChats([]);
    }
  }, [currentUserId]);

  const loadAnalytics = React.useCallback(async () => {
    const targetId = currentUserId;
    if (!targetId) {
      setAnalytics(null);
      setAnalyticsLoading(false);
      return;
    }
    setAnalyticsLoading(true);
    setAnalyticsError(null);
    try {
      const res = await sellerAPI.getAnalytics();
      if (activeSellerIdRef.current !== targetId) return;
      setAnalytics(res || null);
    } catch (err) {
      if (activeSellerIdRef.current === targetId) {
        setAnalytics(null);
        setAnalyticsError(err.message || "Could not load seller analytics.");
      }
    } finally {
      if (activeSellerIdRef.current === targetId) setAnalyticsLoading(false);
    }
  }, [currentUserId]);

  React.useEffect(() => {
    if (activeSellerIdRef.current !== currentUserId) {
      activeSellerIdRef.current = currentUserId;
      setAnalytics(null);
      setAnalyticsError(null);
      setRealChats([]);
    }
    if (!authLoading) {
      loadAnalytics();
      loadChats();
    }
  }, [authLoading, currentUserId, loadAnalytics, loadChats, books.length, contextSales.length]);

  const sellerBooks = useMemo(() => {
    if (!currentUserId || !context?.userListings || !Array.isArray(context.userListings)) {
      return [];
    }
    return context.userListings.filter(
      (b) => !b.seller || String(b.seller?._id || b.seller?.id || b.seller) === currentUserId
    );
  }, [context?.userListings, currentUserId]);

  const stats = useMemo(() => {
    if (analytics?.stats) {
      return {
        totalListed: analytics.stats.totalBooksListed ?? 0,
        totalSold: analytics.stats.totalBooksSold ?? 0,
        activeOrders: analytics.stats.pendingOrders ?? 0,
        totalEarnings: analytics.stats.totalRevenue ?? 0,
      };
    }
    const completedSales = contextSales.filter((s) => s.status === "completed");
    return {
      totalListed: sellerBooks.length,
      totalSold: completedSales.length,
      activeOrders: contextSales.filter((s) =>
        ["pending", "confirmed", "ready_for_pickup"].includes(s.status)
      ).length,
      totalEarnings: completedSales.reduce((sum, s) => sum + (Number(s.amount ?? s.price) || 0), 0),
    };
  }, [analytics, sellerBooks, contextSales]);

  // Add Book Form State (ADD NEW BOOK)
  const [newBookPhotoItems, setNewBookPhotoItems] = useState([]);
  const [newBookForm, setNewBookForm] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "Computer Science",
    description: "",
    price: "",
    originalPrice: "",
    condition: "Like New",
    listingType: "Sell", // 'Sell' | 'Exchange'
  });

  const handleAddBookChange = (e) => {
    const { name, value } = e.target;
    setNewBookForm((prev) => ({ ...prev, [name]: value }));
  };

  const handlePublishBook = async (e) => {
    e.preventDefault();
    if (!newBookForm.title.trim() || !newBookForm.author.trim() || newBookForm.price === "") {
      showToast("Please fill in required fields (Title, Author, Price)", "info");
      return;
    }

    try {
      const uploadedUrls = await resolveUploadedPhotoUrls(
        newBookPhotoItems,
        booksAPI.uploadImages
      );

      const res = await addBook({
        ...newBookForm,
        ISBN: newBookForm.isbn || "",
        availableForExchange: newBookForm.listingType === "Exchange",
        image: uploadedUrls[0] || undefined,
        images: uploadedUrls,
      });

      if (res?.success) {
        setNewBookPhotoItems([]);
        setNewBookForm({
          title: "",
          author: "",
          isbn: "",
          category: "Computer Science",
          description: "",
          price: "",
          originalPrice: "",
          condition: "Like New",
          listingType: "Sell",
        });
        await loadAnalytics();
        setActiveTab("my-books");
      }
    } catch (err) {
      showToast(err.message || "Failed to upload images or publish book.", "error");
    }
  };

  // Edit Book Modal State
  const [editingBook, setEditingBook] = useState(null);
  const [editPhotoItems, setEditPhotoItems] = useState([]);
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
    const existingGallery = [
      book.image || book.coverImage,
      ...(Array.isArray(book.images) ? book.images : []),
    ].filter(Boolean);
    setEditPhotoItems(
      [...new Set(existingGallery)].map((url, idx) => ({
        id: `existing-${idx}-${Date.now()}`,
        name: `Existing photo ${idx + 1}`,
        previewUrl: url,
        dataUrl: null,
        remoteUrl: url,
      }))
    );
    setEditFormData({
      title: book.title,
      price: book.price,
      originalPrice: book.originalPrice,
      condition: book.condition,
      status: book.status || "Available",
      description: book.description || "",
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingBook) return;

    try {
      const uploadedUrls = await resolveUploadedPhotoUrls(
        editPhotoItems,
        booksAPI.uploadImages
      );

      await updateBook(editingBook.id, {
        title: editFormData.title,
        price: Number(editFormData.price),
        originalPrice: Number(editFormData.originalPrice),
        condition: editFormData.condition,
        status: String(editFormData.status).toLowerCase() === "sold" ? "sold" : "active",
        description: editFormData.description,
        ...(uploadedUrls.length > 0
          ? { image: uploadedUrls[0], images: uploadedUrls }
          : {}),
      });

      setEditingBook(null);
      setEditPhotoItems([]);
      await loadAnalytics();
    } catch (err) {
      showToast(err.message || "Could not upload images or save changes.", "error");
    }
  };

  // Real Seller Orders derived from MongoDB analytics + context sales
  const displayOrders = useMemo(() => {
    const source =
      Array.isArray(analytics?.recentOrders) && analytics.recentOrders.length > 0
        ? analytics.recentOrders.map(normalizeOrderRecord)
        : contextSales;
    return (Array.isArray(source) ? source : []).map((ord) => ({
      id: ord._id || ord.id,
      bookTitle: ord.bookName || ord.title || ord.book?.title || "Campus Textbook",
      buyerName: ord.buyerName || ord.buyer?.name || "Student Buyer",
      buyerDept: ord.buyer?.department || ord.buyer?.university || "Campus Member",
      date: ord.orderDate || "Recent",
      price: Number(ord.amount ?? ord.totalPrice ?? ord.price) || 0,
      status: (ord.status || "pending").toLowerCase(),
      statusLabel: ord.statusLabel || ord.status,
      meetupLocation: ord.meetupLocation || "Central University Library",
      pickupDetails: ord.pickupDetails || null,
      unreadMessageCount: Number(ord.unreadMessageCount) || 0,
    }));
  }, [analytics, contextSales]);

  const handleSellerOrderAction = async (orderId, nextStatus) => {
    if (!updateOrderStatus) return;
    setBusyOrderId(orderId);
    try {
      const res = await updateOrderStatus(orderId, nextStatus);
      if (res?.success) {
        await loadAnalytics();
      }
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleSellerPickupSubmit = async (pickupDetails) => {
    if (!pickupOrderTarget?.order) return;
    const ordId = pickupOrderTarget.order.id;
    setBusyOrderId(ordId);
    try {
      const res =
        pickupOrderTarget.mode === "edit"
          ? await updateOrderPickupDetails(ordId, pickupDetails)
          : await updateOrderStatus(ordId, "ready_for_pickup", { pickupDetails });
      if (res?.success) {
        setPickupOrderTarget(null);
        await loadAnalytics();
      }
    } finally {
      setBusyOrderId(null);
    }
  };

  // Real MongoDB conversations for Seller Dashboard Messages tab
  const displayMessages = useMemo(() => {
    const myUid = String(currentUser?._id || currentUser?.id || "");
    return (Array.isArray(realChats) ? realChats : []).map((c) => {
      const isBuyer = String(c.buyer?._id || c.buyer || "") === myUid;
      const other = isBuyer ? c.seller : c.buyer;
      const msgs = Array.isArray(c.messages) ? c.messages : [];
      const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
      return {
        id: c._id,
        sender: other?.name || "Student",
        dept: [other?.department, other?.university].filter(Boolean).join(" • ") || "Campus Student",
        avatar: other?.avatar || "",
        book: c.book?.title || "Book Listing",
        lastMessage: lastMsg?.text || "",
        time: lastMsg?.createdAt
          ? new Date(lastMsg.createdAt).toLocaleString("en-IN", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })
          : "",
        unread: (Number(c.unreadCount) || 0) > 0,
        unreadCount: Number(c.unreadCount) || 0,
        allMessages: msgs.map((m) => ({
          id: m._id,
          senderId: String(m.sender?._id || m.sender || ""),
          text: m.text,
          time: m.createdAt
            ? new Date(m.createdAt).toLocaleString("en-IN", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "",
        })),
      };
    });
  }, [realChats, currentUser?._id, currentUser?.id]);

  const [selectedMessageId, setSelectedMessageId] = useState(null);
  const selectedMessage = useMemo(() => {
    if (displayMessages.length === 0) return null;
    if (selectedMessageId) {
      return displayMessages.find((m) => String(m.id) === String(selectedMessageId)) || displayMessages[0];
    }
    return displayMessages[0];
  }, [displayMessages, selectedMessageId]);

  const [replyText, setReplyText] = useState("");

  const handleSendReply = async (e) => {
    e.preventDefault();
    const clean = replyText.trim();
    if (!clean || !selectedMessage || sendingReply) return;
    setSendingReply(true);
    try {
      const res = await chatsAPI.sendMessage(selectedMessage.id, { text: clean });
      if (res?.conversation) {
        await loadChats();
        if (refreshChatUnread) refreshChatUnread();
        setReplyText("");
      }
    } catch (err) {
      showToast(err.message || "Failed to send message", "error");
    } finally {
      setSendingReply(false);
    }
  };

  // Profile Form state (re-synced strictly when active user changes)
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || "",
    email: currentUser?.email || "",
    college: currentUser?.university || currentUser?.college || "",
    department: currentUser?.department || "",
    phone: currentUser?.phone || "",
    upiId: currentUser?.upiId || "",
  });

  React.useEffect(() => {
    setProfileForm({
      name: currentUser?.name || "",
      email: currentUser?.email || "",
      college: currentUser?.university || currentUser?.college || "",
      department: currentUser?.department || "",
      phone: currentUser?.phone || "",
      upiId: currentUser?.upiId || "",
    });
  }, [
    currentUserId,
    currentUser?.name,
    currentUser?.email,
    currentUser?.university,
    currentUser?.college,
    currentUser?.department,
    currentUser?.phone,
    currentUser?.upiId,
  ]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setCurrentUser((prev) => ({
      ...prev,
      ...profileForm,
    }));
    showToast("Profile details updated successfully!", "success");
  };

  const handleLogout = async () => {
    if (context?.logout) {
      await context.logout();
    }
    router.push("/login");
  };

  // Sidebar Items
  const pendingExchangeCount = exchangeRequests.filter(
    (r) => (r.status || "").toLowerCase() === "pending"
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
    {
      id: "messages",
      label: "Messages",
      icon: MessageSquare,
      count: displayMessages.length,
      badge: unreadChatCount > 0 ? `${unreadChatCount} Unread` : undefined,
    },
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
                {currentUser?.name?.charAt(0) || "S"}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-stone-900 text-sm truncate">
                  {currentUser?.name || "Student Seller"}
                </h3>
                <p className="text-[11px] text-stone-500 truncate">
                  {currentUser?.university || currentUser?.college?.split("(")[0] || "Campus Member"}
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
                    Welcome Back, {currentUser?.name || "Student Seller"}!
                  </h1>
                  <p className="text-xs sm:text-sm text-stone-200 mt-0.5">
                    Here's how your books are performing this semester at {currentUser?.university || currentUser?.college?.split("(")[0] || "your campus"}.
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

              {/* Sales & Revenue Charts (Real MongoDB Analytics via Recharts) */}
              {analyticsLoading && !analytics ? (
                <div className="bg-white p-10 rounded-3xl border border-stone-200 text-center text-xs text-stone-500">
                  Loading live sales analytics from MongoDB...
                </div>
              ) : analyticsError ? (
                <div className="bg-white p-6 rounded-3xl border border-rose-200 text-center space-y-2">
                  <p className="text-xs font-bold text-rose-700">{analyticsError}</p>
                  <button
                    type="button"
                    onClick={loadAnalytics}
                    className="px-4 py-1.5 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold cursor-pointer"
                  >
                    Retry Analytics
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Monthly Sales Performance Over Time */}
                    <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-md space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-stone-900">
                          Monthly Sales Performance (₹)
                        </h2>
                        <p className="text-xs text-stone-500">
                          Revenue calculated strictly from completed orders over time.
                        </p>
                      </div>

                      {stats.totalSold === 0 ? (
                        <div className="h-64 flex flex-col items-center justify-center text-center bg-stone-50 rounded-2xl border border-dashed border-stone-200 p-6 space-y-2">
                          <TrendingUp className="w-8 h-8 text-stone-300" />
                          <p className="text-xs font-bold text-stone-700">No completed sales yet</p>
                          <p className="text-[11px] text-stone-500 max-w-xs">
                            Complete campus handover orders to track monthly revenue trends here.
                          </p>
                        </div>
                      ) : (
                        <div className="h-64 w-full pt-2">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                              data={analytics?.monthlySales || []}
                              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                            >
                              <defs>
                                <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.55} />
                                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                                </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94A3B8" strokeOpacity={0.25} />
                              <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                              <YAxis
                                stroke="#94A3B8"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `₹${value}`}
                              />
                              <Tooltip
                                formatter={(value, name) => [
                                  name === "revenue" ? `₹${value}` : `${value} orders`,
                                  name === "revenue" ? "Completed Revenue" : "Completed Sales",
                                ]}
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
                                dataKey="revenue"
                                stroke="#10B981"
                                strokeWidth={3}
                                fillOpacity={1}
                                fill="url(#colorEarnings)"
                              />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>

                    {/* Most Popular Books Bar Chart */}
                    <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-md space-y-4">
                      <div>
                        <h2 className="text-lg font-bold text-stone-900">
                          Most Popular Books
                        </h2>
                        <p className="text-xs text-stone-500">
                          Top performing listings by revenue and buyer engagement.
                        </p>
                      </div>

                      {!analytics?.popularBooks || analytics.popularBooks.length === 0 ? (
                        <div className="h-64 flex flex-col items-center justify-center text-center bg-stone-50 rounded-2xl border border-dashed border-stone-200 p-6 space-y-2">
                          <BookOpen className="w-8 h-8 text-stone-300" />
                          <p className="text-xs font-bold text-stone-700">No book performance data yet</p>
                          <p className="text-[11px] text-stone-500 max-w-xs">
                            Once students order or review your listed textbooks, your top books appear here.
                          </p>
                        </div>
                      ) : (
                        <div className="h-64 w-full pt-2">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={analytics.popularBooks.map((b) => ({
                                name:
                                  b.title.length > 16 ? `${b.title.slice(0, 14)}…` : b.title,
                                revenue: b.revenue,
                                sales: b.salesCount,
                              }))}
                              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94A3B8" strokeOpacity={0.25} />
                              <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                              <YAxis
                                stroke="#94A3B8"
                                fontSize={11}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `₹${value}`}
                              />
                              <Tooltip
                                contentStyle={{
                                  backgroundColor: "#0F382C",
                                  borderColor: "#D97706",
                                  color: "#FFFFFF",
                                  borderRadius: "12px",
                                  fontSize: "12px",
                                }}
                              />
                              <Bar dataKey="revenue" fill="#F59E0B" radius={[8, 8, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Book-Wise Sales Performance Table */}
                  <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-sm space-y-4">
                    <h3 className="text-sm font-bold text-stone-900">
                      Book-Wise Sales Performance
                    </h3>
                    {!analytics?.bookPerformance || analytics.bookPerformance.length === 0 ? (
                      <p className="text-xs text-stone-500 py-4 text-center">
                        List books to monitor per-book sales, ratings, and revenue.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-stone-50 text-stone-500 uppercase text-[10px] font-bold">
                            <tr>
                              <th className="px-4 py-2.5">Book Title</th>
                              <th className="px-4 py-2.5">Price</th>
                              <th className="px-4 py-2.5">Status</th>
                              <th className="px-4 py-2.5">Sold</th>
                              <th className="px-4 py-2.5">Pending</th>
                              <th className="px-4 py-2.5 text-right">Completed Revenue</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-100">
                            {analytics.bookPerformance.map((bp) => (
                              <tr key={bp.bookId}>
                                <td className="px-4 py-2.5 font-bold text-stone-900">
                                  <Link href={`/books/${bp.bookId}`} className="hover:underline">
                                    {bp.title}
                                  </Link>
                                </td>
                                <td className="px-4 py-2.5 text-stone-600">₹{bp.price}</td>
                                <td className="px-4 py-2.5">
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-stone-700 capitalize">
                                    {bp.status}
                                  </span>
                                </td>
                                <td className="px-4 py-2.5 font-bold text-emerald-700">
                                  {bp.salesCount}
                                </td>
                                <td className="px-4 py-2.5 font-bold text-amber-700">
                                  {bp.pendingOrdersCount}
                                </td>
                                <td className="px-4 py-2.5 text-right font-extrabold text-[#0F382C]">
                                  ₹{bp.revenue}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Recent Orders Quick Strip */}
              <div className="bg-white p-6 rounded-3xl border border-stone-200/90 shadow-sm space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <h3 className="text-sm font-bold text-stone-900">Recent Buyer Orders</h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="text-xs font-bold text-amber-800 hover:underline cursor-pointer"
                  >
                    Manage All Orders →
                  </button>
                </div>

                {displayOrders.length === 0 ? (
                  <p className="text-xs text-stone-500 py-4 text-center">
                    No buyer orders received yet.
                  </p>
                ) : (
                  <div className="divide-y divide-stone-100">
                    {displayOrders.slice(0, 4).map((order) => (
                      <div key={order.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <Link href={`/orders/${order.id}`} className="font-bold text-stone-900 hover:underline">
                            {order.bookTitle}
                          </Link>
                          <p className="text-stone-500 text-[11px]">
                            Buyer: {order.buyerName} • {order.statusLabel}
                          </p>
                        </div>
                        <span className="font-extrabold text-[#0F382C] text-sm">
                          ₹{order.price}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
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
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {["New", "Like New", "Good", "Acceptable"].map((cond) => (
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

                  {/* Real Book Photo Uploader */}
                  <div className="sm:col-span-2">
                    <BookPhotoUploader value={newBookPhotoItems} onChange={setNewBookPhotoItems} />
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
                  Seller Orders ({displayOrders.length})
                </h1>
                <p className="text-xs text-stone-500">
                  Confirm buyer orders, mark ready for campus pickup, and complete handovers.
                </p>
              </div>

              {displayOrders.length === 0 ? (
                <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 space-y-2">
                  <Package className="w-10 h-10 text-stone-300 mx-auto" />
                  <p className="text-sm font-bold text-stone-800">No incoming orders yet</p>
                  <p className="text-xs text-stone-500">
                    When students purchase your active book listings, orders appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {displayOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-bold text-stone-500">
                            ORD-{String(ord.id).slice(-6).toUpperCase()}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              ord.status === "completed"
                                ? "bg-emerald-100 text-emerald-800"
                                : ord.status === "cancelled" || ord.status === "rejected"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-900"
                            }`}
                          >
                            {ord.statusLabel}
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
                          <span>Meetup: {ord.meetupLocation}</span>
                        </p>
                      </div>

                      <div className="flex flex-col items-start sm:items-end gap-2 w-full sm:w-auto">
                        <span className="text-xl font-black text-[#0F382C]">₹{ord.price}</span>
                        <div className="flex flex-wrap gap-2">
                          {ord.status === "pending" && (
                            <>
                              <button
                                type="button"
                                disabled={busyOrderId === ord.id}
                                onClick={() => handleSellerOrderAction(ord.id, "confirmed")}
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                disabled={busyOrderId === ord.id}
                                onClick={() => handleSellerOrderAction(ord.id, "rejected")}
                                className="px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </>
                          )}
                          {ord.status === "confirmed" && (
                            <button
                              type="button"
                              disabled={busyOrderId === ord.id}
                              onClick={() => setPickupOrderTarget({ order: ord, mode: "ready" })}
                              className="px-3 py-1.5 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold cursor-pointer disabled:opacity-50"
                            >
                              Ready for Pickup
                            </button>
                          )}
                          {ord.status === "ready_for_pickup" && (
                            <>
                              <button
                                type="button"
                                disabled={busyOrderId === ord.id}
                                onClick={() => setPickupOrderTarget({ order: ord, mode: "edit" })}
                                className="px-3 py-1.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold cursor-pointer disabled:opacity-50"
                              >
                                Edit Pickup
                              </button>
                              <button
                                type="button"
                                disabled={busyOrderId === ord.id}
                                onClick={() => handleSellerOrderAction(ord.id, "completed")}
                                className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                              >
                                Mark Completed
                              </button>
                            </>
                          )}
                          <Link
                            href={`/orders/${ord.id}#order-chat`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-amber-700" />
                            <span>Message Buyer</span>
                            {ord.unreadMessageCount > 0 && (
                              <span className="min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold inline-flex items-center justify-center">
                                {ord.unreadMessageCount}
                              </span>
                            )}
                          </Link>
                          <Link
                            href={`/orders/${ord.id}`}
                            className="px-3 py-1.5 rounded-xl border border-stone-200 text-xs font-bold text-[#0F382C]"
                          >
                            Timeline
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: EXCHANGE REQUESTS */}
          {activeTab === "exchange-requests" && (
            <div className="space-y-6 animate-in fade-in duration-200">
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
                      Accept, reject, or complete real book swap proposals.
                    </p>
                  </div>

                  <Link
                    href="/exchange"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F382C] bg-stone-100 hover:bg-stone-200 px-3.5 py-2 rounded-xl transition-all self-start sm:self-auto"
                  >
                    <span>Open Exchange Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="flex flex-wrap gap-2 mt-6 pt-5 border-t border-stone-100">
                  {[
                    { id: "all", label: "All", count: exchangeRequests.length },
                    {
                      id: "pending",
                      label: "Pending",
                      count: exchangeRequests.filter((r) => (r.status || "").toLowerCase() === "pending").length,
                    },
                    {
                      id: "accepted",
                      label: "Accepted",
                      count: exchangeRequests.filter((r) => (r.status || "").toLowerCase() === "accepted").length,
                    },
                    {
                      id: "completed",
                      label: "Completed",
                      count: exchangeRequests.filter((r) => (r.status || "").toLowerCase() === "completed").length,
                    },
                  ].map((filterTab) => (
                    <button
                      key={filterTab.id}
                      type="button"
                      onClick={() => setExchangeFilter(filterTab.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        exchangeFilter === filterTab.id
                          ? "bg-[#0F382C] text-amber-300 shadow-xs"
                          : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                      }`}
                    >
                      <span>{filterTab.label}</span>
                      <span className="text-[10px] px-1.5 rounded-full bg-black/10">
                        {filterTab.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {(() => {
                const currentUserId = currentUser?._id || currentUser?.id;
                const filtered = exchangeRequests.filter((req) => {
                  if (exchangeFilter === "all") return true;
                  return (req.status || "").toLowerCase() === exchangeFilter;
                });

                if (filtered.length === 0) {
                  return (
                    <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-stone-300 shadow-xs space-y-3">
                      <ArrowLeftRight className="w-10 h-10 text-amber-600 mx-auto" />
                      <h3 className="font-extrabold text-stone-800 text-lg">
                        No exchange requests found
                      </h3>
                      <Link
                        href="/exchange"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs"
                      >
                        <span>Explore Exchange Portal</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  );
                }

                return (
                  <div className="space-y-4">
                    {filtered.map((req) => {
                      const status = (req.status || "pending").toLowerCase();
                      const isReceiver =
                        currentUserId &&
                        String(req.receiver?._id || req.receiver) === String(currentUserId);
                      const isRequester =
                        currentUserId &&
                        String(req.requester?._id || req.requester) === String(currentUserId);

                      return (
                        <div
                          key={req._id}
                          className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                                EXC-{String(req._id).slice(-6).toUpperCase()}
                              </span>
                              <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                                {status}
                              </span>
                            </div>
                            <p className="font-bold text-sm text-stone-900">
                              {req.requestedBook?.title || "Book"}
                              {req.offeredBook ? ` ⇄ ${req.offeredBook.title}` : ""}
                            </p>
                            <p className="text-xs text-stone-500">
                              {isReceiver ? `From: ${req.requester?.name}` : `To: ${req.receiver?.name}`}
                              {req.message ? ` — "${req.message}"` : ""}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {isReceiver && status === "pending" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => updateExchangeRequestStatus?.(req._id, "accepted")}
                                  className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                                >
                                  Accept
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateExchangeRequestStatus?.(req._id, "rejected")}
                                  className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {isRequester && status === "pending" && (
                              <button
                                type="button"
                                onClick={() => updateExchangeRequestStatus?.(req._id, "cancelled")}
                                className="px-3.5 py-2 rounded-xl border border-stone-200 text-xs font-bold text-stone-700 cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                            {status === "accepted" && (isReceiver || isRequester) && (
                              <button
                                type="button"
                                onClick={() => updateExchangeRequestStatus?.(req._id, "completed")}
                                className="px-3.5 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold cursor-pointer"
                              >
                                Mark Completed
                              </button>
                            )}
                            <Link
                              href={`/exchange/${req._id}`}
                              className="px-3.5 py-2 rounded-xl border border-stone-200 text-xs font-bold text-[#0F382C]"
                            >
                              Details →
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

          {/* TAB 5: MESSAGES (Real MongoDB Conversations Only) */}
          {activeTab === "messages" && (
            displayMessages.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 border border-stone-200 shadow-sm text-center space-y-3 animate-in fade-in duration-200">
                <MessageSquare className="w-10 h-10 text-stone-300 mx-auto" />
                <h2 className="text-lg font-extrabold text-stone-900">
                  No conversations yet.
                </h2>
                <p className="text-xs text-stone-500 max-w-md mx-auto">
                  Start a conversation with a book seller to discuss a book or arrange a
                  campus handover.
                </p>
                <Link
                  href="/books"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold"
                >
                  Browse Books
                </Link>
              </div>
            ) : (
            <div className="bg-white rounded-3xl border border-stone-200 shadow-md overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[500px] animate-in fade-in duration-200">
              {/* Message Threads List */}
              <div className="md:col-span-5 border-r border-stone-200 p-4 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <h2 className="font-bold text-stone-900 text-sm flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#0F382C]" />
                    <span>Conversations ({displayMessages.length})</span>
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
                      onClick={() => {
                        setSelectedMessageId(msg.id);
                        if (msg.unread) {
                          chatsAPI.markRead(msg.id).then(() => {
                            loadChats();
                            if (refreshChatUnread) refreshChatUnread();
                          }).catch(() => {});
                        }
                      }}
                      className={`w-full text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                        selectedMessage?.id === msg.id
                          ? "bg-amber-50/70 border-amber-300 shadow-xs"
                          : "border-stone-100 hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 mb-1">
                        {msg.avatar ? (
                          <img
                            src={msg.avatar}
                            alt={msg.sender}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-[#0F382C]/10 text-[#0F382C] font-bold text-xs flex items-center justify-center shrink-0">
                            {msg.sender.charAt(0).toUpperCase()}
                          </div>
                        )}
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
                    {(selectedMessage?.allMessages || []).map((m) => {
                      const myUid = String(currentUser?._id || currentUser?.id || "");
                      const isMe = m.senderId === myUid;
                      return (
                        <div
                          key={m.id}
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
                    })}
                  </div>
                </div>

                {/* Reply Form */}
                <form onSubmit={handleSendReply} className="pt-4 border-t border-stone-100 flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a real message..."
                    className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                  />
                  <button
                    type="submit"
                    disabled={sendingReply || !replyText.trim()}
                    className="px-4 py-2 bg-[#0F382C] text-amber-300 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow disabled:opacity-50 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sendingReply ? "Sending..." : "Send"}</span>
                  </button>
                </form>
              </div>
            </div>
            )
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

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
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
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Acceptable">Acceptable</option>
                  </select>
                </div>
              </div>

              <BookPhotoUploader value={editPhotoItems} onChange={setEditPhotoItems} />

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

      {/* Seller Pickup Details Modal */}
      <PickupDetailsModal
        isOpen={Boolean(pickupOrderTarget)}
        mode={pickupOrderTarget?.mode || "ready"}
        initialDetails={pickupOrderTarget?.order?.pickupDetails}
        fallbackLocation={pickupOrderTarget?.order?.meetupLocation}
        bookTitle={pickupOrderTarget?.order?.bookTitle || "Book Order"}
        submitting={Boolean(pickupOrderTarget && busyOrderId === pickupOrderTarget.order?.id)}
        onClose={() => setPickupOrderTarget(null)}
        onSubmit={handleSellerPickupSubmit}
      />
    </div>
  );
}
