"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Mail,
  Building2,
  GraduationCap,
  Phone,
  CreditCard,
  Edit3,
  Save,
  LogOut,
  ShieldCheck,
  BookOpen,
  Package,
  Repeat,
  MessageSquare,
  LayoutDashboard,
  ExternalLink,
  Sparkles,
  Calendar,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

export default function ProfilePage() {
  const router = useRouter();
  const { currentUser, authLoading, updateProfile, logout, showToast, userListings, orders } =
    useBookContext();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    college: "",
    department: "",
    phone: "",
    upiId: "",
    bio: "",
  });

  const currentUserId = currentUser?._id || currentUser?.id || "";

  // Client-side authentication protection (wait for auth hydration first)
  useEffect(() => {
    if (authLoading) return;
    if (!currentUser || !currentUser.isLoggedIn) {
      showToast("Please sign in to access your student profile.", "info");
      router.push("/login?redirect=/profile");
    } else {
      setIsEditing(false);
      setFormData({
        name: currentUser.name || "",
        email: currentUser.email || "",
        college: currentUser.university || currentUser.college || "",
        department: currentUser.department || "",
        phone: currentUser.phone || "",
        upiId: currentUser.upiId || "",
        bio: currentUser.bio || "",
      });
    }
  }, [authLoading, currentUserId, currentUser, router]);

  if (authLoading || !currentUser || !currentUser.isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center border border-stone-200 shadow-md space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
            <User className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-stone-900">
            {authLoading ? "Loading Profile..." : "Checking Authentication..."}
          </h3>
          <p className="text-xs text-stone-500">
            {authLoading ? "Verifying your active student session..." : "Redirecting to login portal..."}
          </p>
        </div>
      </div>
    );
  }

  // Count strictly authenticated user's own listings and orders
  const userBooks = (Array.isArray(userListings) ? userListings : []).filter(
    (b) => !b.seller || String(b.seller?._id || b.seller?.id || b.seller) === String(currentUserId)
  );

  const userOrders = Array.isArray(orders) ? orders : [];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile(formData);
    setIsEditing(false);
  };

  const handleLogoutClick = async () => {
    if (confirm("Are you sure you want to log out of BookLoop?")) {
      await logout();
      router.push("/login");
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Profile Banner Card */}
        <div className="bg-white rounded-3xl border border-stone-200/90 shadow-md overflow-hidden">
          {/* Top Decorative Header */}
          <div className="h-32 bg-gradient-to-r from-[#0F382C] via-[#164e3e] to-[#0A261E] p-6 flex items-start justify-between relative">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 bg-amber-950/80 px-2.5 py-0.5 rounded border border-amber-600/30">
              Verified Student Profile
            </span>

            <div className="flex items-center gap-2">
              <Link
                href="/seller/dashboard"
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs backdrop-blur-xs flex items-center gap-1.5 transition-colors border border-white/20"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-amber-300" />
                <span>Seller Dashboard</span>
              </Link>

              <button
                type="button"
                onClick={handleLogoutClick}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* User Info Bar */}
          <div className="px-6 sm:px-8 pb-8 pt-0 relative">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 sm:-mt-14 mb-6">
              <div className="flex items-end gap-4">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white p-1 shadow-lg ring-4 ring-white relative shrink-0">
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-full h-full rounded-2xl object-cover"
                  />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white" title="Active Campus Student">
                    <ShieldCheck className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="pt-2 sm:pt-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-xl sm:text-2xl font-black text-stone-900">
                      {currentUser.name}
                    </h1>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                      {currentUser.role || "Verified Student"}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 mt-0.5 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-stone-400" />
                    <span>{currentUser.university || currentUser.college || "Campus University"}</span>
                  </p>
                </div>
              </div>

              {/* Edit Toggle Button */}
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 self-start sm:self-auto ${
                  isEditing
                    ? "bg-stone-200 text-stone-800"
                    : "bg-[#0F382C] text-amber-300 shadow hover:bg-[#154b3a]"
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{isEditing ? "Cancel Editing" : "Edit Profile"}</span>
              </button>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-4 border-y border-stone-100">
              <div className="bg-stone-50 p-3 rounded-2xl text-center">
                <span className="text-xl sm:text-2xl font-black text-[#0F382C]">
                  {userBooks.length}
                </span>
                <span className="block text-[11px] text-stone-500 font-semibold mt-0.5">
                  Books Listed
                </span>
              </div>
              <div className="bg-stone-50 p-3 rounded-2xl text-center">
                <span className="text-xl sm:text-2xl font-black text-emerald-700">
                  {userOrders.length}
                </span>
                <span className="block text-[11px] text-stone-500 font-semibold mt-0.5">
                  Orders Tracked
                </span>
              </div>
              <div className="bg-stone-50 p-3 rounded-2xl text-center">
                <span className="text-xl sm:text-2xl font-black text-amber-600">
                  4.9★
                </span>
                <span className="block text-[11px] text-stone-500 font-semibold mt-0.5">
                  Student Rating
                </span>
              </div>
              <div className="bg-stone-50 p-3 rounded-2xl text-center">
                <span className="text-xl sm:text-2xl font-black text-blue-700">
                  100%
                </span>
                <span className="block text-[11px] text-stone-500 font-semibold mt-0.5">
                  Verified Campus Handover
                </span>
              </div>
            </div>

            {/* Profile Information / Edit Form */}
            <div className="pt-6">
              {isEditing ? (
                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                    <h3 className="text-sm font-bold text-stone-900">
                      Edit Profile Details
                    </h3>
                    <span className="text-[11px] text-stone-400">
                      Changes persist locally in browser storage
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        College Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        College / University
                      </label>
                      <input
                        type="text"
                        name="college"
                        value={formData.college}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Department / Branch
                      </label>
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Contact Phone
                      </label>
                      <input
                        type="text"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="+91 98765 43210"
                        className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        UPI ID for Direct Student Payments
                      </label>
                      <input
                        type="text"
                        name="upiId"
                        value={formData.upiId}
                        onChange={handleInputChange}
                        placeholder="yourname@okhdfcbank"
                        className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        About You / Academic Focus
                      </label>
                      <textarea
                        rows={3}
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChange}
                        placeholder="Share your branch, reading interests, or coursebook swap wishlist..."
                        className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                      />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold hover:bg-stone-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold shadow hover:bg-[#144838] flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-stone-200/80 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                        Academic Details
                      </span>
                      <p className="font-bold text-stone-900 text-sm">{currentUser.name}</p>
                      <p className="text-stone-600">{currentUser.department}</p>
                      <p className="text-stone-600">{currentUser.college}</p>
                      <p className="text-stone-400 text-[11px] mt-1 font-mono">{currentUser.email}</p>
                    </div>

                    <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-stone-200/80 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                        Campus Payment &amp; Contact
                      </span>
                      <p className="text-stone-700">
                        <strong>Phone:</strong> {currentUser.phone || "Not set"}
                      </p>
                      <p className="text-stone-700">
                        <strong>UPI ID:</strong>{" "}
                        <span className="font-mono text-emerald-800 font-bold">
                          {currentUser.upiId || "Not set"}
                        </span>
                      </p>
                      <p className="text-stone-500 text-[11px] pt-1">
                        Payment details are shared exclusively with confirmed campus book meetup partners.
                      </p>
                    </div>

                    <div className="sm:col-span-2 p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                        Student Bio &amp; Reading Wishlist
                      </span>
                      <p className="text-xs text-stone-700 leading-relaxed">
                        {currentUser.bio ||
                          "No bio added yet. Click 'Edit Profile' to introduce yourself to fellow student buyers and sellers."}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Portal Navigation Links */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link
            href="/seller/dashboard"
            className="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs hover:shadow-md transition-all group flex items-start gap-3.5"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#0F382C] text-amber-300 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              <LayoutDashboard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-sm group-hover:text-[#0F382C]">
                Seller Dashboard
              </h3>
              <p className="text-[11px] text-stone-500 mt-0.5">
                List new books, check sales earnings, and fulfill orders.
              </p>
            </div>
          </Link>

          <Link
            href="/orders"
            className="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs hover:shadow-md transition-all group flex items-start gap-3.5"
          >
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-sm group-hover:text-emerald-800">
                Track My Orders
              </h3>
              <p className="text-[11px] text-stone-500 mt-0.5">
                View 5-stage handover timelines and download invoices.
              </p>
            </div>
          </Link>

          <Link
            href="/messages"
            className="p-5 rounded-3xl bg-white border border-stone-200 shadow-xs hover:shadow-md transition-all group flex items-start gap-3.5"
          >
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-sm group-hover:text-amber-800">
                Campus Messages
              </h3>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Chat in real-time with book sellers to arrange meetup spots.
              </p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
