"use client";

import React from "react";
import Link from "next/link";
import {
  X,
  Heart,
  ShoppingCart,
  Trash2,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import { featuredBooksData } from "@/data/booksData";
import { BOOK_FALLBACK_IMAGE } from "@/lib/bookImages";

export default function WishlistDrawer() {
  const {
    wishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
    setQuickViewBook,
  } = useBookContext();

  if (!isWishlistOpen) return null;

  const wishlistedBooks = Array.isArray(wishlist)
    ? wishlist.map((b) => (typeof b === "object" && b?.title ? b : featuredBooksData.find((fb) => fb.id === (b?._id || b?.id || b)) || b)).filter(Boolean)
    : [];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300 border-l border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-stone-100 flex items-center justify-between bg-[#FAF8F4]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Heart className="w-5 h-5 fill-rose-500" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-lg leading-tight">
                My Saved Books
              </h3>
              <p className="text-xs text-stone-500">
                {wishlistedBooks.length}{" "}
                {wishlistedBooks.length === 1 ? "book" : "books"} saved for later
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            className="p-2 rounded-full text-stone-400 hover:text-stone-900 hover:bg-stone-200/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wishlist Items List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {wishlistedBooks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-rose-50 text-rose-400 flex items-center justify-center">
                <Heart className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-bold text-stone-800 text-base mb-1">
                  No books saved yet
                </h4>
                <p className="text-xs text-stone-500 max-w-xs leading-relaxed">
                  Tap the heart icon on any book card to track prices and availability.
                </p>
              </div>
              <Link
                href="/explore"
                onClick={() => setIsWishlistOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-semibold text-xs shadow-sm hover:bg-[#154e3d] transition-colors"
              >
                <span>Browse Campus Books</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            wishlistedBooks.map((book) => (
              <div
                key={book.id}
                className="flex items-start gap-3.5 p-3 rounded-2xl border border-stone-200/80 bg-white shadow-xs hover:shadow-md transition-shadow"
              >
                <div
                  onClick={() => {
                    setQuickViewBook(book);
                    setIsWishlistOpen(false);
                  }}
                  className="w-16 h-20 rounded-lg overflow-hidden shrink-0 bg-stone-100 border border-stone-200 relative cursor-pointer"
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
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-1">
                    <h4
                      onClick={() => {
                        setQuickViewBook(book);
                        setIsWishlistOpen(false);
                      }}
                      className="font-bold text-stone-900 text-sm line-clamp-1 cursor-pointer hover:text-[#0F382C]"
                    >
                      {book.title}
                    </h4>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(book)}
                      className="text-stone-400 hover:text-rose-600 p-1 transition-colors"
                      title="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-stone-500 truncate mb-1">
                    {book.author}
                  </p>

                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-sm font-extrabold text-[#0F382C]">
                      ₹{book.price}
                    </span>
                    <span className="text-[11px] text-stone-400 line-through">
                      ₹{book.originalPrice}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded">
                      {book.condition}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addToCart(book);
                      toggleWishlist(book);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F382C] hover:bg-[#154b3a] text-amber-300 font-semibold text-xs transition-colors"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
                    <span>Move to Cart</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {wishlistedBooks.length > 0 && (
          <div className="p-5 border-t border-stone-100 bg-[#FAF8F4]">
            <button
              type="button"
              onClick={() => {
                wishlistedBooks.forEach((b) => addToCart(b));
                setIsWishlistOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0F382C] hover:bg-[#144838] active:scale-[0.99] text-amber-300 font-bold text-sm shadow-md transition-all duration-200"
            >
              <ShoppingCart className="w-4 h-4 text-amber-400" />
              <span>Add All to Cart</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

