"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Repeat,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  Search,
  PlusCircle,
  Package,
  Sparkles,
  ChevronDown,
  Building2,
  LogIn,
  LogOut,
  LayoutDashboard,
  MessageSquare,
  Shield,
  Sun,
  Moon,
  Bell,
  CheckCheck,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import { useTheme } from "@/context/ThemeContext";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const notifDropdownRef = useRef(null);
  const {
    cartItemCount,
    wishlistCount,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsAuthModalOpen,
    setAuthMode,
    currentUser,
    logout,
    notifications = [],
    unreadNotificationCount = 0,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useBookContext();
  const { theme, toggleTheme, mounted } = useTheme();

  // Detect scroll for subtle shadow
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu and dropdowns on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsNotifOpen(false);
    setIsUserMenuOpen(false);
  }, [pathname]);

  // Close notification dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifDropdownRef.current && !notifDropdownRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNotificationClick = async (notif) => {
    setIsNotifOpen(false);
    if (!notif.isRead && markNotificationRead) {
      await markNotificationRead(notif._id);
    }
    if (notif.link) {
      router.push(notif.link);
    }
  };

  const desktopNavLinks = [
    { name: "Home", href: "/" },
    { name: "Explore", href: "/books" },
    { name: "ISBN Lookup", href: "/isbn-search", badge: "API" },
    { name: "Sell Books", href: "/sell", badge: "Earn ₹" },
    { name: "Exchange", href: "/exchange", badge: "Swap" },
    { name: "Orders", href: "/orders" },
    { name: "Tech Specs", href: "/tech-specs", badge: "Next.js", onlyLarge: true },
  ];

  const mobileNavLinks = [
    { name: "Home", href: "/" },
    { name: "Explore", href: "/books" },
    { name: "ISBN Lookup", href: "/isbn-search", badge: "API" },
    { name: "Sell Books", href: "/sell", badge: "Earn ₹" },
    { name: "Exchange", href: "/exchange", badge: "Swap" },
    { name: "Messages", href: "/messages", badge: "Chat" },
    { name: "Orders", href: "/orders" },
    { name: "Tech Specs", href: "/tech-specs", badge: "Next.js" },
  ];

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 dark:bg-[#111821]/95 backdrop-blur-md shadow-md border-b border-stone-200/80 dark:border-slate-800 py-2.5"
          : "bg-[#FAF8F4] dark:bg-[#0E141B] border-b border-stone-200/60 dark:border-slate-800/80 py-3.5"
      }`}
    >
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 xl:gap-3">
          {/* Logo Area */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#0F382C] to-[#184D3B] flex items-center justify-center text-amber-300 shadow-md group-hover:scale-105 transition-transform duration-200 ring-2 ring-amber-400/30">
              <div className="relative">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300" />
                <Repeat className="w-2.5 h-2.5 text-white absolute -bottom-1 -right-1" />
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-baseline gap-1">
                <span className="font-extrabold text-lg sm:text-xl xl:text-xl 2xl:text-2xl tracking-tight text-[#0F382C]">
                  Book<span className="text-amber-600">Loop</span>
                </span>
                <span className="hidden md:inline-block text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded">
                  Campus
                </span>
              </div>
              <span className="text-[10px] text-stone-500 font-medium tracking-wide -mt-1 hidden 2xl:block">
                Book Exchange & Selling Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links (Responsive for 1024px-1440px+) */}
          <nav className="hidden xl:flex items-center gap-0.5 2xl:gap-1.5">
            {desktopNavLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`relative px-2 2xl:px-2.5 py-1.5 rounded-xl text-xs 2xl:text-sm font-semibold transition-all duration-200 ${
                    link.onlyLarge ? "hidden 2xl:inline-flex" : "inline-flex"
                  } items-center gap-1.5 shrink-0 ${
                    active
                      ? "text-[#0F382C] dark:text-emerald-300 bg-stone-200/70 dark:bg-slate-800 font-bold"
                      : "text-stone-700 dark:text-slate-300 hover:text-[#0F382C] dark:hover:text-emerald-300 hover:bg-stone-200/50 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <span className="leading-none whitespace-nowrap">{link.name}</span>
                  {link.badge && (
                    <span
                      className={`hidden 2xl:inline-flex text-[9px] 2xl:text-[10px] font-bold leading-none px-1.5 py-0.5 rounded-md shrink-0 items-center justify-center ${
                        link.name === "Sell Books"
                          ? "bg-amber-100 text-amber-900 border border-amber-300/80"
                          : "bg-emerald-100 text-emerald-900 border border-emerald-300/80"
                      }`}
                    >
                      {link.badge}
                    </span>
                  )}
                  {active && (
                    <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-[#0F382C] dark:bg-amber-400 rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Theme Toggle Button (Light / Dark) */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                mounted
                  ? theme === "dark"
                    ? "Switch to Light Mode"
                    : "Switch to Dark Mode"
                  : "Toggle theme"
              }
              title={
                mounted
                  ? theme === "dark"
                    ? "Switch to Light Mode"
                    : "Switch to Dark Mode"
                  : "Toggle theme"
              }
              className="relative p-1.5 sm:p-2 rounded-xl border border-stone-200/80 dark:border-slate-700 bg-stone-100/80 dark:bg-slate-800/90 text-amber-600 dark:text-amber-300 hover:bg-amber-100/80 dark:hover:bg-slate-700 hover:text-amber-700 dark:hover:text-amber-200 transition-all duration-300 cursor-pointer shrink-0"
            >
              <Sun className="w-4 h-4 sm:w-5 sm:h-5 block dark:hidden transition-transform duration-300" />
              <Moon className="w-4 h-4 sm:w-5 sm:h-5 hidden dark:block transition-transform duration-300" />
            </button>

            {/* Notification Bell Icon & Dropdown */}
            {currentUser?.isLoggedIn && (
              <div className="relative" ref={notifDropdownRef}>
                <button
                  type="button"
                  onClick={() => {
                    const next = !isNotifOpen;
                    setIsNotifOpen(next);
                    if (next && fetchNotifications) fetchNotifications();
                  }}
                  aria-label="Notifications"
                  title="Notifications"
                  className="relative p-1.5 sm:p-2 rounded-xl text-stone-700 hover:text-[#0F382C] hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                  {unreadNotificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-4 h-4 sm:min-w-5 sm:h-5 px-1 rounded-full bg-rose-600 text-white font-bold text-[10px] sm:text-[11px] flex items-center justify-center shadow-sm">
                      {unreadNotificationCount > 99 ? "99+" : unreadNotificationCount}
                    </span>
                  )}
                </button>

                {isNotifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-stone-200 z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-stone-100 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-extrabold text-stone-900">
                          Notifications
                        </p>
                        <p className="text-[10px] text-stone-500">
                          {unreadNotificationCount} unread
                        </p>
                      </div>
                      {unreadNotificationCount > 0 && (
                        <button
                          type="button"
                          onClick={() => markAllNotificationsRead?.()}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F382C] hover:underline cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>Mark all read</span>
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-stone-100">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center space-y-1.5">
                          <Bell className="w-7 h-7 text-stone-300 mx-auto" />
                          <p className="text-xs font-bold text-stone-700">No notifications yet</p>
                          <p className="text-[11px] text-stone-500">
                            Order, exchange, and wishlist alerts appear here.
                          </p>
                        </div>
                      ) : (
                        notifications.slice(0, 8).map((n) => (
                          <button
                            key={n._id}
                            type="button"
                            onClick={() => handleNotificationClick(n)}
                            className={`w-full text-left px-4 py-3 hover:bg-stone-50 transition-colors flex items-start gap-2.5 cursor-pointer ${
                              !n.isRead ? "bg-amber-50/60" : ""
                            }`}
                          >
                            <span
                              className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                                !n.isRead ? "bg-amber-500" : "bg-stone-300"
                              }`}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-stone-900 truncate">
                                {n.title}
                              </p>
                              <p className="text-[11px] text-stone-600 line-clamp-2 mt-0.5">
                                {n.message}
                              </p>
                              <p className="text-[10px] text-stone-400 mt-1">
                                {n.createdAt
                                  ? new Date(n.createdAt).toLocaleString("en-IN", {
                                      day: "numeric",
                                      month: "short",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : ""}
                              </p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>

                    <div className="px-4 py-2.5 border-t border-stone-100 bg-stone-50 text-center">
                      <Link
                        href="/notifications"
                        onClick={() => setIsNotifOpen(false)}
                        className="text-xs font-bold text-[#0F382C] hover:underline"
                      >
                        View All Notifications →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quick Explore Icon for tablet/mobile */}
            <Link
              href="/books"
              className="xl:hidden p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors"
              aria-label="Search and Explore"
            >
              <Search className="w-5 h-5" />
            </Link>

            {/* Messages Icon Button */}
            <Link
              href="/messages"
              className="relative p-1.5 sm:p-2 rounded-xl text-stone-700 hover:text-[#0F382C] hover:bg-stone-100 transition-colors"
              aria-label="View Messages"
              title="Campus Messages & Chat"
            >
              <MessageSquare className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-[#111821]" />
            </Link>

            {/* Wishlist Link Button */}
            <Link
              href="/wishlist"
              className="relative p-1.5 sm:p-2 rounded-xl text-stone-700 hover:text-[#0F382C] hover:bg-stone-100 transition-colors"
              aria-label="View Wishlist"
              title="Saved Books Wishlist"
            >
              <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-rose-500 text-white font-bold text-[10px] sm:text-[11px] flex items-center justify-center shadow-sm">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Shopping Cart Link Button */}
            <Link
              href="/cart"
              className="relative p-1.5 sm:p-2 rounded-xl text-stone-700 hover:text-[#0F382C] hover:bg-stone-100 transition-colors"
              aria-label="View Shopping Cart"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-amber-600 text-white font-bold text-[10px] sm:text-[11px] flex items-center justify-center shadow-sm">
                  {cartItemCount}
                </span>
              )}
            </Link>

            {/* User Profile / Seller Dashboard */}
            {currentUser?.isLoggedIn ? (
              <div className="flex items-center gap-1.5 sm:gap-2 pl-1.5 sm:pl-2 border-l border-stone-200 relative shrink-0">
                <Link
                  href="/seller/dashboard"
                  className="hidden sm:inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-amber-100/90 hover:bg-amber-200 text-amber-950 text-xs font-bold transition-colors border border-amber-300/80 shadow-2xs shrink-0"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-amber-800" />
                  <span>Dashboard</span>
                </Link>

                {/* Profile Pill with Dropdown */}
                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-1.5 p-1 sm:p-1.5 sm:pr-2 rounded-xl hover:bg-stone-100 transition-colors text-left border border-stone-200 bg-white"
                  >
                    <img
                      src={currentUser.avatar}
                      alt={currentUser.name}
                      className="w-7 h-7 rounded-full object-cover ring-2 ring-[#0F382C]/30 shrink-0"
                    />
                    <div className="text-left hidden lg:block max-w-[85px] 2xl:max-w-[120px]">
                      <p className="text-xs font-bold text-stone-900 leading-tight truncate">
                        {currentUser.name}
                      </p>
                      <p className="text-[10px] text-emerald-700 font-semibold leading-tight truncate hidden 2xl:block">
                        Student Account
                      </p>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  </button>

                  {/* Dropdown Menu */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-stone-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                      <div className="px-4 py-2 border-b border-stone-100">
                        <p className="text-xs font-bold text-stone-900 truncate">
                          {currentUser.name}
                        </p>
                        <p className="text-[10px] text-stone-500 truncate">
                          {currentUser.email}
                        </p>
                      </div>

                      <div className="py-1">
                        <Link
                          href="/profile"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:text-[#0F382C]"
                        >
                          <User className="w-3.5 h-3.5 text-stone-400" />
                          <span>Student Profile</span>
                        </Link>

                        <Link
                          href="/seller/dashboard"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:text-[#0F382C]"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5 text-stone-400" />
                          <span>Seller Dashboard</span>
                        </Link>

                        <Link
                          href="/orders"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:text-[#0F382C]"
                        >
                          <Package className="w-3.5 h-3.5 text-stone-400" />
                          <span>My Orders &amp; Swaps</span>
                        </Link>

                        <Link
                          href="/messages"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:text-[#0F382C]"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-stone-400" />
                          <span>Campus Messages</span>
                        </Link>

                        <Link
                          href="/notifications"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center justify-between px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 hover:text-[#0F382C]"
                        >
                          <span className="flex items-center gap-2">
                            <Bell className="w-3.5 h-3.5 text-stone-400" />
                            <span>Notifications</span>
                          </span>
                          {unreadNotificationCount > 0 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-600 text-white">
                              {unreadNotificationCount}
                            </span>
                          )}
                        </Link>

                        {currentUser?.role === "admin" && (
                          <Link
                            href="/admin"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-emerald-900 bg-emerald-50/70 hover:bg-emerald-100"
                          >
                            <Shield className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Admin Dashboard</span>
                          </Link>
                        )}
                      </div>

                      <div className="pt-1 border-t border-stone-100">
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            logout();
                          }}
                          className="w-full flex items-center gap-2 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 text-left transition-colors"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5 sm:gap-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-stone-700 hover:text-[#0F382C] text-xs sm:text-sm font-semibold transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-stone-400" />
                  <span>Log In</span>
                </Link>

                <Link
                  href="/register"
                  className="inline-flex items-center gap-1 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] text-amber-300 text-xs sm:text-sm font-bold shadow-sm transition-all duration-200"
                >
                  <span>Register</span>
                </Link>
              </div>
            )}

            {/* Mobile / Tablet Hamburger Menu Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="xl:hidden p-2 rounded-xl text-stone-700 hover:text-stone-900 hover:bg-stone-100 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-[#0F382C]" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="xl:hidden border-t border-stone-200 bg-white shadow-2xl animate-in slide-in-from-top-2 duration-200">
          <div className="px-4 pt-3 pb-6 space-y-2">
            {/* User Info Bar if logged in */}
            {currentUser?.isLoggedIn ? (
              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 mb-3 space-y-2.5">
                <div className="flex items-center gap-3">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-[#0F382C]/30"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-stone-900 truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-xs text-stone-500 truncate">
                      {currentUser.college}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-stone-200">
                  <Link
                    href="/profile"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-white border border-stone-200 text-xs font-bold text-stone-700"
                  >
                    <User className="w-3.5 h-3.5 text-stone-500" />
                    <span>Profile</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      logout();
                    }}
                    className="flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : null}

            {currentUser?.isLoggedIn && (
              <Link
                href="/seller/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-amber-100 text-amber-950 font-bold text-xs mb-2 border border-amber-300 shadow-2xs"
              >
                <LayoutDashboard className="w-4 h-4 text-amber-800" />
                <span>Open Seller Dashboard</span>
              </Link>
            )}

            {currentUser?.isLoggedIn && currentUser?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-emerald-100 text-emerald-950 font-bold text-xs mb-2 border border-emerald-300 shadow-2xs"
              >
                <Shield className="w-4 h-4 text-emerald-800" />
                <span>Open Admin Dashboard</span>
              </Link>
            )}

            {!currentUser?.isLoggedIn && (
              <div className="grid grid-cols-2 gap-2 mb-3">
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-stone-300 text-stone-800 font-bold text-xs bg-white"
                >
                  <LogIn className="w-4 h-4 text-stone-500" />
                  <span>Student Sign In</span>
                </Link>

                <Link
                  href="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow"
                >
                  <span>Register Free</span>
                </Link>
              </div>
            )}

            {/* Navigation links */}
            <div className="space-y-1">
              {mobileNavLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      active
                        ? "bg-[#0F382C] text-amber-300"
                        : "text-stone-800 hover:bg-stone-100"
                    }`}
                  >
                    <span>{link.name}</span>
                    {link.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                        {link.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>

            {/* Quick Actions in Mobile Menu */}
            <div className="pt-4 border-t border-stone-100 grid grid-cols-2 gap-2">
              <Link
                href="/wishlist"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-stone-200 text-stone-700 text-xs font-semibold hover:bg-stone-50"
              >
                <Heart className="w-4 h-4 text-rose-500" />
                <span>Wishlist ({wishlistCount})</span>
              </Link>

              <Link
                href="/cart"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold"
              >
                <ShoppingBag className="w-4 h-4 text-amber-700" />
                <span>Cart ({cartItemCount})</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

