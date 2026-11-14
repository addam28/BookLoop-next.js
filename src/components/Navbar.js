"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  LayoutDashboard,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

export default function Navbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const {
    cartItemCount,
    wishlistCount,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsAuthModalOpen,
    setAuthMode,
    currentUser,
  } = useBookContext();

  // Detect scroll for subtle shadow
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Explore Books", href: "/books" },
    { name: "ISBN Search", href: "/isbn-search", badge: "API" },
    { name: "Sell Books", href: "/sell", badge: "Earn ₹" },
    { name: "Exchange", href: "/exchange", badge: "Swap" },
    { name: "My Orders", href: "/orders" },
  ];

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-md shadow-md border-b border-stone-200/80 py-2.5"
          : "bg-[#FAF8F4] border-b border-stone-200/60 py-3.5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Logo Area */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0F382C] to-[#184D3B] flex items-center justify-center text-amber-300 shadow-md group-hover:scale-105 transition-transform duration-200 ring-2 ring-amber-400/30">
              <div className="relative">
                <BookOpen className="w-5 h-5 text-amber-300" />
                <Repeat className="w-2.5 h-2.5 text-white absolute -bottom-1 -right-1" />
              </div>
            </div>
            <div className="flex flex-col">
              <div className="flex items-baseline gap-1">
                <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-[#0F382C]">
                  Book<span className="text-amber-600">Loop</span>
                </span>
                <span className="hidden sm:inline-block text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.2 bg-emerald-100 text-emerald-800 rounded">
                  Campus
                </span>
              </div>
              <span className="text-[10px] text-stone-500 font-medium tracking-wide -mt-1 hidden sm:block">
                Book Exchange & Selling Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`relative px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                    active
                      ? "text-[#0F382C] bg-stone-200/60"
                      : "text-stone-700 hover:text-[#0F382C] hover:bg-stone-200/40"
                  }`}
                >
                  <span>{link.name}</span>
                  {link.badge && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                        link.name === "Sell Books"
                          ? "bg-amber-100 text-amber-900 border border-amber-300/60"
                          : "bg-emerald-100 text-emerald-900 border border-emerald-300/60"
                      }`}
                    >
                      {link.badge}
                    </span>
                  )}
                  {active && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#0F382C] rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Explore Icon for mobile/tablet */}
            <Link
              href="/books"
              className="lg:hidden p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors"
              aria-label="Search and Explore"
            >
              <Search className="w-5 h-5" />
            </Link>

            {/* Wishlist Icon Button */}
            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2 sm:p-2.5 rounded-xl text-stone-700 hover:text-[#0F382C] hover:bg-stone-100 transition-colors"
              aria-label="View Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 text-white font-bold text-[11px] flex items-center justify-center shadow-sm animate-pulse">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Cart Button */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 sm:p-2.5 rounded-xl text-stone-700 hover:text-[#0F382C] hover:bg-stone-100 transition-colors"
              aria-label="View Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-600 text-white font-bold text-[11px] flex items-center justify-center shadow-sm">
                  {cartItemCount}
                </span>
              )}
            </button>

            {/* User Profile / Seller Dashboard */}
            {currentUser?.isLoggedIn ? (
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-stone-200">
                <Link
                  href="/seller/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100/90 hover:bg-amber-200 text-amber-950 text-xs font-bold transition-colors border border-amber-300/80 shadow-2xs"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-amber-800" />
                  <span>Dashboard</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setIsAuthModalOpen(true);
                  }}
                  className="flex items-center gap-2 p-1.5 pr-3 rounded-xl hover:bg-stone-100 transition-colors text-left"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-[#0F382C]/30"
                  />
                  <div className="hidden xl:block text-left">
                    <p className="text-xs font-bold text-stone-900 leading-none">
                      {currentUser.name}
                    </p>
                    <p className="text-[10px] text-stone-500 truncate max-w-[110px]">
                      {currentUser.college}
                    </p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-stone-400 hidden xl:block" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setIsAuthModalOpen(true);
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-[#0F382C] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all duration-200"
              >
                <LogIn className="w-4 h-4 text-amber-300" />
                <span>Login / Register</span>
              </button>
            )}

            {/* Mobile Hamburger Menu Toggle */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-stone-700 hover:text-stone-900 hover:bg-stone-100 transition-colors"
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
        <div className="lg:hidden border-t border-stone-200 bg-white shadow-2xl animate-in slide-in-from-top-2 duration-200">
          <div className="px-4 pt-3 pb-6 space-y-2">
            {/* User Info Bar if logged in */}
            {currentUser?.isLoggedIn ? (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-stone-50 border border-stone-200 mb-3">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-600/30"
                />
                <div className="flex-1">
                  <p className="text-sm font-bold text-stone-900">
                    {currentUser.name}
                  </p>
                  <p className="text-xs text-stone-500">
                    {currentUser.college}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="text-xs font-semibold text-emerald-800 hover:underline"
                >
                  Manage
                </button>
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

            {!currentUser?.isLoggedIn && (
              <button
                type="button"
                onClick={() => {
                  setIsAuthModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-semibold text-sm mb-3 shadow"
              >
                <LogIn className="w-4 h-4" />
                <span>Student Login / Register</span>
              </button>
            )}

            {/* Navigation links */}
            <div className="space-y-1">
              {navLinks.map((link) => {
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
              <button
                type="button"
                onClick={() => {
                  setIsWishlistOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-stone-200 text-stone-700 text-xs font-semibold hover:bg-stone-50"
              >
                <Heart className="w-4 h-4 text-rose-500" />
                <span>Wishlist ({wishlistCount})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold"
              >
                <ShoppingBag className="w-4 h-4 text-amber-700" />
                <span>Cart ({cartItemCount})</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

