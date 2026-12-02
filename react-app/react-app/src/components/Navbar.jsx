// src/components/Navbar.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  BookMarked, 
  ShoppingCart, 
  PlusCircle, 
  LogIn, 
  LogOut,
  Menu, 
  X, 
  Compass, 
  Home as HomeIcon,
  Sparkles,
  Heart,
  LayoutDashboard,
  User,
  ChevronDown,
  MessageSquare
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { chatsAPI } from '../api/apiClient';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const { totalItemCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { currentUser, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const lastNotifiedMessageIdRef = useRef(null);
  const activeUserId = currentUser?._id || currentUser?.id || null;

  const fetchUnreadSummary = useCallback(async () => {
    if (!isAuthenticated || !activeUserId) {
      setUnreadMessagesCount(0);
      return;
    }

    try {
      const res = await chatsAPI.getUnreadSummary();
      const count = Number(res?.totalUnread || 0);
      setUnreadMessagesCount(count);

      const latest = res?.latestUnread;
      if (latest?.messageId && latest.messageId !== lastNotifiedMessageIdRef.current) {
        lastNotifiedMessageIdRef.current = latest.messageId;
        const currentOpenChatId = new URLSearchParams(location.search).get('chatId');
        const isViewingSameChat =
          location.pathname === '/messages' &&
          currentOpenChatId &&
          String(currentOpenChatId) === String(latest.chatId);

        if (!isViewingSameChat) {
          showToast(
            `${latest.senderName} sent you a message about "${latest.bookTitle}"`,
            'info'
          );
        }
      }
    } catch {
      // Ignore transient polling or 401 errors
    }
  }, [isAuthenticated, activeUserId, location.pathname, location.search, showToast]);

  useEffect(() => {
    lastNotifiedMessageIdRef.current = null;
    if (!isAuthenticated || !activeUserId) {
      setUnreadMessagesCount(0);
      return;
    }

    fetchUnreadSummary();
    const interval = setInterval(fetchUnreadSummary, 5000);
    const handleChatUpdate = () => fetchUnreadSummary();
    window.addEventListener('bookloop-chats-updated', handleChatUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('bookloop-chats-updated', handleChatUpdate);
    };
  }, [isAuthenticated, activeUserId, fetchUnreadSummary]);

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  const handleLogout = () => {
    logout();
    closeMobileMenu();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          
          {/* Logo */}
          <Link 
            to="/"
            onClick={closeMobileMenu}
            className="flex items-center gap-3 group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#0F382C] text-amber-400 flex items-center justify-center shadow-md shadow-[#0F382C]/20 group-hover:scale-105 transition-transform">
              <BookMarked className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif text-2xl font-black text-slate-900 tracking-tight">
                  Book<span className="text-[#0F382C]">Loop</span>
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300 hidden sm:inline-block">
                  Campus
                </span>
              </div>
              <p className="text-[11px] text-stone-500 font-medium hidden md:block leading-none">
                Buy • Sell • Exchange
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'text-[#0F382C] bg-emerald-50 font-bold'
                    : 'text-stone-600 hover:text-slate-900 hover:bg-stone-100/70'
                }`
              }
            >
              <HomeIcon className="w-4 h-4" />
              <span>Home</span>
            </NavLink>

            <NavLink
              to="/explore"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'text-[#0F382C] bg-emerald-50 font-bold'
                    : 'text-stone-600 hover:text-slate-900 hover:bg-stone-100/70'
                }`
              }
            >
              <Compass className="w-4 h-4" />
              <span>Explore</span>
            </NavLink>

            <NavLink
              to="/sell"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'text-[#0F382C] bg-emerald-50 font-bold'
                    : 'text-stone-600 hover:text-slate-900 hover:bg-stone-100/70'
                }`
              }
            >
              <PlusCircle className="w-4 h-4 text-emerald-600" />
              <span>Sell Books</span>
            </NavLink>

            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'text-[#0F382C] bg-emerald-50 font-bold'
                    : 'text-stone-600 hover:text-slate-900 hover:bg-stone-100/70'
                }`
              }
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dashboard</span>
            </NavLink>
          </nav>

          {/* Right Action Icons & Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Private Messages Link */}
            <Link
              to="/messages"
              title="Private Buyer & Seller Messages"
              className="relative p-2.5 rounded-xl border border-stone-200 text-stone-700 hover:text-[#0F382C] hover:bg-stone-50 hover:border-emerald-300 transition-all"
            >
              <MessageSquare className={`w-5 h-5 ${unreadMessagesCount > 0 ? 'text-[#0F382C]' : ''}`} />
              {unreadMessagesCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 bg-amber-500 text-stone-950 text-[11px] font-black rounded-full flex items-center justify-center shadow-xs animate-pulse">
                  {unreadMessagesCount}
                </span>
              )}
            </Link>

            {/* Wishlist Link with dynamic badge */}
            <Link
              to="/wishlist"
              title="My Wishlist"
              className="relative p-2.5 rounded-xl border border-stone-200 text-stone-700 hover:text-rose-600 hover:bg-stone-50 hover:border-rose-300 transition-all"
            >
              <Heart className={`w-5 h-5 ${wishlistCount > 0 ? 'text-rose-500 fill-rose-50' : ''}`} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-xs">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Link with dynamic totalItemCount badge */}
            <Link
              to="/cart"
              title="View Cart"
              className="relative p-2.5 rounded-xl border border-stone-200 text-stone-700 hover:text-[#0F382C] hover:bg-stone-50 hover:border-emerald-300 transition-all"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#0F382C] text-amber-300 text-xs font-bold rounded-full flex items-center justify-center shadow-xs animate-in zoom-in duration-200">
                  {totalItemCount}
                </span>
              )}
            </Link>

            {/* User Profile or Login */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-stone-200 bg-stone-50/70 hover:bg-stone-100 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#0F382C] text-amber-300 font-bold text-xs flex items-center justify-center">
                    {currentUser.name ? currentUser.name.charAt(0) : 'U'}
                  </div>
                  <span className="hidden sm:inline-block text-xs font-bold text-slate-800 max-w-[100px] truncate">
                    {currentUser.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-stone-400 hidden sm:inline-block" />
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-stone-200 p-2 z-50 animate-in fade-in duration-150"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-3 py-2 border-b border-stone-100">
                      <p className="font-bold text-xs text-slate-900 truncate">{currentUser.name}</p>
                      <p className="text-[11px] text-stone-400 truncate">{currentUser.email}</p>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-[#0F382C] transition-colors"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Seller Dashboard</span>
                      </Link>

                      <Link
                        to="/messages"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-[#0F382C] transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Private Messages</span>
                        </span>
                        {unreadMessagesCount > 0 && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-400 text-stone-950 font-bold">
                            {unreadMessagesCount} new
                          </span>
                        )}
                      </Link>

                      <Link
                        to="/sell"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-[#0F382C] transition-colors"
                      >
                        <PlusCircle className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Post a Listing</span>
                      </Link>
                    </div>

                    <div className="pt-1 border-t border-stone-100">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors text-left"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-stone-700 hover:text-[#0F382C] hover:bg-stone-100/70 transition-all border border-stone-200/80"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </Link>
            )}

            {/* Post Listing CTA */}
            <Link
              to="/sell"
              className="hidden lg:flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold bg-[#0F382C] hover:bg-emerald-950 text-white shadow-xs hover:shadow-md transition-all active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Post Listing</span>
            </Link>

            {/* Mobile menu hamburger toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-stone-700 hover:bg-stone-100 border border-stone-200"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-stone-200 px-4 pt-2 pb-6 space-y-2 shadow-lg animate-in slide-in-from-top duration-200">
          
          {isAuthenticated && (
            <div className="p-3 mb-2 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#0F382C] text-amber-300 font-bold text-xs flex items-center justify-center">
                  {currentUser?.name ? currentUser.name.charAt(0) : 'U'}
                </div>
                <div>
                  <p className="font-bold text-xs text-slate-800">{currentUser?.name || 'Student'}</p>
                  <p className="text-[10px] text-stone-400">{currentUser?.email || ''}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="text-xs font-bold text-rose-600 hover:underline"
              >
                Sign Out
              </button>
            </div>
          )}

          <Link
            to="/"
            onClick={closeMobileMenu}
            className="w-full px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-3 text-stone-700 hover:bg-stone-50"
          >
            <HomeIcon className="w-5 h-5 text-emerald-700" />
            <span>Home</span>
          </Link>

          <Link
            to="/explore"
            onClick={closeMobileMenu}
            className="w-full px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-3 text-stone-700 hover:bg-stone-50"
          >
            <Compass className="w-5 h-5 text-emerald-700" />
            <span>Explore Books</span>
          </Link>

          <Link
            to="/sell"
            onClick={closeMobileMenu}
            className="w-full px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-3 text-stone-700 hover:bg-stone-50"
          >
            <PlusCircle className="w-5 h-5 text-emerald-700" />
            <span>Sell Your Books</span>
          </Link>

          <Link
            to="/dashboard"
            onClick={closeMobileMenu}
            className="w-full px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-3 text-stone-700 hover:bg-stone-50"
          >
            <LayoutDashboard className="w-5 h-5 text-emerald-700" />
            <span>Seller Dashboard</span>
          </Link>

          <Link
            to="/messages"
            onClick={closeMobileMenu}
            className="w-full px-4 py-3 rounded-xl text-sm font-semibold flex items-center justify-between text-stone-700 hover:bg-stone-50"
          >
            <span className="flex items-center gap-3">
              <MessageSquare className="w-5 h-5 text-emerald-700" />
              <span>Private Messages</span>
            </span>
            {unreadMessagesCount > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400 text-stone-950 font-bold">
                {unreadMessagesCount} new
              </span>
            )}
          </Link>

          <Link
            to="/wishlist"
            onClick={closeMobileMenu}
            className="w-full px-4 py-3 rounded-xl text-sm font-semibold flex items-center justify-between text-stone-700 hover:bg-stone-50"
          >
            <div className="flex items-center gap-3">
              <Heart className="w-5 h-5 text-rose-600" />
              <span>My Wishlist</span>
            </div>
            {wishlistCount > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            onClick={closeMobileMenu}
            className="w-full px-4 py-3 rounded-xl text-sm font-semibold flex items-center justify-between text-stone-700 hover:bg-stone-50"
          >
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-5 h-5 text-[#0F382C]" />
              <span>Shopping Cart</span>
            </div>
            {totalItemCount > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-[#0F382C] font-bold">
                {totalItemCount}
              </span>
            )}
          </Link>

          <div className="pt-2 border-t border-stone-100 flex flex-col gap-2">
            {!isAuthenticated ? (
              <Link
                to="/login"
                onClick={closeMobileMenu}
                className="w-full text-center py-2.5 rounded-xl text-sm font-semibold border border-stone-200 text-stone-700 hover:bg-stone-50"
              >
                Student Sign In / Register
              </Link>
            ) : null}

            <Link
              to="/sell"
              onClick={closeMobileMenu}
              className="w-full text-center py-2.5 rounded-xl text-sm font-bold bg-[#0F382C] text-white shadow-xs"
            >
              Post a Free Listing
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
