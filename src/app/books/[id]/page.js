"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Repeat,
  CheckCircle2,
  MapPin,
  Star,
  User,
  Barcode,
  ShieldCheck,
  MessageSquare,
  Share2,
  BookOpen,
  X,
  CreditCard,
  Building2,
  AlertCircle,
  Loader2,
  Edit3,
  Trash2,
  Send,
  Images,
  ExternalLink,
} from "lucide-react";
import { booksAPI, reviewsAPI } from "@/lib/api";
import { useBookContext, normalizeBookRecord } from "@/context/BookContext";
import BookCard from "@/components/BookCard";
import { BOOK_FALLBACK_IMAGE } from "@/lib/bookImages";

function StarRow({ value, size = "w-4 h-4", interactive = false, onSelect }) {
  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onSelect?.(star)}
            className={`${
              interactive ? "cursor-pointer hover:scale-110 transition-transform p-0.5" : "cursor-default"
            }`}
            aria-label={interactive ? `Rate ${star} stars` : undefined}
          >
            <Star
              className={`${size} ${
                filled ? "fill-amber-400 text-amber-400" : "text-stone-300 dark:text-slate-600"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params?.id;

  const {
    addToCart,
    toggleWishlist,
    isWishlisted,
    showToast,
    createOrder,
    createExchangeRequest,
    userListings,
    currentUser,
  } = useBookContext();

  const [book, setBook] = useState(null);
  const [relatedBooks, setRelatedBooks] = useState([]);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [buyingNow, setBuyingNow] = useState(false);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [ratingSummary, setRatingSummary] = useState({
    averageRating: 0,
    reviewCount: 0,
    distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
  });
  const [eligibility, setEligibility] = useState({
    hasCompletedOrder: false,
    alreadyReviewed: false,
    canReview: false,
    existingReview: null,
  });
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Quick Exchange Modal state
  const [isExchangeModalOpen, setIsExchangeModalOpen] = useState(false);
  const [offeredBookId, setOfferedBookId] = useState("");
  const [exchangeMessage, setExchangeMessage] = useState("");
  const [submittingExchange, setSubmittingExchange] = useState(false);

  const loadBookDetails = useCallback(async () => {
    if (!bookId) return;
    setLoading(true);
    setError(null);
    try {
      const [bookRes, reviewsRes] = await Promise.all([
        booksAPI.getById(bookId),
        reviewsAPI.getForBook(bookId).catch(() => null),
      ]);

      const rawBook = bookRes?.book || bookRes?.data;
      if (!rawBook) {
        setError("Book listing not found.");
        setBook(null);
        return;
      }

      const normalized = normalizeBookRecord(rawBook);
      setBook(normalized);
      setSelectedImageIdx(0);
      setRelatedBooks(
        Array.isArray(bookRes?.relatedBooks)
          ? bookRes.relatedBooks.map(normalizeBookRecord).filter(Boolean)
          : []
      );

      if (reviewsRes) {
        setReviews(Array.isArray(reviewsRes.reviews) ? reviewsRes.reviews : []);
        if (reviewsRes.summary) setRatingSummary(reviewsRes.summary);
      }
    } catch (err) {
      setError(err.message || "Failed to load book details.");
      setBook(null);
    } finally {
      setLoading(false);
    }
  }, [bookId]);

  const loadEligibility = useCallback(async () => {
    if (!bookId || !currentUser?.isLoggedIn) {
      setEligibility({
        hasCompletedOrder: false,
        alreadyReviewed: false,
        canReview: false,
        existingReview: null,
      });
      return;
    }
    try {
      const res = await reviewsAPI.checkEligibility(bookId);
      setEligibility({
        hasCompletedOrder: Boolean(res?.hasCompletedOrder),
        alreadyReviewed: Boolean(res?.alreadyReviewed),
        canReview: Boolean(res?.canReview),
        existingReview: res?.existingReview || null,
      });
    } catch {
      // ignore eligibility fetch failure
    }
  }, [bookId, currentUser?.isLoggedIn]);

  useEffect(() => {
    loadBookDetails();
  }, [loadBookDetails]);

  useEffect(() => {
    loadEligibility();
  }, [loadEligibility]);

  if (loading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-9 h-9 text-[#0F382C] animate-spin" />
        <p className="text-xs font-semibold text-stone-500">Loading book details...</p>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
          <BookOpen className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-stone-900">Book Not Found</h1>
        <p className="text-sm text-stone-500 max-w-md mx-auto">
          {error || "The requested book listing might have been exchanged or removed by the seller."}
        </p>
        <Link
          href="/books"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Books</span>
        </Link>
      </div>
    );
  }

  const galleryImages = book.images?.length > 0 ? book.images : [book.coverImage];
  const activeImage = galleryImages[selectedImageIdx] || book.coverImage;
  const isSold = book.status === "sold";
  const currentUserId = currentUser?._id || currentUser?.id;
  const sellerId = book.seller?._id || book.seller?.id || book.seller;
  const isOwner = Boolean(currentUserId && sellerId && String(currentUserId) === String(sellerId));
  const wishlisted = isWishlisted(book.id);

  const myActiveOfferBooks = (Array.isArray(userListings) ? userListings : []).filter(
    (b) => b.status === "active" && (b._id || b.id) !== book.id
  );

  const conditionStyles = {
    New: {
      bg: "bg-teal-50 text-teal-800 border-teal-300",
      dot: "bg-teal-500",
      description: "Brand new unopened copy with crisp pages and untouched binding.",
    },
    "Like New": {
      bg: "bg-emerald-50 text-emerald-800 border-emerald-300",
      dot: "bg-emerald-500",
      description: "Pristine cover, clean crisp pages without pen/pencil marks or moisture damage.",
    },
    Good: {
      bg: "bg-amber-50 text-amber-900 border-amber-300",
      dot: "bg-amber-500",
      description: "Intact spine and complete chapters. May contain light study highlights or notes.",
    },
    Acceptable: {
      bg: "bg-sky-50 text-sky-800 border-sky-300",
      dot: "bg-sky-500",
      description: "Readable condition with spine creasing; all syllabus chapters fully intact.",
    },
  };
  const conditionInfo = conditionStyles[book.condition] || conditionStyles.Good;

  const handleBuyNow = async () => {
    if (isSold || isOwner) return;
    setBuyingNow(true);
    try {
      const res = await createOrder(book.id, book.meetupLocation);
      if (res?.success && res.order?.id) {
        router.push(`/orders/${res.order.id}`);
      }
    } finally {
      setBuyingNow(false);
    }
  };

  const handleOpenExchange = () => {
    setOfferedBookId(myActiveOfferBooks[0]?.id || "");
    setExchangeMessage(
      `Hi ${book.seller?.name || "there"}! I would like to exchange for "${book.title}".`
    );
    setIsExchangeModalOpen(true);
  };

  const handleSubmitExchange = async (e) => {
    e.preventDefault();
    setSubmittingExchange(true);
    try {
      const res = await createExchangeRequest({
        requestedBookId: book.id,
        offeredBookId: offeredBookId || undefined,
        message: exchangeMessage,
      });
      if (res?.success) {
        setIsExchangeModalOpen(false);
        if (res.exchange?._id) {
          router.push(`/exchange/${res.exchange._id}`);
        }
      }
    } finally {
      setSubmittingExchange(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim() || reviewComment.trim().length < 3) {
      showToast("Please write at least 3 characters for your review.", "info");
      return;
    }

    setSubmittingReview(true);
    try {
      if (editingReviewId) {
        await reviewsAPI.update(editingReviewId, {
          rating: reviewRating,
          comment: reviewComment.trim(),
        });
        showToast("Your review has been updated!", "success");
      } else {
        await reviewsAPI.create({
          bookId: book.id,
          rating: reviewRating,
          comment: reviewComment.trim(),
        });
        showToast("Thank you for reviewing this book!", "success");
      }
      setEditingReviewId(null);
      setReviewComment("");
      setReviewRating(5);
      await Promise.all([loadBookDetails(), loadEligibility()]);
    } catch (err) {
      showToast(err.message || "Could not submit review", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleStartEditReview = (rev) => {
    setEditingReviewId(rev._id);
    setReviewRating(rev.rating);
    setReviewComment(rev.comment);
  };

  const handleDeleteReview = async (revId) => {
    try {
      await reviewsAPI.delete(revId);
      showToast("Review deleted.", "info");
      if (editingReviewId === revId) {
        setEditingReviewId(null);
        setReviewComment("");
        setReviewRating(5);
      }
      await Promise.all([loadBookDetails(), loadEligibility()]);
    } catch (err) {
      showToast(err.message || "Failed to delete review", "error");
    }
  };

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast("Book listing link copied to clipboard!", "success");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-stone-500 flex-wrap">
        <Link href="/" className="hover:text-stone-900 transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/books" className="hover:text-stone-900 transition-colors">
          Books
        </Link>
        <span>/</span>
        <Link
          href={`/books?cat=${encodeURIComponent(book.category || "")}`}
          className="text-amber-800 font-semibold hover:underline"
        >
          {book.category}
        </Link>
        <span>/</span>
        <span className="text-stone-900 font-semibold truncate max-w-[220px] sm:max-w-xs">
          {book.title}
        </span>
      </nav>

      {/* Sold / Unavailable Warning Banner */}
      {isSold && (
        <div className="p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
            <div>
              <h2 className="text-sm font-extrabold text-rose-900">
                This Book Is Already Sold / Unavailable
              </h2>
              <p className="text-xs text-rose-700">
                Purchasing, cart addition, and exchange proposals are disabled for sold listings.
              </p>
            </div>
          </div>
          <Link
            href={`/books?cat=${encodeURIComponent(book.category || "")}`}
            className="px-4 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold shrink-0 self-start sm:self-auto"
          >
            Browse Similar Books
          </Link>
        </div>
      )}

      {/* Main Details Container */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/90 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* LEFT: Multi-image Gallery */}
        <div className="lg:col-span-5 flex flex-col items-center w-full space-y-4">
          <div className="relative w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden shadow-xl border-4 border-stone-100 bg-stone-100 group">
            <div className="absolute top-0 bottom-0 left-0 w-4 bg-gradient-to-r from-stone-900/40 via-stone-900/10 to-transparent z-10 pointer-events-none" />

            <img
              src={activeImage}
              alt={book.title}
              className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                isSold ? "grayscale-[40%] opacity-80" : ""
              }`}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = BOOK_FALLBACK_IMAGE;
              }}
            />

            {/* Status & Condition Badges */}
            <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-md shadow-xs ${conditionInfo.bg}`}
              >
                <span className={`w-2 h-2 rounded-full ${conditionInfo.dot}`} />
                {book.condition}
              </span>

              {isSold ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-600 text-white shadow-xs">
                  Sold / Unavailable
                </span>
              ) : (
                book.availableForExchange && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#0F382C] text-amber-300 shadow-xs">
                    <Repeat className="w-3.5 h-3.5" /> Open for Exchange
                  </span>
                )
              )}
            </div>

            {/* Wishlist Toggle */}
            <button
              type="button"
              onClick={() => toggleWishlist(book)}
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              className={`absolute top-4 right-4 z-20 p-2.5 rounded-full backdrop-blur-md shadow-md transition-all cursor-pointer ${
                wishlisted
                  ? "bg-rose-50 text-rose-600 scale-110"
                  : "bg-white/90 text-stone-400 hover:text-rose-500 hover:bg-white"
              }`}
            >
              <Heart
                className={`w-5 h-5 ${wishlisted ? "fill-rose-500 stroke-rose-500" : ""}`}
              />
            </button>
          </div>

          {/* Gallery Thumbnails */}
          {galleryImages.length > 1 && (
            <div className="w-full max-w-sm space-y-1.5">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-stone-500">
                <Images className="w-3.5 h-3.5 text-amber-600" />
                <span>Book Photos ({galleryImages.length})</span>
              </div>
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setSelectedImageIdx(idx)}
                    className={`w-16 h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                      selectedImageIdx === idx
                        ? "border-[#0F382C] ring-2 ring-amber-400/50 scale-105"
                        : "border-stone-200 opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${book.title} view ${idx + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = BOOK_FALLBACK_IMAGE;
                      }}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Inspection Info Box */}
          <div className="w-full max-w-sm p-4 rounded-2xl bg-stone-50 border border-stone-200/80 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-stone-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Campus Handover Guarantee</span>
            </div>
            <p className="text-stone-600 leading-relaxed">{conditionInfo.description}</p>
          </div>
        </div>

        {/* RIGHT: Metadata, Description, Seller Card, Purchase & Exchange */}
        <div className="lg:col-span-7 flex flex-col space-y-6 w-full">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md">
                  {book.category}
                </span>
                {book.edition && (
                  <span className="text-xs font-semibold text-stone-600 bg-stone-100 px-2.5 py-1 rounded-md">
                    {book.edition}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 leading-tight">
                {book.title}
              </h1>

              <p className="text-sm sm:text-base text-stone-600">
                by <strong className="text-stone-900">{book.author}</strong>
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-stone-500">
                <div className="flex items-center gap-1.5">
                  <StarRow value={ratingSummary.averageRating || book.averageRating || 0} />
                  <span className="font-bold text-stone-800">
                    {(ratingSummary.averageRating || 0).toFixed(1)}
                  </span>
                  <span>
                    ({ratingSummary.reviewCount}{" "}
                    {ratingSummary.reviewCount === 1 ? "review" : "reviews"})
                  </span>
                </div>
                {book.isbn && (
                  <span className="inline-flex items-center gap-1 font-mono bg-stone-100 px-2 py-0.5 rounded">
                    <Barcode className="w-3.5 h-3.5 text-stone-400" />
                    ISBN: {book.isbn}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="p-2.5 rounded-xl border border-stone-200 text-stone-500 hover:text-stone-900 hover:bg-stone-50 transition-colors cursor-pointer shrink-0"
              title="Share listing"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {/* Pricing Box */}
          <div className="p-5 rounded-2xl bg-[#FAF8F4] border border-stone-200/80 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-black text-[#0F382C]">
                  ₹{book.price}
                </span>
                {book.originalPrice > book.price && (
                  <>
                    <span className="text-base text-stone-400 line-through">
                      ₹{book.originalPrice}
                    </span>
                    <span className="text-xs font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                      {book.discount}
                    </span>
                  </>
                )}
              </div>
              <p className="text-xs text-stone-500 mt-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-600" />
                <span>Meetup spot: {book.meetupLocation || "Central University Library"}</span>
              </p>
            </div>

            {book.availableForExchange && (
              <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-xs max-w-xs">
                <span className="font-bold text-amber-900 flex items-center gap-1.5">
                  <Repeat className="w-3.5 h-3.5" /> Barter Swap Available
                </span>
                {book.exchangeWishlist && (
                  <p className="text-[11px] text-amber-800 mt-0.5">
                    Looking for: <strong>{book.exchangeWishlist}</strong>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Detailed Seller Description */}
          <div className="space-y-2">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-stone-700">
              Seller Description & Notes
            </h2>
            <p className="text-sm text-stone-700 leading-relaxed whitespace-pre-line bg-stone-50 p-4 rounded-2xl border border-stone-200/70">
              {book.description?.trim() || "No extra notes provided by the seller. Standard campus inspection applies before payment."}
            </p>
          </div>

          {/* Primary Action Buttons */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isSold || isOwner || buyingNow}
                onClick={handleBuyNow}
                className="w-full py-3.5 px-5 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] disabled:bg-stone-300 disabled:text-stone-500 text-amber-300 font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                <CreditCard className="w-4 h-4" />
                <span>
                  {isSold
                    ? "Already Sold"
                    : isOwner
                    ? "Your Own Listing"
                    : buyingNow
                    ? "Placing Order..."
                    : "Buy Now"}
                </span>
              </button>

              <button
                type="button"
                disabled={isSold || isOwner}
                onClick={() => addToCart(book)}
                className="w-full py-3.5 px-5 rounded-xl border-2 border-[#0F382C] text-[#0F382C] hover:bg-emerald-50 disabled:border-stone-200 disabled:text-stone-400 font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{isSold ? "Unavailable" : "Add to Cart"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {book.availableForExchange && !isSold && !isOwner && (
                <button
                  type="button"
                  onClick={handleOpenExchange}
                  className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs sm:text-sm shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Repeat className="w-4 h-4" />
                  <span>Request Book Exchange</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => toggleWishlist(book)}
                className={`w-full py-3 px-4 rounded-xl border font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                  wishlisted
                    ? "bg-rose-50 border-rose-200 text-rose-700"
                    : "border-stone-200 text-stone-700 hover:bg-stone-50"
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
                <span>{wishlisted ? "Saved in Wishlist" : "Add to Wishlist"}</span>
              </button>
            </div>
          </div>

          {/* Seller Profile Card */}
          {book.seller && (
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src={
                    book.seller.avatar ||
                    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
                  }
                  alt={book.seller.name}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-[#0F382C]/25 shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-stone-900">
                      {book.seller.name || "Campus Seller"}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Student Seller
                    </span>
                  </div>
                  <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-0.5">
                    <Building2 className="w-3.5 h-3.5 text-stone-400" />
                    <span>
                      {book.seller.university || "Campus"}
                      {book.seller.department ? ` • ${book.seller.department}` : ""}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {sellerId && (
                  <Link
                    href={`/seller/${sellerId}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 hover:border-[#0F382C] text-xs font-bold text-[#0F382C] transition-colors"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Seller Profile</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                )}
                {!isOwner && (
                  <Link
                    href={`/messages?bookId=${book.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Message Seller</span>
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          BOOK RATINGS & WRITTEN REVIEWS (Feature 6)
         ========================================================================= */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md">
              Verified Student Feedback
            </span>
            <h2 className="text-2xl font-extrabold text-[#0F382C] mt-2">
              Ratings &amp; Written Reviews
            </h2>
          </div>

          <div className="flex items-center gap-4 bg-stone-50 px-5 py-3 rounded-2xl border border-stone-200">
            <div className="text-center">
              <span className="block text-3xl font-black text-[#0F382C]">
                {(ratingSummary.averageRating || 0).toFixed(1)}
              </span>
              <span className="text-[11px] text-stone-500 font-semibold">out of 5.0</span>
            </div>
            <div className="border-l border-stone-200 pl-4 space-y-1">
              <StarRow value={ratingSummary.averageRating || 0} />
              <p className="text-xs font-bold text-stone-700">
                {ratingSummary.reviewCount}{" "}
                {ratingSummary.reviewCount === 1 ? "Verified Review" : "Verified Reviews"}
              </p>
            </div>
          </div>
        </div>

        {/* Review Submission / Eligibility Gate */}
        {!currentUser?.isLoggedIn ? (
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs flex items-center justify-between gap-3">
            <span className="text-stone-600">
              Sign in as a verified buyer of this book to leave a rating and review.
            </span>
            <Link
              href={`/login?redirect=/books/${book.id}`}
              className="px-4 py-2 rounded-xl bg-[#0F382C] text-amber-300 font-bold shrink-0"
            >
              Sign In
            </Link>
          </div>
        ) : eligibility.canReview || editingReviewId ? (
          <form
            onSubmit={handleReviewSubmit}
            className="p-5 rounded-2xl bg-[#FAF8F4] border border-stone-200 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-stone-900">
                {editingReviewId ? "Edit Your Review" : "Write a Verified Buyer Review"}
              </h3>
              {editingReviewId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingReviewId(null);
                    setReviewComment("");
                    setReviewRating(5);
                  }}
                  className="text-xs font-bold text-stone-500 hover:text-stone-900"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5">
                Your Rating ({reviewRating} / 5 Stars)
              </label>
              <StarRow
                value={reviewRating}
                size="w-6 h-6"
                interactive
                onSelect={(val) => setReviewRating(val)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Review Comment
              </label>
              <textarea
                rows={3}
                required
                minLength={3}
                maxLength={1500}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share details about the book's condition, edition accuracy, and campus handover..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] text-amber-300 font-bold text-xs shadow cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {submittingReview
                  ? "Saving..."
                  : editingReviewId
                  ? "Save Review Changes"
                  : "Submit Verified Review"}
              </span>
            </button>
          </form>
        ) : eligibility.alreadyReviewed ? (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>You have already submitted a verified review for this book. You can edit or delete it below.</span>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-600 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Verified Buyers Only:</strong> Only students with a <strong>Completed</strong> order containing this book can submit a review.
            </span>
          </div>
        )}

        {/* Individual Reviews List */}
        {reviews.length === 0 ? (
          <div className="py-8 text-center text-stone-500 text-xs sm:text-sm">
            No written reviews yet for this book.
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((rev) => {
              const isMyReview =
                currentUserId && String(rev.user?._id || rev.user) === String(currentUserId);
              const revDate = rev.createdAt
                ? new Date(rev.createdAt).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })
                : "";
              return (
                <div
                  key={rev._id}
                  className="p-4 sm:p-5 rounded-2xl bg-stone-50 border border-stone-200/80 space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <img
                        src={
                          rev.user?.avatar ||
                          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
                        }
                        alt={rev.user?.name || "Reviewer"}
                        className="w-9 h-9 rounded-full object-cover"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs sm:text-sm text-stone-900">
                            {rev.user?.name || "Verified Student"}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            Verified Purchase
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500">
                          {rev.user?.university || "Campus Member"} • {revDate}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <StarRow value={rev.rating} size="w-3.5 h-3.5" />
                      {isMyReview && (
                        <div className="flex items-center gap-1 ml-2">
                          <button
                            type="button"
                            onClick={() => handleStartEditReview(rev)}
                            className="p-1.5 rounded-lg border border-stone-200 bg-white text-stone-600 hover:text-[#0F382C] cursor-pointer"
                            title="Edit review"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(rev._id)}
                            className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                            title="Delete review"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed pl-12">
                    {rev.comment}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Related Books Section */}
      {relatedBooks.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F382C]">
              Similar Books in {book.category}
            </h2>
            <Link
              href={`/books?cat=${encodeURIComponent(book.category || "")}`}
              className="text-xs font-bold text-[#0F382C] hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedBooks.map((rel) => (
              <BookCard key={rel.id} book={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Inline Book Exchange Request Modal */}
      {isExchangeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
          <div
            className="w-full max-w-lg bg-white rounded-3xl border border-stone-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 bg-[#0F382C] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Repeat className="w-5 h-5 text-amber-300" />
                <h3 className="font-bold text-sm sm:text-base">Propose Book Exchange</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsExchangeModalOpen(false)}
                className="p-1.5 rounded-full text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitExchange} className="p-6 space-y-4">
              <div className="p-3 rounded-2xl bg-stone-50 border border-stone-200 text-xs">
                <span className="text-stone-500 block">Requesting Book:</span>
                <strong className="text-stone-900">{book.title}</strong>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Select Your Book to Offer (Optional)
                </label>
                <select
                  value={offeredBookId}
                  onChange={(e) => setOfferedBookId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                >
                  <option value="">No listed book selected (Propose via message)</option>
                  {myActiveOfferBooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} ({b.condition} • ₹{b.price})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Message to {book.seller?.name || "Owner"}
                </label>
                <textarea
                  rows={3}
                  value={exchangeMessage}
                  onChange={(e) => setExchangeMessage(e.target.value)}
                  placeholder="Describe the book you're offering and preferred campus meetup time..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsExchangeModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-bold text-stone-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingExchange}
                  className="px-5 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold shadow cursor-pointer disabled:opacity-60"
                >
                  {submittingExchange ? "Sending..." : "Send Exchange Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
