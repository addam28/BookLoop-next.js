"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  X,
  Star,
  MapPin,
  Repeat,
  ShoppingCart,
  Heart,
  ShieldCheck,
  User,
  GraduationCap,
  Sparkles,
  BookMarked,
  CheckCircle2,
  Share2,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import { BOOK_FALLBACK_IMAGE } from "@/lib/bookImages";

export default function QuickViewModal() {
  const router = useRouter();
  const {
    quickViewBook,
    setQuickViewBook,
    addToCart,
    toggleWishlist,
    isWishlisted,
    showToast,
    addOrder,
  } = useBookContext();

  if (!quickViewBook) return null;

  const wishlisted = isWishlisted(quickViewBook.id);

  const handleBuyNow = () => {
    if (addOrder) {
      const newOrd = addOrder({
        bookId: quickViewBook.id,
        title: quickViewBook.title,
        author: quickViewBook.author,
        coverImage: quickViewBook.coverImage,
        sellerName: quickViewBook.seller?.name || "Campus Student Seller",
        sellerCollege: quickViewBook.seller?.college || "Delhi Technological University (DTU)",
        sellerDept: quickViewBook.seller?.department || "Campus",
        price: quickViewBook.price,
        originalPrice: quickViewBook.originalPrice,
        meetupLocation: quickViewBook.seller?.meetupLocation || "Central Library Fountain",
      });
      setQuickViewBook(null);
      router.push(`/orders/${newOrd.id}`);
    } else {
      addToCart(quickViewBook);
      setQuickViewBook(null);
      router.push("/cart");
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: quickViewBook.title,
        text: `Check out ${quickViewBook.title} on BookLoop for ₹${quickViewBook.price}!`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast("Book link copied to clipboard!", "success");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100 bg-[#FAF8F4]">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md">
              {quickViewBook.category}
            </span>
            <span className="text-xs text-stone-500 font-medium">
              ISBN: {quickViewBook.isbn}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
              title="Share book"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setQuickViewBook(null)}
              className="p-2 rounded-full text-stone-400 hover:text-stone-900 hover:bg-stone-200/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left Column: Image and badges */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div className="relative w-full aspect-[3/4] max-w-[240px] rounded-xl overflow-hidden shadow-xl border border-stone-200 bg-stone-100">
              <div className="absolute top-0 bottom-0 left-0 w-3 bg-gradient-to-r from-stone-900/40 via-stone-900/10 to-transparent z-10 pointer-events-none" />
              <img
                src={quickViewBook.coverImage}
                alt={quickViewBook.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = BOOK_FALLBACK_IMAGE;
                }}
              />
              <div className="absolute top-3 left-3 z-20">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#0F382C] text-amber-300 shadow">
                  {quickViewBook.condition}
                </span>
              </div>
            </div>

            {/* Condition verification note */}
            <div className="mt-4 p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-xs text-emerald-900 w-full max-w-[260px] space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Condition Verified</span>
              </div>
              <p className="text-[11px] text-emerald-800/80 leading-tight">
                All pages intact, binding solid. Zero major moisture or binding tears.
              </p>
            </div>
          </div>

          {/* Right Column: Details */}
          <div className="md:col-span-7 flex flex-col justify-between">
            <div>
              {/* Title and Author */}
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900 leading-tight mb-1">
                {quickViewBook.title}
              </h2>
              <p className="text-sm text-stone-600 mb-3">
                by{" "}
                <span className="font-semibold text-stone-800">
                  {quickViewBook.author}
                </span>{" "}
                •{" "}
                <span className="text-stone-500 font-medium">
                  {quickViewBook.edition}
                </span>
              </p>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center gap-1 text-xs font-bold text-stone-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  <span>{quickViewBook.rating}</span>
                </div>
                <span className="text-xs text-stone-500">
                  ({quickViewBook.reviewCount} student ratings)
                </span>
                <span className="text-stone-300">•</span>
                <span className="text-xs font-medium text-emerald-700">
                  {quickViewBook.semester}
                </span>
              </div>

              {/* Price block */}
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 mb-4">
                <div className="flex items-baseline gap-3 mb-1">
                  <span className="text-3xl font-extrabold text-[#0F382C]">
                    ₹{quickViewBook.price}
                  </span>
                  <span className="text-sm text-stone-400 line-through">
                    ₹{quickViewBook.originalPrice}
                  </span>
                  <span className="text-xs font-extrabold text-amber-800 bg-amber-200/80 px-2 py-0.5 rounded-full">
                    {quickViewBook.discount}
                  </span>
                </div>
                <p className="text-xs text-stone-500">
                  You save ₹{quickViewBook.originalPrice - quickViewBook.price}{" "}
                  compared to brand new bookstore retail!
                </p>
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mb-4">
                {quickViewBook.description}
              </p>

              {/* Exchange info banner if available */}
              {quickViewBook.availableForExchange && (
                <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200/80 text-xs text-amber-950 mb-4 flex items-start gap-2.5">
                  <Repeat className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-amber-900">
                      Open for Direct Book Exchange:
                    </span>
                    <span className="text-stone-700">
                      Preferred swap:{" "}
                      <span className="font-semibold text-stone-900">
                        {quickViewBook.exchangeWishlist}
                      </span>
                    </span>
                  </div>
                </div>
              )}

              {/* Seller details card */}
              <div className="p-3.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-xs space-y-2 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#0F382C] text-amber-300 font-bold flex items-center justify-center text-xs">
                      {quickViewBook?.seller?.name ? quickViewBook.seller.name.charAt(0) : "S"}
                    </div>
                    <div>
                      <p className="font-bold text-stone-900 leading-none">
                        {quickViewBook?.seller?.name || "Campus Seller"}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {quickViewBook?.seller?.department || quickViewBook?.seller?.university || "Campus Department"}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                    ★ {quickViewBook?.seller?.rating || "4.8"} ({quickViewBook?.seller?.dealsCompleted || "12"} deals)
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-stone-600 pt-1 border-t border-stone-200/60">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span className="text-[11px]">
                    Campus Meetup:{" "}
                    <strong className="text-stone-800">
                      {quickViewBook?.seller?.meetupLocation || "Library Entrance"}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 flex flex-col gap-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex items-center justify-center gap-2 bg-[#D97706] hover:bg-[#b45309] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-colors text-sm"
                >
                  <Sparkles className="w-4 h-4 text-amber-100" />
                  <span>Buy Now (₹{quickViewBook.price})</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    addToCart(quickViewBook);
                    setQuickViewBook(null);
                  }}
                  className="flex items-center justify-center gap-2 bg-[#0F382C] hover:bg-[#154b3b] text-amber-300 font-bold py-3 px-4 rounded-xl shadow-md transition-colors text-sm"
                >
                  <ShoppingCart className="w-4 h-4 text-amber-400" />
                  <span>Add to Cart</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Link
                  href={`/books/${quickViewBook.id}`}
                  onClick={() => setQuickViewBook(null)}
                  className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 text-xs font-semibold text-center"
                >
                  <span>Full Details &amp; Chat</span>
                </Link>

                <button
                  type="button"
                  onClick={() => toggleWishlist(quickViewBook)}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors ${
                    wishlisted
                      ? "bg-rose-50 border-rose-300 text-rose-600"
                      : "border-stone-300 text-stone-700 hover:bg-stone-50"
                  }`}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      wishlisted ? "fill-rose-500 stroke-rose-500" : ""
                    }`}
                  />
                  <span>{wishlisted ? "In Wishlist" : "Save to Wishlist"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

