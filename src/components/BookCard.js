"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Heart,
  Eye,
  ShoppingCart,
  Repeat,
  Star,
  User,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import {
  BOOK_FALLBACK_IMAGE,
  isConfiguredNextImageHost,
} from "@/lib/bookImages";

export default function BookCard({ book }) {
  const { toggleWishlist, isWishlisted, addToCart, setQuickViewBook } =
    useBookContext();
  const wishlisted = isWishlisted(book.id);

  const initialSrc = book.coverImage || book.image || BOOK_FALLBACK_IMAGE;
  const [imgSrc, setImgSrc] = useState(initialSrc);
  const useUnoptimized =
    !isConfiguredNextImageHost(imgSrc) || imgSrc.startsWith("data:");

  const conditionStyles = {
    New: {
      bg: "bg-emerald-50 text-emerald-800 border-emerald-200",
      dot: "bg-emerald-600",
    },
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

  const numericRating = Number(book.rating || book.averageRating || 0);
  const reviewCount = Number(book.reviewCount || book.reviewsCount || 0);
  const hasRating = numericRating > 0;
  const sellerName = book?.seller?.name;
  const sellerCampus = book?.seller?.college || book?.seller?.university || "";
  const showOriginalPrice =
    Number(book.originalPrice) > Number(book.price) && Boolean(book.discount);

  return (
    <article className="group relative bg-white dark:bg-[#17202B] rounded-2xl border border-stone-200/90 dark:border-slate-700/80 shadow-xs hover:shadow-md hover:border-stone-300 dark:hover:border-slate-600 transition-all duration-200 flex flex-col justify-between overflow-hidden">
      {/* Top Cover Area */}
      <div className="relative w-full pt-3.5 px-3.5 bg-stone-50/70 dark:bg-[#1C2633]/60 border-b border-stone-100 dark:border-slate-800/80 pb-3.5">
        {/* Condition & Exchange Badges */}
        <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5 items-start">
          {book.condition && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${conditionStyle.bg}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${conditionStyle.dot}`} />
              {book.condition}
            </span>
          )}

          {book.availableForExchange && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#0F382C] text-amber-300 shadow-xs">
              <Repeat className="w-2.5 h-2.5" /> Exchange
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(book);
          }}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute top-3 right-3 z-20 p-2 rounded-full border shadow-xs transition-colors duration-150 cursor-pointer ${
            wishlisted
              ? "bg-rose-50 border-rose-200 text-rose-600"
              : "bg-white/95 border-stone-200/80 text-stone-400 hover:text-rose-500 hover:bg-white"
          }`}
        >
          <Heart
            className={`w-4 h-4 ${
              wishlisted ? "fill-rose-500 stroke-rose-500" : ""
            }`}
          />
        </button>

        {/* Book Cover Thumbnail */}
        <Link
          href={`/books/${book.id}`}
          className="relative block w-full h-56 sm:h-60 mx-auto rounded-lg overflow-hidden shadow-sm bg-stone-200 dark:bg-slate-800"
        >
          <Image
            src={imgSrc}
            alt={book.title || "Book cover"}
            fill
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 24vw"
            unoptimized={useUnoptimized}
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            onError={() => {
              if (imgSrc !== BOOK_FALLBACK_IMAGE) {
                setImgSrc(BOOK_FALLBACK_IMAGE);
              }
            }}
          />
          <div className="absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/30 to-transparent z-10 pointer-events-none" />

          {/* Quick Preview Hover Action */}
          <div className="absolute inset-0 bg-stone-950/35 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center z-15">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (setQuickViewBook) setQuickViewBook(book);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 text-stone-900 dark:text-amber-300 text-xs font-semibold shadow-md hover:bg-amber-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Quick Preview</span>
            </button>
          </div>
        </Link>
      </div>

      {/* Product Metadata */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {/* Category and Optional Rating */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded text-[11px] truncate">
              {book.category || "Textbook"}
            </span>
            {hasRating && (
              <div className="flex items-center gap-1 text-stone-700 font-semibold text-xs shrink-0">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{numericRating.toFixed(1)}</span>
                {reviewCount > 0 && (
                  <span className="text-stone-400 font-normal">({reviewCount})</span>
                )}
              </div>
            )}
          </div>

          {/* Book Title */}
          <h3 className="font-bold text-stone-900 text-sm sm:text-base leading-snug line-clamp-2 hover:text-[#0F382C] transition-colors">
            <Link href={`/books/${book.id}`} title={book.title}>
              {book.title}
            </Link>
          </h3>

          {/* Author */}
          <p className="text-xs text-stone-600 line-clamp-1">
            by <span className="font-medium text-stone-800">{book.author}</span>
          </p>

          {/* Actual Seller Info if provided by database */}
          {sellerName && (
            <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-stone-500">
              <span className="inline-flex items-center gap-1 truncate">
                <User className="w-3 h-3 text-emerald-700 shrink-0" />
                <span className="truncate font-medium text-stone-700">{sellerName}</span>
              </span>
              {sellerCampus && (
                <span className="text-[10px] text-stone-400 truncate max-w-[110px]">
                  {sellerCampus}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Price and Actions */}
        <div className="pt-2.5 border-t border-stone-100 space-y-2.5">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-lg sm:text-xl font-extrabold text-[#0F382C]">
              ₹{book.price}
            </span>
            {showOriginalPrice && (
              <>
                <span className="text-xs text-stone-400 line-through">
                  ₹{book.originalPrice}
                </span>
                <span className="text-[11px] font-semibold text-amber-800 bg-amber-100/70 px-1.5 py-0.5 rounded">
                  {book.discount}
                </span>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/books/${book.id}`}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-stone-300 hover:border-[#0F382C] text-stone-700 hover:text-[#0F382C] font-semibold text-xs transition-colors bg-white hover:bg-stone-50 text-center"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Details</span>
            </Link>

            <button
              type="button"
              onClick={() => addToCart(book)}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F382C] hover:bg-[#144838] active:scale-[0.98] text-amber-300 font-semibold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
              <span>Add to Cart</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
