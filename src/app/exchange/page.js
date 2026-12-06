"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Repeat,
  ArrowLeftRight,
  CheckCircle2,
  BookOpen,
  Search,
  User,
  MapPin,
  X,
  Send,
  PlusCircle,
  ExternalLink,
  XCircle,
  Loader2,
  Clock,
} from "lucide-react";
import { booksAPI } from "@/lib/api";
import { useBookContext, normalizeBookRecord } from "@/context/BookContext";
import { BOOK_FALLBACK_IMAGE } from "@/lib/bookImages";

const STATUS_BADGES = {
  pending: "bg-amber-100 text-amber-900 border-amber-200",
  accepted: "bg-sky-100 text-sky-900 border-sky-200",
  completed: "bg-emerald-100 text-emerald-900 border-emerald-200",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
  cancelled: "bg-stone-200 text-stone-700 border-stone-300",
};

export default function ExchangePage() {
  const router = useRouter();
  const {
    currentUser,
    userListings,
    createExchangeRequest,
    exchangeRequests,
    updateExchangeRequestStatus,
    showToast,
  } = useBookContext();

  const [activeTab, setActiveTab] = useState("browse"); // 'browse' | 'requests'
  const [requestDirectionFilter, setRequestDirectionFilter] = useState("all"); // 'all' | 'incoming' | 'outgoing'
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [exchangeBooks, setExchangeBooks] = useState([]);
  const [loadingBooks, setLoadingBooks] = useState(true);

  const [exchangeTargetBook, setExchangeTargetBook] = useState(null);
  const [selectedOfferedBookId, setSelectedOfferedBookId] = useState("");
  const [exchangeMessage, setExchangeMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const currentUserId = currentUser?._id || currentUser?.id;

  const fetchExchangeCatalog = useCallback(async () => {
    setLoadingBooks(true);
    try {
      const params = { availableForExchange: "true", limit: 50, sortBy: "newest" };
      if (selectedCategory !== "all") params.category = selectedCategory;
      if (searchQuery.trim()) params.search = searchQuery.trim();
      const res = await booksAPI.getAll(params);
      const raw = Array.isArray(res?.books) ? res.books : res?.data || [];
      setExchangeBooks(raw.map(normalizeBookRecord).filter(Boolean));
    } catch {
      setExchangeBooks([]);
    } finally {
      setLoadingBooks(false);
    }
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    fetchExchangeCatalog();
  }, [fetchExchangeCatalog]);

  const myActiveOfferBooks = useMemo(() => {
    return (Array.isArray(userListings) ? userListings : []).filter(
      (b) => b.status === "active"
    );
  }, [userListings]);

  const filteredRequests = useMemo(() => {
    const list = Array.isArray(exchangeRequests) ? exchangeRequests : [];
    if (!currentUserId) return [];
    return list.filter((ex) => {
      const reqId = ex.requester?._id || ex.requester;
      const recId = ex.receiver?._id || ex.receiver;
      if (requestDirectionFilter === "incoming") {
        return String(recId) === String(currentUserId);
      }
      if (requestDirectionFilter === "outgoing") {
        return String(reqId) === String(currentUserId);
      }
      return true;
    });
  }, [exchangeRequests, requestDirectionFilter, currentUserId]);

  const handleOpenExchangeModal = (book) => {
    if (!currentUser?.isLoggedIn) {
      showToast("Please sign in to send an exchange request.", "info");
      router.push("/login?redirect=/exchange");
      return;
    }
    const sellerId = book.seller?._id || book.seller?.id || book.seller;
    if (currentUserId && String(sellerId) === String(currentUserId)) {
      showToast("You cannot request an exchange for your own book.", "info");
      return;
    }
    setExchangeTargetBook(book);
    setSelectedOfferedBookId(myActiveOfferBooks[0]?.id || "");
    setExchangeMessage(
      `Hi ${book.seller?.name || "there"}! I saw your exchange listing for "${book.title}". Would you like to swap books on campus?`
    );
  };

  const handleSubmitExchangeRequest = async (e) => {
    e.preventDefault();
    if (!exchangeTargetBook) return;
    setSubmitting(true);
    try {
      const res = await createExchangeRequest({
        requestedBookId: exchangeTargetBook.id,
        offeredBookId: selectedOfferedBookId || undefined,
        message: exchangeMessage,
      });
      if (res?.success) {
        setExchangeTargetBook(null);
        setActiveTab("requests");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (exchangeId, nextStatus) => {
    setBusyId(exchangeId);
    try {
      await updateExchangeRequestStatus(exchangeId, nextStatus);
      await fetchExchangeCatalog();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Banner Section */}
        <div className="bg-gradient-to-r from-[#0F382C] via-[#144436] to-[#0A261E] rounded-3xl p-8 sm:p-10 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-stone-950 text-xs font-bold shadow-xs">
              <Repeat className="w-3.5 h-3.5" />
              <span>₹0 Peer-to-Peer Barter Exchange</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Book-for-Book Exchange Portal
            </h1>
            <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
              Browse textbooks marked open for exchange, propose one of your listed books, and track every swap from pending request to campus handover.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("requests")}
                className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs shadow transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span>My Exchange Requests ({exchangeRequests?.length || 0})</span>
              </button>

              <Link
                href="/sell"
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs backdrop-blur-xs border border-white/20 transition-colors flex items-center gap-1.5"
              >
                <PlusCircle className="w-4 h-4 text-amber-300" />
                <span>Post Book for Exchange</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Top Switcher Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex p-1.5 rounded-2xl bg-white border border-stone-200 shadow-xs gap-1">
            <button
              type="button"
              onClick={() => setActiveTab("browse")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "browse"
                  ? "bg-[#0F382C] text-amber-300 shadow-xs"
                  : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              Browse Exchange Books ({exchangeBooks.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("requests")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "requests"
                  ? "bg-[#0F382C] text-amber-300 shadow-xs"
                  : "text-stone-600 hover:bg-stone-100"
              }`}
            >
              My Exchange Requests ({exchangeRequests?.length || 0})
            </button>
          </div>
        </div>

        {activeTab === "browse" ? (
          <>
            {/* Search & Category Filter */}
            <div className="bg-white p-4 sm:p-5 rounded-3xl border border-stone-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                {[
                  { id: "all", label: "All Subjects" },
                  { id: "Computer Science", label: "Computer Science" },
                  { id: "Engineering", label: "Engineering" },
                  { id: "Programming", label: "Programming" },
                  { id: "Competitive Exams", label: "Competitive Exams" },
                  { id: "Fiction", label: "Fiction" },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                      selectedCategory === cat.id
                        ? "bg-[#0F382C] text-amber-300 shadow-sm"
                        : "bg-stone-100 hover:bg-stone-200 text-stone-700"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72 shrink-0">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search title, author, or ISBN..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-stone-200 bg-stone-50 text-xs focus:outline-none focus:border-[#0F382C]"
                />
              </div>
            </div>

            {loadingBooks ? (
              <div className="py-16 text-center space-y-3">
                <Loader2 className="w-8 h-8 text-[#0F382C] animate-spin mx-auto" />
                <p className="text-xs font-semibold text-stone-500">
                  Loading books available for exchange...
                </p>
              </div>
            ) : exchangeBooks.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 space-y-3">
                <Repeat className="w-12 h-12 text-stone-300 mx-auto" />
                <h3 className="text-lg font-bold text-stone-900">
                  No exchange-enabled books found
                </h3>
                <p className="text-xs text-stone-500 max-w-md mx-auto">
                  List a book with “Allow Direct Book Exchange” enabled or adjust your filters.
                </p>
                <Link
                  href="/sell"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>List Your Book for Exchange</span>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {exchangeBooks.map((book) => {
                  const sellerId = book.seller?._id || book.seller?.id || book.seller;
                  const isOwnBook = Boolean(currentUserId && String(sellerId) === String(currentUserId));
                  return (
                    <div
                      key={book.id}
                      className="bg-white rounded-3xl border border-stone-200/90 shadow-sm hover:shadow-lg transition-all p-5 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-4">
                        <div className="flex gap-4">
                          <Link
                            href={`/books/${book.id}`}
                            className="w-24 h-32 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0"
                          >
                            <img
                              src={book.coverImage}
                              alt={book.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = BOOK_FALLBACK_IMAGE;
                              }}
                            />
                          </Link>

                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                                {book.category}
                              </span>
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                                {book.condition}
                              </span>
                            </div>
                            <Link
                              href={`/books/${book.id}`}
                              className="block font-bold text-sm sm:text-base text-stone-900 hover:text-[#0F382C] line-clamp-2"
                            >
                              {book.title}
                            </Link>
                            <p className="text-xs text-stone-500 truncate">by {book.author}</p>
                            <p className="text-xs font-extrabold text-[#0F382C]">
                              Listed Value: ₹{book.price}
                            </p>
                          </div>
                        </div>

                        <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs">
                          <span className="font-bold text-amber-900 block">
                            Owner’s Wanted Book:
                          </span>
                          <p className="text-amber-800 mt-0.5">
                            {book.exchangeWishlist?.trim() || "Open to relevant syllabus textbook offers"}
                          </p>
                        </div>

                        <div className="flex items-center justify-between text-[11px] text-stone-500">
                          <span className="inline-flex items-center gap-1 truncate">
                            <User className="w-3.5 h-3.5 text-emerald-700" />
                            {book.seller?.name || "Student Seller"}
                          </span>
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="w-3.5 h-3.5 text-amber-600" />
                            {book.meetupLocation || "Campus Library"}
                          </span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-stone-100 flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isOwnBook}
                          onClick={() => handleOpenExchangeModal(book)}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] disabled:bg-stone-200 disabled:text-stone-500 text-amber-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                        >
                          <Repeat className="w-3.5 h-3.5" />
                          <span>{isOwnBook ? "Your Own Book" : "Propose Exchange"}</span>
                        </button>
                        <Link
                          href={`/books/${book.id}`}
                          className="p-2.5 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50"
                          title="View Book Details"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* MY EXCHANGE REQUESTS TAB */
          <div className="space-y-4">
            {!currentUser?.isLoggedIn ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 space-y-3">
                <ArrowLeftRight className="w-10 h-10 text-amber-600 mx-auto" />
                <h3 className="text-lg font-bold text-stone-900">
                  Sign in to view your exchange requests
                </h3>
                <Link
                  href="/login?redirect=/exchange"
                  className="inline-block px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold"
                >
                  Sign In
                </Link>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: "all", label: "All Exchanges" },
                    { id: "incoming", label: "Incoming (Requests for My Books)" },
                    { id: "outgoing", label: "Outgoing (Sent by Me)" },
                  ].map((dir) => (
                    <button
                      key={dir.id}
                      type="button"
                      onClick={() => setRequestDirectionFilter(dir.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        requestDirectionFilter === dir.id
                          ? "bg-[#0F382C] text-amber-300"
                          : "bg-white border border-stone-200 text-stone-600"
                      }`}
                    >
                      {dir.label}
                    </button>
                  ))}
                </div>

                {filteredRequests.length === 0 ? (
                  <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 space-y-3">
                    <Clock className="w-10 h-10 text-stone-300 mx-auto" />
                    <h3 className="text-lg font-bold text-stone-900">
                      No exchange requests in this view
                    </h3>
                    <p className="text-xs text-stone-500">
                      Browse available exchange books to propose a swap!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredRequests.map((ex) => {
                      const reqUserId = ex.requester?._id || ex.requester;
                      const recUserId = ex.receiver?._id || ex.receiver;
                      const isReceiver = String(recUserId) === String(currentUserId);
                      const isRequester = String(reqUserId) === String(currentUserId);
                      const status = (ex.status || "pending").toLowerCase();

                      return (
                        <div
                          key={ex._id}
                          className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/90 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          <div className="space-y-2 flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                                  STATUS_BADGES[status] || STATUS_BADGES.pending
                                }`}
                              >
                                {status}
                              </span>
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                                {isReceiver ? "Incoming Request" : "Outgoing Request"}
                              </span>
                              <span className="text-[11px] text-stone-400">
                                {ex.createdAt
                                  ? new Date(ex.createdAt).toLocaleDateString("en-IN", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })
                                  : ""}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-stone-900">
                              <span>
                                Wants: {ex.requestedBook?.title || "Requested Book"}
                              </span>
                              {ex.offeredBook && (
                                <span className="text-amber-700 font-semibold text-xs">
                                  ⇄ Offering: {ex.offeredBook.title}
                                </span>
                              )}
                            </div>

                            <p className="text-xs text-stone-500">
                              {isReceiver
                                ? `From: ${ex.requester?.name || "Student"}`
                                : `To: ${ex.receiver?.name || "Book Owner"}`}
                              {ex.message ? ` — "${ex.message}"` : ""}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {isReceiver && status === "pending" && (
                              <>
                                <button
                                  type="button"
                                  disabled={busyId === ex._id}
                                  onClick={() => handleStatusChange(ex._id, "accepted")}
                                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Accept</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === ex._id}
                                  onClick={() => handleStatusChange(ex._id, "rejected")}
                                  className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>Reject</span>
                                </button>
                              </>
                            )}

                            {isRequester && status === "pending" && (
                              <button
                                type="button"
                                disabled={busyId === ex._id}
                                onClick={() => handleStatusChange(ex._id, "cancelled")}
                                className="px-3.5 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-bold cursor-pointer disabled:opacity-50"
                              >
                                Cancel Request
                              </button>
                            )}

                            {status === "accepted" && (isReceiver || isRequester) && (
                              <>
                                <button
                                  type="button"
                                  disabled={busyId === ex._id}
                                  onClick={() => handleStatusChange(ex._id, "completed")}
                                  className="px-3.5 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold cursor-pointer disabled:opacity-50"
                                >
                                  Mark Swap Completed
                                </button>
                                <button
                                  type="button"
                                  disabled={busyId === ex._id}
                                  onClick={() => handleStatusChange(ex._id, "cancelled")}
                                  className="px-3 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer disabled:opacity-50"
                                >
                                  Cancel
                                </button>
                              </>
                            )}

                            <Link
                              href={`/exchange/${ex._id}`}
                              className="px-3.5 py-2 rounded-xl border border-stone-200 hover:border-[#0F382C] text-xs font-bold text-[#0F382C] flex items-center gap-1"
                            >
                              <span>Details</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Exchange Request Modal */}
      {exchangeTargetBook && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
          <div
            className="w-full max-w-lg bg-white rounded-3xl border border-stone-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 bg-[#0F382C] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Repeat className="w-5 h-5 text-amber-300" />
                <h3 className="font-bold text-sm sm:text-base">Send Book Exchange Request</h3>
              </div>
              <button
                type="button"
                onClick={() => setExchangeTargetBook(null)}
                className="p-1.5 rounded-full text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitExchangeRequest} className="p-6 space-y-4">
              <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-xs">
                <span className="text-stone-500 block">Requested Book:</span>
                <strong className="text-stone-900 text-sm">{exchangeTargetBook.title}</strong>
                <span className="block text-stone-500 mt-0.5">
                  Owner: {exchangeTargetBook.seller?.name || "Student Owner"}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Select Your Book to Offer in Exchange
                </label>
                <select
                  value={selectedOfferedBookId}
                  onChange={(e) => setSelectedOfferedBookId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                >
                  <option value="">No specific book selected (Negotiate via message)</option>
                  {myActiveOfferBooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} ({b.condition} • ₹{b.price})
                    </option>
                  ))}
                </select>
                {myActiveOfferBooks.length === 0 && (
                  <p className="text-[11px] text-amber-700 mt-1">
                    Tip: You can{" "}
                    <Link href="/sell" className="underline font-bold">
                      list a book
                    </Link>{" "}
                    first to attach it directly to your swap offer.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Optional Message
                </label>
                <textarea
                  rows={3}
                  value={exchangeMessage}
                  onChange={(e) => setExchangeMessage(e.target.value)}
                  placeholder="Propose a campus library meetup time or describe your book..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setExchangeTargetBook(null)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-bold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold shadow cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? "Sending..." : "Send Request"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
