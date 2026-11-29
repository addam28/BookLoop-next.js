"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Repeat,
  ArrowLeftRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  BookOpen,
  MessageSquare,
  Search,
  Filter,
  User,
  MapPin,
  Tag,
  X,
  Send,
  PlusCircle,
  ExternalLink,
  Info,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

export default function ExchangePage() {
  const {
    books,
    currentUser,
    createExchangeRequest,
    exchangeRequests,
    showToast,
  } = useBookContext();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Selected book for which the user wants to initiate an exchange request
  const [exchangeTargetBook, setExchangeTargetBook] = useState(null);

  // Form states for Exchange Request modal
  const [selectedOfferedBookId, setSelectedOfferedBookId] = useState("");
  const [customOfferedTitle, setCustomOfferedTitle] = useState("");
  const [exchangeMessage, setExchangeMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Filter books available for exchange
  const availableExchangeBooks = useMemo(() => {
    if (!books || !Array.isArray(books)) return [];
    return books.filter((b) => {
      // Must be available for exchange
      const isForExchange =
        b.availableForExchange === true || b.listingType === "Exchange";
      if (!isForExchange) return false;

      // Category filter
      if (selectedCategory !== "all") {
        const catKey = b.category?.toLowerCase().replace(/\s+/g, "-");
        if (catKey !== selectedCategory) return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          b.title?.toLowerCase().includes(q) ||
          b.author?.toLowerCase().includes(q) ||
          b.exchangeWishlist?.toLowerCase().includes(q) ||
          b.seller?.name?.toLowerCase().includes(q)
        );
      }

      return true;
    });
  }, [books, selectedCategory, searchQuery]);

  // Books owned / listed by the logged-in user to offer in exchange
  const myListedBooks = useMemo(() => {
    if (!books || !Array.isArray(books)) return [];
    const currentName = currentUser?.name || "Aarav Sharma";
    return books.filter(
      (b) =>
        b.seller?.name?.toLowerCase() === currentName.toLowerCase() ||
        b.seller?.name === "Aarav Sharma"
    );
  }, [books, currentUser]);

  // Handle opening exchange request modal
  const handleOpenExchangeModal = (book) => {
    setExchangeTargetBook(book);
    setSelectedOfferedBookId(myListedBooks[0]?.id || "custom");
    setCustomOfferedTitle("");
    setExchangeMessage(
      `Hi ${book.seller?.name || "there"}! I saw your exchange listing for "${book.title}". Would you like to swap books on campus?`
    );
  };

  // Handle submitting exchange request
  const handleSubmitExchangeRequest = (e) => {
    e.preventDefault();
    if (!exchangeTargetBook) return;

    let offeredBookData = null;

    if (selectedOfferedBookId === "custom") {
      if (!customOfferedTitle.trim()) {
        showToast("Please enter the title of the book you are offering.", "info");
        return;
      }
      offeredBookData = {
        id: `custom-${Date.now()}`,
        title: customOfferedTitle.trim(),
        author: "Academic Reference",
        coverImage:
          "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600",
        condition: "Good",
      };
    } else {
      const found = myListedBooks.find((b) => b.id === selectedOfferedBookId);
      if (found) {
        offeredBookData = {
          id: found.id,
          title: found.title,
          author: found.author,
          coverImage: found.coverImage,
          condition: found.condition || "Like New",
        };
      } else {
        offeredBookData = {
          id: `book-default`,
          title: "Operating System Concepts (10th Ed)",
          author: "Silberschatz, Galvin",
          coverImage:
            "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=600",
          condition: "Like New",
        };
      }
    }

    setSubmitting(true);

    createExchangeRequest({
      requestedBook: exchangeTargetBook,
      offeredBook: offeredBookData,
      message: exchangeMessage,
    });

    setSubmitting(false);
    setExchangeTargetBook(null);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Banner Section */}
        <div className="bg-gradient-to-r from-[#0F382C] via-[#144436] to-[#0A261E] rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-stone-950 text-xs font-bold shadow-xs">
              <Repeat className="w-3.5 h-3.5" />
              <span>₹0 Peer-to-Peer Barter Exchange</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Book-for-Book Exchange Portal
            </h1>
            <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
              Trade your finished semester textbooks with other students on campus without spending cash. See what textbooks other students have and what they want in return!
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/seller/dashboard"
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs shadow transition-colors flex items-center gap-1.5"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>View My Exchange Requests</span>
              </Link>

              <Link
                href="/sell"
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs backdrop-blur-xs border border-white/20 transition-colors flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4 text-amber-300" />
                <span>Post Your Book for Swap</span>
              </Link>
            </div>
          </div>
        </div>

        {/* 3-Step Barter Guide */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              step: "1",
              title: "Check 'Wanted' Wishlist",
              desc: "Every card highlights the exact textbook the student owner wants in exchange.",
            },
            {
              step: "2",
              title: "Send Exchange Request",
              desc: "Select one of your coursebooks to propose an even 1:1 book barter.",
            },
            {
              step: "3",
              title: "Campus Meetup & Swap",
              desc: "Meet at Central Library or Canteen to swap books with zero fees.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="p-4 rounded-2xl bg-white border border-stone-200/90 shadow-xs flex items-start gap-3"
            >
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-900 font-black flex items-center justify-center text-xs shrink-0">
                {item.step}
              </div>
              <div>
                <h4 className="text-xs font-bold text-stone-900">{item.title}</h4>
                <p className="text-[11px] text-stone-500 mt-0.5 leading-snug">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Search & Category Filter Controls */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-stone-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 max-w-full">
            {[
              { id: "all", label: "All Subjects" },
              { id: "computer-science", label: "Computer Science" },
              { id: "engineering", label: "Engineering" },
              { id: "programming", label: "Programming" },
              { id: "competitive-exams", label: "Competitive Exams" },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                  selectedCategory === cat.id
                    ? "bg-[#0F382C] text-amber-300 shadow-sm"
                    : "bg-stone-100 hover:bg-stone-200 text-stone-700"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64 shrink-0">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search swap book or preference..."
              className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white"
            />
          </div>
        </div>

        {/* Book Exchange Grid (Requirements 1, 2, 3) */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-black text-[#0F382C]">
              Books Available for Exchange ({availableExchangeBooks.length})
            </h2>
            <span className="text-xs text-stone-500 font-medium">
              ₹0 Barter Swap Listings
            </span>
          </div>

          {availableExchangeBooks.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm space-y-3">
              <Repeat className="w-12 h-12 text-stone-300 mx-auto" />
              <h3 className="font-bold text-stone-800 text-base">
                No exchange listings match your filter
              </h3>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Be the first to list a textbook for barter and trade with fellow students.
              </p>
              <Link
                href="/sell"
                className="inline-block px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow mt-2"
              >
                List Book for Swap
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableExchangeBooks.map((book) => {
                const ownerName =
                  book.seller?.name || "Student Owner";
                const ownerCollege =
                  book.seller?.college?.split("(")[0] || "Campus Student";
                const exchangePref =
                  book.exchangeWishlist ||
                  book.exchangePreference ||
                  "Open to relevant semester coursebooks";

                return (
                  <div
                    key={book.id}
                    className="bg-white rounded-3xl border border-stone-200/90 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
                  >
                    <div className="p-5 space-y-4">
                      {/* Top Badges: Condition & Free Exchange Pill */}
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          Condition: {book.condition}
                        </span>

                        <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                          <Repeat className="w-3 h-3 text-amber-700" />
                          <span>₹0 Swap</span>
                        </span>
                      </div>

                      {/* Book Cover and Basic Info (Requirement 2) */}
                      <div className="flex items-start gap-4">
                        <div className="w-20 h-28 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0 shadow-2xs group-hover:scale-102 transition-transform">
                          <img
                            src={book.coverImage}
                            alt={book.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.src =
                                "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600";
                            }}
                          />
                        </div>

                        <div className="space-y-1 min-w-0 flex-1">
                          <h3 className="font-bold text-stone-900 text-sm sm:text-base leading-snug line-clamp-2">
                            {book.title}
                          </h3>
                          <p className="text-xs text-stone-500 truncate">
                            by {book.author}
                          </p>

                          {/* Owner Name (Requirement 2) */}
                          <p className="text-xs text-stone-700 pt-0.5">
                            Owner: <strong className="text-stone-900">{ownerName}</strong>
                          </p>
                          <p className="text-[11px] text-stone-400 truncate">
                            {ownerCollege}
                          </p>
                        </div>
                      </div>

                      {/* Exchange Preference Card (Requirement 2) */}
                      <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200/80 space-y-1 text-xs">
                        <span className="font-bold text-amber-900 text-[11px] flex items-center gap-1">
                          <ArrowLeftRight className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          Exchange Preference (Wanted in return):
                        </span>
                        <p className="text-stone-800 font-semibold leading-snug">
                          "{exchangePref}"
                        </p>
                      </div>
                    </div>

                    {/* Bottom Action: Exchange Request Button (Requirement 3) */}
                    <div className="p-4 bg-stone-50/70 border-t border-stone-100 grid grid-cols-2 gap-2">
                      <Link
                        href={`/books/${book.id}`}
                        className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl border border-stone-200 text-stone-700 hover:bg-white text-xs font-bold transition-colors"
                      >
                        <span>View Details</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleOpenExchangeModal(book)}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0F382C] hover:bg-[#144838] active:scale-[0.98] text-amber-300 text-xs font-bold shadow-md transition-all"
                      >
                        <Repeat className="w-3.5 h-3.5 text-amber-400" />
                        <span>Exchange Request</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          EXCHANGE REQUEST MODAL FORM (Requirement 4)
         ========================================================================= */}
      {exchangeTargetBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 bg-gradient-to-r from-[#0F382C] to-[#154b3b] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-400 text-stone-950 font-bold flex items-center justify-center text-xs shadow">
                  <Repeat className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm sm:text-base">Propose Book Exchange</h3>
                  <p className="text-[11px] text-stone-200">
                    Trade directly with {exchangeTargetBook.seller?.name || "Student"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setExchangeTargetBook(null)}
                className="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSubmitExchangeRequest} className="p-6 space-y-4 overflow-y-auto">
              {/* Target Book Summary */}
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 flex items-center gap-3">
                <img
                  src={exchangeTargetBook.coverImage}
                  alt={exchangeTargetBook.title}
                  className="w-12 h-16 rounded-lg object-cover border border-stone-200 shrink-0"
                />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-amber-800 block">
                    You Are Requesting:
                  </span>
                  <h4 className="font-bold text-stone-900 text-xs truncate">
                    {exchangeTargetBook.title}
                  </h4>
                  <p className="text-[11px] text-stone-500 truncate">
                    Owner Wanted: "{exchangeTargetBook.exchangeWishlist || "Open for relevant course books"}"
                  </p>
                </div>
              </div>

              {/* Select One of User's Listed Books to Offer (Requirement 4) */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700">
                  Select Book to Offer in Exchange <span className="text-rose-500">*</span>
                </label>

                <select
                  value={selectedOfferedBookId}
                  onChange={(e) => setSelectedOfferedBookId(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white text-stone-900 font-medium cursor-pointer"
                >
                  {myListedBooks.length > 0 && (
                    <optgroup label="From Your Active Listings">
                      {myListedBooks.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.title} ({b.condition || "Like New"})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  <option value="custom">Other Textbook (Specify Title below)</option>
                </select>
              </div>

              {/* Custom Title Input if custom is chosen */}
              {selectedOfferedBookId === "custom" && (
                <div className="space-y-1 animate-in fade-in duration-150">
                  <label className="block text-xs font-bold text-stone-700">
                    Book Title You are Offering <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={customOfferedTitle}
                    onChange={(e) => setCustomOfferedTitle(e.target.value)}
                    placeholder="e.g. Computer Networks (5th Ed by Tanenbaum)"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                  />
                </div>
              )}

              {/* Optional Message Field (Requirement 4) */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-stone-700">
                  Optional Message &amp; Meetup Proposal
                </label>
                <textarea
                  rows={3}
                  value={exchangeMessage}
                  onChange={(e) => setExchangeMessage(e.target.value)}
                  placeholder="Propose a campus meetup time and location (e.g. Central Library lawn after classes)..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                />
              </div>

              {/* Free Handover Reminder */}
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2">
                <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  This exchange is 100% free of charge. Once the owner accepts your request, you can inspect each other's books and swap them on campus.
                </span>
              </div>

              {/* Form Actions */}
              <div className="pt-2 border-t border-stone-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setExchangeTargetBook(null)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold hover:bg-stone-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#0F382C] hover:bg-[#144838] active:scale-[0.98] text-amber-300 text-xs font-bold shadow-md flex items-center gap-1.5 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? "Sending..." : "Submit Exchange Request"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
