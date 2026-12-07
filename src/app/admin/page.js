"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  ShieldAlert,
  LayoutDashboard,
  Users,
  BookOpen,
  Package,
  ArrowLeftRight,
  Search,
  RefreshCw,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Menu,
  X,
  Lock,
  LogIn,
  ExternalLink,
  IndianRupee,
  UserCog,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import { adminAPI } from "@/lib/api";
import { BOOK_FALLBACK_IMAGE, resolveBookGallery } from "@/lib/bookImages";

const ORDER_STATUSES = ["pending", "confirmed", "completed", "cancelled"];
const EXCHANGE_STATUSES = ["pending", "accepted", "rejected", "completed"];

export default function AdminDashboardPage() {
  const { currentUser, authLoading, showToast } = useBookContext();
  const isAdmin = Boolean(currentUser?.isLoggedIn && currentUser?.role === "admin");

  const [activeTab, setActiveTab] = useState("overview");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Data state
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState({ users: [], books: [], orders: [] });
  const [usersList, setUsersList] = useState([]);
  const [booksList, setBooksList] = useState([]);
  const [ordersList, setOrdersList] = useState([]);
  const [exchangesList, setExchangesList] = useState([]);

  // Loading & error state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [busyKey, setBusyKey] = useState(null);

  // Filters
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [bookSearch, setBookSearch] = useState("");
  const [bookStatusFilter, setBookStatusFilter] = useState("all");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [exchangeStatusFilter, setExchangeStatusFilter] = useState("all");

  // Confirmation modal state
  const [confirmAction, setConfirmAction] = useState(null);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const [statsRes, usersRes, booksRes, ordersRes, exchangesRes] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getUsers(),
        adminAPI.getBooks(),
        adminAPI.getOrders(),
        adminAPI.getExchanges(),
      ]);

      setStats(statsRes?.stats || null);
      setRecent(statsRes?.recent || { users: [], books: [], orders: [] });
      setUsersList(Array.isArray(usersRes?.users) ? usersRes.users : []);
      setBooksList(Array.isArray(booksRes?.books) ? booksRes.books : []);
      setOrdersList(Array.isArray(ordersRes?.orders) ? ordersRes.orders : []);
      setExchangesList(Array.isArray(exchangesRes?.exchanges) ? exchangesRes.exchanges : []);
    } catch (err) {
      setError(err.message || "Failed to load admin dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadAdminData();
    } else if (!authLoading && !isAdmin) {
      setStats(null);
      setRecent({ users: [], books: [], orders: [] });
      setUsersList([]);
      setBooksList([]);
      setOrdersList([]);
      setExchangesList([]);
    }
  }, [authLoading, isAdmin, loadAdminData]);

  // Client-side filtered lists (computed from live DB records)
  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return usersList.filter((u) => {
      if (userRoleFilter !== "all" && u.role !== userRoleFilter) return false;
      if (!q) return true;
      return (
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.university || "").toLowerCase().includes(q) ||
        (u.department || "").toLowerCase().includes(q)
      );
    });
  }, [usersList, userSearch, userRoleFilter]);

  const filteredBooks = useMemo(() => {
    const q = bookSearch.trim().toLowerCase();
    return booksList.filter((b) => {
      if (bookStatusFilter !== "all" && b.status !== bookStatusFilter) return false;
      if (!q) return true;
      return (
        (b.title || "").toLowerCase().includes(q) ||
        (b.author || "").toLowerCase().includes(q) ||
        (b.ISBN || "").toLowerCase().includes(q) ||
        (b.category || "").toLowerCase().includes(q) ||
        (b.seller?.name || "").toLowerCase().includes(q)
      );
    });
  }, [booksList, bookSearch, bookStatusFilter]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === "all") return ordersList;
    return ordersList.filter((o) => o.status === orderStatusFilter);
  }, [ordersList, orderStatusFilter]);

  const filteredExchanges = useMemo(() => {
    if (exchangeStatusFilter === "all") return exchangesList;
    return exchangesList.filter((ex) => ex.status === exchangeStatusFilter);
  }, [exchangesList, exchangeStatusFilter]);

  // Moderation handlers
  const handleToggleUserRole = async (user) => {
    const nextRole = user.role === "admin" ? "user" : "admin";
    setBusyKey(`role-${user._id}`);
    try {
      const res = await adminAPI.updateUserRole(user._id, nextRole);
      showToast(res?.message || `Updated ${user.name} to ${nextRole}`, "success");
      await loadAdminData();
    } catch (err) {
      showToast(err.message || "Could not update user role", "error");
    } finally {
      setBusyKey(null);
    }
  };

  const handleToggleBookStatus = async (book) => {
    const nextStatus = book.status === "active" ? "sold" : "active";
    setBusyKey(`book-${book._id}`);
    try {
      const res = await adminAPI.updateBookStatus(book._id, nextStatus);
      showToast(res?.message || `Marked book as ${nextStatus}`, "success");
      await loadAdminData();
    } catch (err) {
      showToast(err.message || "Could not update book status", "error");
    } finally {
      setBusyKey(null);
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    setBusyKey(`order-${orderId}`);
    try {
      const res = await adminAPI.updateOrderStatus(orderId, newStatus);
      showToast(res?.message || `Order marked as ${newStatus}`, "success");
      await loadAdminData();
    } catch (err) {
      showToast(err.message || "Could not update order status", "error");
    } finally {
      setBusyKey(null);
    }
  };

  const handleExchangeStatusChange = async (exchangeId, newStatus) => {
    setBusyKey(`exchange-${exchangeId}`);
    try {
      const res = await adminAPI.updateExchangeStatus(exchangeId, newStatus);
      showToast(res?.message || `Exchange marked as ${newStatus}`, "success");
      await loadAdminData();
    } catch (err) {
      showToast(err.message || "Could not update exchange status", "error");
    } finally {
      setBusyKey(null);
    }
  };

  const handleExecuteConfirm = async () => {
    if (!confirmAction) return;
    const { type, item } = confirmAction;
    setBusyKey(`${type}-${item._id}`);
    try {
      if (type === "delete-user") {
        const res = await adminAPI.deleteUser(item._id);
        showToast(res?.message || "User deleted", "info");
      } else if (type === "delete-book") {
        const res = await adminAPI.deleteBook(item._id);
        showToast(res?.message || "Listing deleted", "info");
      }
      setConfirmAction(null);
      await loadAdminData();
    } catch (err) {
      showToast(err.message || "Action failed", "error");
    } finally {
      setBusyKey(null);
    }
  };

  // Auth loading state
  if (authLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="w-10 h-10 text-[#0F382C] animate-spin" />
        <p className="text-sm font-semibold text-stone-600">
          Verifying administrator session...
        </p>
      </div>
    );
  }

  // Unauthenticated gate
  if (!currentUser?.isLoggedIn) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-stone-200 shadow-md max-w-md w-full text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-[#0F382C]">
            Admin Sign-In Required
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            Please sign in with an administrator account to access the BookLoop Admin Dashboard.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
            <Link
              href="/login?redirect=/admin"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] hover:bg-[#154d3c] text-amber-300 font-bold text-xs shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>Go to Sign In</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 font-semibold text-xs"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Non-admin access denied gate
  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-rose-200 shadow-md max-w-lg w-full text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <span className="inline-block text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-rose-100 text-rose-800">
            403 • Access Denied
          </span>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Administrator Privileges Required
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            Your account (<strong>{currentUser.email}</strong>) has role{" "}
            <code className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-800 font-mono text-xs">
              {currentUser.role || "user"}
            </code>
            . Only verified platform administrators can view or moderate site-wide BookLoop records.
          </p>
          <div className="pt-2 flex flex-wrap gap-2.5 justify-center">
            <Link
              href="/seller/dashboard"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow-sm hover:bg-[#154d3c]"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Open Seller Dashboard</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 font-semibold text-xs"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sidebarItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: Users, count: stats?.users?.total ?? usersList.length },
    { id: "books", label: "Book Listings", icon: BookOpen, count: stats?.books?.total ?? booksList.length },
    { id: "orders", label: "Orders", icon: Package, count: stats?.orders?.total ?? ordersList.length },
    { id: "exchanges", label: "Exchanges", icon: ArrowLeftRight, count: stats?.exchanges?.total ?? exchangesList.length },
  ];

  const formatDate = (iso) => {
    if (!iso) return "N/A";
    try {
      return new Date(iso).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col">
      {/* Top Mobile Bar */}
      <div className="lg:hidden bg-white border-b border-stone-200 px-4 py-3 flex items-center justify-between sticky top-16 z-30 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="p-2 rounded-xl text-stone-700 hover:bg-stone-100"
            aria-label="Toggle admin sidebar"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <span className="font-extrabold text-[#0F382C] text-sm">
            BookLoop Admin
          </span>
        </div>
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
          Admin
        </span>
      </div>

      <div className="flex-1 flex max-w-[1600px] w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 gap-4 lg:gap-6">
        {/* Mobile Sidebar Backdrop */}
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs z-30 lg:hidden"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}

        {/* Sidebar Navigation */}
        <aside
          className={`w-60 xl:w-64 shrink-0 transition-all duration-300 ${
            mobileSidebarOpen
              ? "fixed inset-y-0 left-0 z-40 bg-white p-5 shadow-2xl block overflow-y-auto"
              : "hidden lg:block"
          }`}
        >
          <div className="bg-white rounded-3xl p-4 xl:p-5 border border-stone-200/90 shadow-md space-y-5 sticky top-20 max-h-[calc(100vh-5.5rem)] overflow-y-auto">
            <div className="flex items-center gap-3 pb-4 border-b border-stone-100">
              <div className="w-11 h-11 rounded-2xl bg-[#0F382C] text-amber-300 font-bold flex items-center justify-center shadow-md shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-stone-900 text-sm truncate">
                  {currentUser.name}
                </h2>
                <p className="text-[11px] text-stone-500 truncate">
                  {currentUser.email}
                </p>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 mt-0.5">
                  Platform Administrator
                </span>
              </div>
            </div>

            <nav className="space-y-1">
              {sidebarItems.map((item) => {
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
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#0F382C] text-amber-300 shadow-sm"
                        : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? "text-amber-400" : "text-stone-500"}`} />
                      <span>{item.label}</span>
                    </span>
                    {item.count !== undefined && (
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                          isActive
                            ? "bg-amber-400/20 text-amber-200"
                            : "bg-stone-100 text-stone-600"
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/70 text-xs space-y-1.5">
              <span className="font-bold text-amber-900 block text-[11px]">
                Live MongoDB Atlas
              </span>
              <p className="text-[10px] text-stone-600 leading-tight">
                All metrics and moderation actions operate directly on live BookLoop collections.
              </p>
              <button
                type="button"
                onClick={loadAdminData}
                disabled={loading}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#0F382C] hover:underline cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh All Data</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 space-y-6">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-[#0F382C] via-[#144436] to-[#0A261E] rounded-3xl p-5 sm:p-7 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 bg-amber-950/70 border border-amber-500/30 px-2.5 py-0.5 rounded">
                Admin Control Center
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold mt-1.5">
                BookLoop Platform Overview
              </h1>
              <p className="text-xs sm:text-sm text-stone-200 mt-0.5">
                Monitor registered students, moderate campus book listings, and oversee orders &amp; exchanges.
              </p>
            </div>

            <button
              type="button"
              onClick={loadAdminData}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-stone-950 font-bold text-xs shadow-md transition-colors flex items-center gap-1.5 shrink-0 self-start sm:self-auto cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              <span>{loading ? "Syncing..." : "Sync Database"}</span>
            </button>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-rose-800 text-xs">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={loadAdminData}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs self-start sm:self-auto"
              >
                Retry
              </button>
            </div>
          )}

          {/* Initial Loading State */}
          {loading && !stats ? (
            <div className="bg-white rounded-3xl p-16 border border-stone-200 text-center space-y-3 shadow-sm">
              <Loader2 className="w-9 h-9 text-[#0F382C] animate-spin mx-auto" />
              <p className="text-sm font-semibold text-stone-600">
                Loading platform analytics from MongoDB Atlas...
              </p>
            </div>
          ) : (
            <>
              {/* TAB 1: OVERVIEW */}
              {activeTab === "overview" && stats && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  {/* Stat Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500">Total Users</span>
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                          <Users className="w-4 h-4" />
                        </div>
                      </div>
                      <p className="text-3xl font-black text-[#0F382C]">{stats.users.total}</p>
                      <p className="text-[11px] text-stone-500">
                        {stats.users.students} Students • {stats.users.admins} Admin(s)
                      </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500">Book Listings</span>
                        <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                          <BookOpen className="w-4 h-4" />
                        </div>
                      </div>
                      <p className="text-3xl font-black text-emerald-800">{stats.books.total}</p>
                      <p className="text-[11px] text-stone-500">
                        {stats.books.active} Active • {stats.books.sold} Sold
                      </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500">Campus Orders</span>
                        <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                          <Package className="w-4 h-4" />
                        </div>
                      </div>
                      <p className="text-3xl font-black text-amber-700">{stats.orders.total}</p>
                      <p className="text-[11px] text-stone-500 flex items-center gap-1">
                        <IndianRupee className="w-3 h-3" />
                        <span>{stats.orders.totalVolume} total value ({stats.orders.pending} pending)</span>
                      </p>
                    </div>

                    <div className="bg-white p-5 rounded-2xl border border-stone-200/90 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500">Book Exchanges</span>
                        <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center">
                          <ArrowLeftRight className="w-4 h-4" />
                        </div>
                      </div>
                      <p className="text-3xl font-black text-[#0F382C]">{stats.exchanges.total}</p>
                      <p className="text-[11px] text-stone-500">
                        {stats.exchanges.pending} Pending • {stats.exchanges.accepted + stats.exchanges.completed} Accepted/Done
                      </p>
                    </div>
                  </div>

                  {/* Recent Activity Strips */}
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {/* Recent Users */}
                    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
                      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                        <h3 className="font-bold text-sm text-stone-900">Newest Registered Users</h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab("users")}
                          className="text-xs font-bold text-[#0F382C] hover:underline cursor-pointer"
                        >
                          Manage Users →
                        </button>
                      </div>
                      {recent.users.length === 0 ? (
                        <p className="text-xs text-stone-400 py-4 text-center">No users found.</p>
                      ) : (
                        <div className="divide-y divide-stone-100">
                          {recent.users.map((u) => (
                            <div key={u._id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                              <div className="min-w-0">
                                <p className="font-bold text-stone-900 truncate">{u.name}</p>
                                <p className="text-[11px] text-stone-500 truncate">{u.email}</p>
                              </div>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                  u.role === "admin"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-stone-100 text-stone-600"
                                }`}
                              >
                                {u.role}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Recent Listings */}
                    <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
                      <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                        <h3 className="font-bold text-sm text-stone-900">Latest Book Listings</h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab("books")}
                          className="text-xs font-bold text-[#0F382C] hover:underline cursor-pointer"
                        >
                          Manage Books →
                        </button>
                      </div>
                      {recent.books.length === 0 ? (
                        <p className="text-xs text-stone-400 py-4 text-center">No books listed yet.</p>
                      ) : (
                        <div className="divide-y divide-stone-100">
                          {recent.books.map((b) => (
                            <div key={b._id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                              <div className="min-w-0">
                                <p className="font-bold text-stone-900 truncate">{b.title}</p>
                                <p className="text-[11px] text-stone-500 truncate">
                                  Seller: {b.seller?.name || "Unknown"} • {b.category}
                                </p>
                              </div>
                              <span className="font-extrabold text-[#0F382C] shrink-0">
                                ₹{b.price}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: USERS MANAGEMENT */}
              {activeTab === "users" && (
                <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
                  <div className="p-5 sm:p-6 border-b border-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#0F382C]">
                        Registered Users ({filteredUsers.length})
                      </h2>
                      <p className="text-xs text-stone-500">
                        Manage user roles (`user` / `admin`) or remove accounts. Self-demotion and self-deletion are blocked.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={userSearch}
                          onChange={(e) => setUserSearch(e.target.value)}
                          placeholder="Search name, email, college..."
                          className="pl-8 pr-3 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#0F382C]"
                        />
                      </div>
                      <select
                        value={userRoleFilter}
                        onChange={(e) => setUserRoleFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-stone-200 text-xs font-semibold bg-white"
                      >
                        <option value="all">All Roles</option>
                        <option value="user">Students (user)</option>
                        <option value="admin">Admins (admin)</option>
                      </select>
                    </div>
                  </div>

                  {filteredUsers.length === 0 ? (
                    <div className="p-12 text-center text-xs text-stone-500">
                      No matching registered users found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
                            <th className="py-3 px-5">Student / User</th>
                            <th className="py-3 px-4">Academic Info</th>
                            <th className="py-3 px-4">Listings</th>
                            <th className="py-3 px-4">Joined</th>
                            <th className="py-3 px-4">Role</th>
                            <th className="py-3 px-5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {filteredUsers.map((u) => {
                            const isSelf = String(u._id) === String(currentUser?._id || currentUser?.id);
                            return (
                              <tr key={u._id} className="hover:bg-stone-50/60">
                                <td className="py-3.5 px-5">
                                  <p className="font-bold text-stone-900">{u.name}</p>
                                  <p className="text-[11px] text-stone-500">{u.email}</p>
                                </td>
                                <td className="py-3.5 px-4 text-stone-600">
                                  <p className="truncate max-w-[200px]">{u.university || "Not provided"}</p>
                                  <p className="text-[11px] text-stone-400">
                                    {[u.department, u.semester ? `Sem ${u.semester}` : ""].filter(Boolean).join(" • ") || "—"}
                                  </p>
                                </td>
                                <td className="py-3.5 px-4 font-bold text-[#0F382C]">
                                  {u.listingsCount ?? 0}
                                </td>
                                <td className="py-3.5 px-4 text-stone-500">
                                  {formatDate(u.createdAt)}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                      u.role === "admin"
                                        ? "bg-emerald-100 text-emerald-800"
                                        : "bg-stone-100 text-stone-700"
                                    }`}
                                  >
                                    {u.role}
                                  </span>
                                </td>
                                <td className="py-3.5 px-5 text-right">
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={isSelf || busyKey === `role-${u._id}`}
                                      onClick={() => handleToggleUserRole(u)}
                                      className="px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-100 disabled:opacity-40 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                      title={isSelf ? "Cannot modify your own role" : "Toggle user/admin role"}
                                    >
                                      <UserCog className="w-3.5 h-3.5" />
                                      <span>{u.role === "admin" ? "Make User" : "Make Admin"}</span>
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isSelf || busyKey === `delete-user-${u._id}`}
                                      onClick={() => setConfirmAction({ type: "delete-user", item: u })}
                                      className="p-1.5 rounded-lg border border-stone-200 text-stone-400 hover:text-rose-600 hover:bg-rose-50 disabled:opacity-40 cursor-pointer"
                                      title={isSelf ? "Cannot delete your own account" : "Delete user"}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: BOOK LISTINGS MANAGEMENT */}
              {activeTab === "books" && (
                <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
                  <div className="p-5 sm:p-6 border-b border-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#0F382C]">
                        All Book Listings ({filteredBooks.length})
                      </h2>
                      <p className="text-xs text-stone-500">
                        Inspect, toggle availability (`active` / `sold`), or delete any listing across the marketplace.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={bookSearch}
                          onChange={(e) => setBookSearch(e.target.value)}
                          placeholder="Search title, author, seller..."
                          className="pl-8 pr-3 py-2 rounded-xl border border-stone-200 text-xs focus:outline-none focus:border-[#0F382C]"
                        />
                      </div>
                      <select
                        value={bookStatusFilter}
                        onChange={(e) => setBookStatusFilter(e.target.value)}
                        className="px-3 py-2 rounded-xl border border-stone-200 text-xs font-semibold bg-white"
                      >
                        <option value="all">All Statuses</option>
                        <option value="active">Active</option>
                        <option value="sold">Sold</option>
                      </select>
                    </div>
                  </div>

                  {filteredBooks.length === 0 ? (
                    <div className="p-12 text-center text-xs text-stone-500">
                      No matching book listings found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
                            <th className="py-3 px-5">Book</th>
                            <th className="py-3 px-4">Seller</th>
                            <th className="py-3 px-4">Category &amp; Condition</th>
                            <th className="py-3 px-4">Price</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {filteredBooks.map((book) => (
                            <tr key={book._id} className="hover:bg-stone-50/60">
                              <td className="py-3.5 px-5">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={resolveBookGallery(book).primary}
                                    alt={book.title}
                                    className="w-10 h-14 rounded-lg object-cover border border-stone-200 shrink-0"
                                    onError={(e) => {
                                      e.currentTarget.onerror = null;
                                      e.currentTarget.src = BOOK_FALLBACK_IMAGE;
                                    }}
                                  />
                                  <div className="min-w-0 max-w-[220px]">
                                    <p className="font-bold text-stone-900 truncate">{book.title}</p>
                                    <p className="text-[11px] text-stone-500 truncate">by {book.author}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <p className="font-semibold text-stone-800">{book.seller?.name || "Unknown"}</p>
                                <p className="text-[11px] text-stone-400">{book.seller?.email || ""}</p>
                              </td>
                              <td className="py-3.5 px-4">
                                <span className="inline-block px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-medium">
                                  {book.category}
                                </span>
                                <span className="block text-[11px] text-stone-500 mt-0.5">{book.condition}</span>
                              </td>
                              <td className="py-3.5 px-4 font-extrabold text-[#0F382C]">
                                ₹{book.price}
                              </td>
                              <td className="py-3.5 px-4">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                    book.status === "active"
                                      ? "bg-emerald-100 text-emerald-800"
                                      : "bg-stone-200 text-stone-700"
                                  }`}
                                >
                                  {book.status}
                                </span>
                              </td>
                              <td className="py-3.5 px-5 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  <Link
                                    href={`/books/${book._id}`}
                                    className="p-1.5 rounded-lg border border-stone-200 text-stone-500 hover:text-[#0F382C] hover:bg-stone-100"
                                    title="View listing"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </Link>
                                  <button
                                    type="button"
                                    disabled={busyKey === `book-${book._id}`}
                                    onClick={() => handleToggleBookStatus(book)}
                                    className="px-2.5 py-1.5 rounded-lg border border-stone-200 hover:bg-amber-50 text-[11px] font-semibold text-stone-700 cursor-pointer"
                                  >
                                    {book.status === "active" ? "Mark Sold" : "Reactivate"}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busyKey === `delete-book-${book._id}`}
                                    onClick={() => setConfirmAction({ type: "delete-book", item: book })}
                                    className="p-1.5 rounded-lg border border-stone-200 text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                                    title="Delete listing"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: ORDERS MANAGEMENT */}
              {activeTab === "orders" && (
                <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
                  <div className="p-5 sm:p-6 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#0F382C]">
                        Platform Orders ({filteredOrders.length})
                      </h2>
                      <p className="text-xs text-stone-500">
                        Track and update campus order statuses across all buyers and sellers.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {["all", ...ORDER_STATUSES].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setOrderStatusFilter(st)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-bold capitalize cursor-pointer ${
                            orderStatusFilter === st
                              ? "bg-[#0F382C] text-amber-300"
                              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredOrders.length === 0 ? (
                    <div className="p-12 text-center text-xs text-stone-500">
                      No orders found for this filter.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
                            <th className="py-3 px-5">Book</th>
                            <th className="py-3 px-4">Buyer</th>
                            <th className="py-3 px-4">Seller</th>
                            <th className="py-3 px-4">Amount</th>
                            <th className="py-3 px-4">Date</th>
                            <th className="py-3 px-5 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {filteredOrders.map((ord) => (
                            <tr key={ord._id} className="hover:bg-stone-50/60">
                              <td className="py-3.5 px-5 font-bold text-stone-900">
                                {ord.book?.title || "Removed Book"}
                              </td>
                              <td className="py-3.5 px-4 text-stone-600">
                                {ord.buyer?.name || "Unknown"}
                              </td>
                              <td className="py-3.5 px-4 text-stone-600">
                                {ord.seller?.name || "Unknown"}
                              </td>
                              <td className="py-3.5 px-4 font-extrabold text-[#0F382C]">
                                ₹{ord.amount}
                              </td>
                              <td className="py-3.5 px-4 text-stone-500">
                                {formatDate(ord.createdAt)}
                              </td>
                              <td className="py-3.5 px-5 text-right">
                                <select
                                  value={ord.status}
                                  disabled={busyKey === `order-${ord._id}`}
                                  onChange={(e) => handleOrderStatusChange(ord._id, e.target.value)}
                                  className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-semibold capitalize"
                                >
                                  {ORDER_STATUSES.map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: EXCHANGES MANAGEMENT */}
              {activeTab === "exchanges" && (
                <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden animate-in fade-in duration-200">
                  <div className="p-5 sm:p-6 border-b border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-extrabold text-[#0F382C]">
                        Book Exchange Requests ({filteredExchanges.length})
                      </h2>
                      <p className="text-xs text-stone-500">
                        Monitor and moderate peer-to-peer book barter requests.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {["all", ...EXCHANGE_STATUSES].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setExchangeStatusFilter(st)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-bold capitalize cursor-pointer ${
                            exchangeStatusFilter === st
                              ? "bg-[#0F382C] text-amber-300"
                              : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredExchanges.length === 0 ? (
                    <div className="p-12 text-center text-xs text-stone-500">
                      No exchange requests found for this filter.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-stone-50 border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
                            <th className="py-3 px-5">Requested Book</th>
                            <th className="py-3 px-4">Offered Book</th>
                            <th className="py-3 px-4">Requester → Receiver</th>
                            <th className="py-3 px-4">Date</th>
                            <th className="py-3 px-5 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {filteredExchanges.map((ex) => (
                            <tr key={ex._id} className="hover:bg-stone-50/60">
                              <td className="py-3.5 px-5 font-bold text-stone-900">
                                {ex.requestedBook?.title || "Unavailable Book"}
                              </td>
                              <td className="py-3.5 px-4 text-stone-600">
                                {ex.offeredBook?.title || "Open / Cash Difference"}
                              </td>
                              <td className="py-3.5 px-4 text-stone-600">
                                {ex.requester?.name || "Student"} → {ex.receiver?.name || "Seller"}
                              </td>
                              <td className="py-3.5 px-4 text-stone-500">
                                {formatDate(ex.createdAt)}
                              </td>
                              <td className="py-3.5 px-5 text-right">
                                <select
                                  value={ex.status}
                                  disabled={busyKey === `exchange-${ex._id}`}
                                  onChange={(e) => handleExchangeStatusChange(ex._id, e.target.value)}
                                  className="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-xs font-semibold capitalize"
                                >
                                  {EXCHANGE_STATUSES.map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-stone-200 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-base">
                  {confirmAction.type === "delete-user"
                    ? "Delete Registered User?"
                    : "Delete Book Listing?"}
                </h3>
                <p className="text-xs text-stone-500">
                  This permanently removes{" "}
                  <strong>
                    {confirmAction.item?.name || confirmAction.item?.title}
                  </strong>{" "}
                  from MongoDB Atlas.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(busyKey)}
                onClick={handleExecuteConfirm}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
