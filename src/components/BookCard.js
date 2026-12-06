"use client";

import React from "react";
import Link from "next/link";
import {
  Heart,
  Eye,
  ShoppingCart,
  Repeat,
  MapPin,
  Star,
  User,
  Barcode,
  ArrowRight,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import { BOOK_FALLBACK_IMAGE } from "@/lib/bookImages";

export default function BookCard({ book }) {
  const { toggleWishlist, isWishlisted, addToCart, setQuickViewBook } =
    useBookContext();
  const wishlisted = isWishlisted(book.id);

  // Condition styling
  const conditionStyles = {
    "Like New": {
      bg: "bg-emerald-50 text-emerald-800 border-emerald-200",
      dot: "bg-emerald-500",
    },
    Good: {
      bg: "bg-amber-50 text-amber-900 border-amber-200",
      dot: "bg-amber-500",
    },
    Acceptable: {
      bg: "bg-sky-50 text-sky-800 border-sky-200",
      dot: "bg-sky-500",
    },
  };

  const conditionStyle =
    conditionStyles[book.condition] || conditionStyles["Good"];

  return (
    <div className="group relative bg-white dark:bg-[#17202B] rounded-2xl border border-stone-200/90 dark:border-slate-700/80 shadow-sm hover:shadow-2xl dark:hover:shadow-black/50 dark:hover:border-amber-500/40 transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between overflow-hidden">
      {/* Top Banner / Image Area */}
      <div className="relative w-full pt-4 px-4 bg-gradient-to-b from-stone-100/70 to-white dark:from-[#1E2936] dark:to-[#17202B]">
        {/* Floating Badges */}
        <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5 items-start">
          {/* Condition Badge */}
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border backdrop-blur-xs ${conditionStyle.bg}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full animate-pulse ${conditionStyle.dot}`}
            />
            {book.condition}
          </span>

          {/* Exchange badge if available */}
          {book.availableForExchange && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0F382C] text-amber-300 shadow-xs">
              <Repeat className="w-2.5 h-2.5" /> Exchange OK
            </span>
          )}
        </div>

        {/* Add to Wishlist Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(book);
          }}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3 right-3 z-20 p-2 rounded-full backdrop-blur-md shadow-md transition-all duration-200 ${
            wishlisted
              ? "bg-rose-50 text-rose-600 scale-110"
              : "bg-white/90 text-stone-400 hover:text-rose-500 hover:bg-white"
          }`}
        >
          <Heart
            className={`w-4 h-4 transition-transform ${
              wishlisted ? "fill-rose-500 stroke-rose-500" : ""
            }`}
          />
        </button>

        {/* Book Cover Container with Spine Illusion */}
        <Link
          href={`/books/${book.id}`}
          className="relative block w-full h-56 sm:h-60 mx-auto rounded-lg overflow-hidden shadow-md group-hover:shadow-xl transition-all duration-300 group-hover:scale-[1.02] bg-stone-100"
        >
          {/* Book Spine border line */}
          <div className="absolute top-0 bottom-0 left-0 w-3 bg-gradient-to-r from-stone-900/40 via-stone-900/10 to-transparent z-10 pointer-events-none" />

          <img
            src={book.coverImage}
            alt={book.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = BOOK_FALLBACK_IMAGE;
            }}
          />

          {/* Quick Preview Hover Overlay */}
          <div className="absolute inset-0 bg-[#0F382C]/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2 z-15 backdrop-blur-[2px]">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (setQuickViewBook) setQuickViewBook(book);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900/95 text-stone-900 dark:text-amber-300 text-xs font-bold shadow-lg hover:bg-amber-50 dark:hover:bg-slate-800 hover:text-[#0F382C] transition-all transform hover:scale-105"
            >
              <Eye className="w-3.5 h-3.5 text-[#0F382C]" /> Quick Preview
            </button>
          </div>
        </Link>
      </div>

      {/* Book Metadata Section */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category and Rating */}
          <div className="flex items-center justify-between text-xs text-stone-500 mb-1.5">
            <span className="font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md text-[11px]">
              {book.category}
            </span>
            <div className="flex items-center gap-1 text-stone-700 font-semibold text-xs">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{book.rating}</span>
              <span className="text-stone-400 font-normal">({book.reviewCount})</span>
            </div>
          </div>

          {/* Book Title */}
          <h3 className="font-bold text-stone-900 text-base leading-snug line-clamp-2 hover:text-[#0F382C] transition-colors mb-1">
            <Link href={`/books/${book.id}`} title={book.title}>
              {book.title}
            </Link>
          </h3>

          {/* Author */}
          <p className="text-xs text-stone-600 line-clamp-1 mb-1.5">
            by <span className="font-medium text-stone-800">{book.author}</span>
          </p>

          {/* ISBN Display (Requirement 3) */}
          <div className="flex items-center gap-1 text-[11px] text-stone-500 font-mono mb-2">
            <Barcode className="w-3 h-3 text-stone-400 shrink-0" />
            <span className="truncate">ISBN: {book.isbn}</span>
          </div>

          {/* Seller Name & Campus (Requirement 3) */}
          <div className="flex items-center justify-between gap-1 text-[11px] text-stone-600 bg-stone-50 p-2 rounded-xl border border-stone-100 mb-3">
            <div className="flex items-center gap-1.5 truncate">
              <User className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span className="truncate">
                Seller: <strong className="text-stone-800 font-semibold">{book?.seller?.name || "Campus Seller"}</strong>
              </span>
            </div>
            <span className="text-[10px] text-stone-400 truncate max-w-[90px]">
              {(book?.seller?.college || book?.seller?.university || book?.seller?.department || "Campus").split(" ")[0]}
            </span>
          </div>
        </div>

        {/* Pricing and Action Buttons */}
        <div className="pt-2 border-t border-stone-100">
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-[#0F382C]">
                  ₹{book.price}
                </span>
                <span className="text-xs text-stone-400 line-through">
                  ₹{book.originalPrice}
                </span>
                <span className="text-[11px] font-bold text-amber-800 bg-amber-100/70 px-1.5 py-0.2 rounded">
                  {book.discount}
                </span>
              </div>
              <span className="text-[10px] text-stone-400 block">
                Direct campus peer price
              </span>
            </div>
          </div>

          {/* Action Button Row */}
          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/books/${book.id}`}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-stone-300 hover:border-[#0F382C] text-stone-700 hover:text-[#0F382C] font-semibold text-xs transition-colors bg-white hover:bg-stone-50 text-center"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View Details</span>
            </Link>

            <button
              type="button"
              onClick={() => addToCart(book)}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F382C] hover:bg-[#144838] active:scale-[0.98] text-amber-300 font-semibold text-xs shadow-xs hover:shadow transition-all duration-200"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
