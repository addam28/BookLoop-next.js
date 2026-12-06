"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Heart,
  ShoppingCart,
  Trash2,
  ArrowRight,
  BookOpen,
  ArrowLeft,
  Sparkles,
  ShoppingBag,
  ExternalLink,
  ShieldCheck,
  Star,
  Tag,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import { featuredBooksData } from "@/data/booksData";
import { BOOK_FALLBACK_IMAGE } from "@/lib/bookImages";

export default function WishlistPage() {
  const {
    wishlist,
    removeFromWishlist,
    moveToCart,
    addToCart,
    books,
    showToast,
  } = useBookContext();

  // Resolve saved books from context/data
  const wishlistedBooks = useMemo(() => {
    if (!wishlist || !Array.isArray(wishlist)) return [];
    return wishlist
      .map((item) => {
        if (typeof item === "object" && item?.title) return item;
        const id = typeof item === "object" ? item?.id : item;
        return (
          books?.find((b) => b.id === id) ||
          featuredBooksData.find((b) => b.id === id) ||
          null
        );
      })
      .filter(Boolean);
  }, [wishlist, books]);

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-800 bg-rose-100 px-2 py-0.5 rounded-full">
                Saved Books
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C]">
              My Wishlist ({wishlistedBooks.length})
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
              Keep track of textbook references you want to purchase or swap later.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 hover:text-stone-900 text-xs font-bold shadow-2xs transition-colors"
            >
              <ShoppingBag className="w-4 h-4 text-amber-600" />
              <span>View Shopping Cart</span>
            </Link>

            <Link
              href="/books"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F382C] text-amber-300 hover:bg-[#144838] text-xs font-bold shadow-md transition-colors"
            >
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span>Explore More Books</span>
            </Link>
          </div>
        </div>

        {/* Wishlist Content */}
        {wishlistedBooks.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-stone-200/90 shadow-sm space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-3xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <Heart className="w-8 h-8 fill-rose-500" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-800">
                Your Wishlist is Empty
              </h2>
              <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto leading-relaxed">
                Click the heart icon on any textbook or academic book to save it here for quick access later.
              </p>
            </div>
            <div className="pt-2">
              <Link
                href="/books"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow hover:bg-[#144838] transition-colors"
              >
                <span>Browse Campus Books</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistedBooks.map((book) => {
              const sellerName = book.seller?.name || "Campus Student Seller";
              const sellerCollege = book.seller?.college?.split("(")[0] || "University Campus";

              return (
                <div
                  key={book.id}
                  className="bg-white rounded-3xl border border-stone-200/90 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group"
                >
                  <div className="p-5 space-y-4">
                    {/* Top Row: Condition Tag & Remove Button */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {book.condition || "Like New"}
                      </span>

                      {/* Remove from Wishlist Button (Requirement 2) */}
                      <button
                        type="button"
                        onClick={() => removeFromWishlist(book.id)}
                        className="p-1.5 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Remove from Wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Book Cover & Details */}
                    <div className="flex items-start gap-4">
                      <Link
                        href={`/books/${book.id}`}
                        className="w-20 h-28 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0 shadow-2xs group-hover:scale-102 transition-transform block"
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

                      <div className="space-y-1 min-w-0 flex-1">
                        <Link
                          href={`/books/${book.id}`}
                          className="font-bold text-stone-900 text-sm sm:text-base leading-snug line-clamp-2 hover:text-[#0F382C] transition-colors block"
                        >
                          {book.title}
                        </Link>
                        <p className="text-xs text-stone-500 truncate">
                          by {book.author}
                        </p>
                        <p className="text-[11px] text-stone-400 truncate">
                          Seller: {sellerName} ({sellerCollege})
                        </p>
                      </div>
                    </div>

                    {/* Price & Discount */}
                    <div className="pt-2 flex items-baseline gap-2">
                      <span className="text-xl font-black text-[#0F382C]">
                        ₹{book.price}
                      </span>
                      {book.originalPrice && (
                        <span className="text-xs text-stone-400 line-through">
                          ₹{book.originalPrice}
                        </span>
                      )}
                      {book.discount && (
                        <span className="text-[10px] font-extrabold text-amber-800 bg-amber-100 px-1.5 py-0.2 rounded">
                          {book.discount}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Actions: Move to Cart & View Details (Requirement 3) */}
                  <div className="p-4 bg-stone-50/70 border-t border-stone-100 grid grid-cols-2 gap-2">
                    <Link
                      href={`/books/${book.id}`}
                      className="inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl border border-stone-200 text-stone-700 hover:bg-white text-xs font-bold transition-colors"
                    >
                      <span>Details</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>

                    {/* Move to Cart Button */}
                    <button
                      type="button"
                      onClick={() => moveToCart(book)}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0F382C] hover:bg-[#144838] active:scale-[0.98] text-amber-300 text-xs font-bold shadow-xs transition-all"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
                      <span>Move to Cart</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Campus Exchange Promo Strip */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-stone-900">
                Want to Trade Textbooks for Free?
              </h4>
              <p className="text-xs text-stone-500">
                Check our peer-to-peer <strong>Book Exchange</strong> portal to barter coursebooks with zero money spent.
              </p>
            </div>
          </div>

          <Link
            href="/exchange"
            className="px-4 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold shadow hover:bg-[#154b3a] transition-colors shrink-0"
          >
            Explore Free Swaps →
          </Link>
        </div>
      </div>
    </div>
  );
}
