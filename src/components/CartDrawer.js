"use client";

import React from "react";
import Link from "next/link";
import {
  X,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  MapPin,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import { BOOK_FALLBACK_IMAGE } from "@/lib/bookImages";

export default function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    cartTotal,
    cartItemCount,
  } = useBookContext();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300 border-l border-stone-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-stone-100 flex items-center justify-between bg-[#FAF8F4]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0F382C] text-amber-300 flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-lg leading-tight">
                My Cart
              </h3>
              <p className="text-xs text-stone-500">
                {cartItemCount} {cartItemCount === 1 ? "book" : "books"} ready for campus pickup
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-2 rounded-full text-stone-400 hover:text-stone-900 hover:bg-stone-200/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart items list */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-bold text-stone-800 text-base mb-1">
                  Your cart is empty
                </h4>
                <p className="text-xs text-stone-500 max-w-xs leading-relaxed">
                  Explore semester textbooks listed by seniors and juniors on campus.
                </p>
              </div>
              <Link
                href="/explore"
                onClick={() => setIsCartOpen(false)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-semibold text-xs shadow-sm hover:bg-[#154e3d] transition-colors"
              >
                <span>Browse Campus Books</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3.5 p-3 rounded-2xl border border-stone-200/80 bg-white shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="w-16 h-20 rounded-lg overflow-hidden shrink-0 bg-stone-100 border border-stone-200 relative">
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = BOOK_FALLBACK_IMAGE;
                    }}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-1">
                    <h4 className="font-bold text-stone-900 text-sm line-clamp-1">
                      {item.title}
                    </h4>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="text-stone-400 hover:text-rose-600 p-1 transition-colors"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-stone-500 truncate mb-1">
                    {item.author}
                  </p>

                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {item.condition}
                    </span>
                    <span className="text-xs font-extrabold text-[#0F382C]">
                      ₹{item.price}
                    </span>
                  </div>

                  {/* Quantity adjustment */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center border border-stone-200 rounded-lg bg-stone-50 px-1 py-0.5">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, -1)}
                        disabled={(item.quantity || 1) <= 1}
                        aria-label="Decrease quantity"
                        className="p-1 text-stone-500 hover:text-stone-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2 text-xs font-bold text-stone-800">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, 1)}
                        aria-label="Increase quantity"
                        className="p-1 text-stone-500 hover:text-stone-900 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-[11px] text-stone-400">
                      Subtotal: ₹{item.price * item.quantity}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-stone-100 bg-[#FAF8F4] space-y-3">
            <div className="flex items-center justify-between text-xs text-stone-600">
              <span>Platform / Listing Fee</span>
              <span className="text-emerald-700 font-bold">₹0 (Free for Students)</span>
            </div>

            <div className="flex items-baseline justify-between pt-1 border-t border-stone-200/60">
              <span className="font-bold text-stone-800 text-sm">
                Total Payable:
              </span>
              <span className="text-2xl font-extrabold text-[#0F382C]">
                ₹{cartTotal}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-stone-500 bg-emerald-50/80 p-2 rounded-xl border border-emerald-200/70">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Campus handover with zero advance payment risk.</span>
            </div>

            <Link
              href="/cart"
              onClick={() => setIsCartOpen(false)}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#0F382C] hover:bg-[#144838] active:scale-[0.99] text-amber-300 font-bold text-sm shadow-md transition-all duration-200"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

