"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShieldCheck,
  MapPin,
  CheckCircle2,
  BookOpen,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, cartTotal, cartItemCount, showToast } =
    useBookContext();
  const [meetupLocation, setMeetupLocation] = useState(
    "Central University Library - Front Fountain"
  );
  const [preferredTime, setPreferredTime] = useState("Tomorrow between 1-3 PM");
  const [notes, setNotes] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);

  const handleCheckout = (e) => {
    e.preventDefault();
    setOrderPlaced(true);
    showToast("Campus pickup reserved successfully!", "success");
  };

  if (orderPlaced) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-extrabold text-[#0F382C]">
          Campus Meetup Confirmed!
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          The student sellers have been notified. Meet at{" "}
          <strong className="text-stone-900">{meetupLocation}</strong> at{" "}
          <strong className="text-stone-900">{preferredTime}</strong> to inspect
          your books and pay ₹{cartTotal} in cash or UPI.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/orders"
            className="px-6 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow"
          >
            Track in My Orders
          </Link>
          <Link
            href="/explore"
            className="px-6 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-bold text-xs hover:bg-stone-50"
          >
            Continue Browsing
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-[#0F382C]">
          Shopping Cart ({cartItemCount})
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          Review your items and select a convenient campus meetup location.
        </p>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm space-y-4">
          <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto" />
          <h3 className="text-lg font-bold text-stone-800">
            Your cart is currently empty
          </h3>
          <p className="text-xs text-stone-500 max-w-sm mx-auto">
            Discover affordable semester textbooks and popular books listed by
            students on campus.
          </p>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow"
          >
            <span>Explore Campus Books</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Cart items list */}
          <div className="lg:col-span-7 space-y-4">
            {cart.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 h-20 rounded-lg overflow-hidden shrink-0 bg-stone-100 border border-stone-200">
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-stone-900 text-sm truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-stone-500 truncate">{item.author}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-800">
                        {item.condition}
                      </span>
                      <span className="text-xs font-extrabold text-[#0F382C]">
                        ₹{item.price} each
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {/* Quantity controls */}
                  <div className="flex items-center border border-stone-200 rounded-lg bg-stone-50 px-1 py-0.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, -1)}
                      className="p-1 text-stone-500 hover:text-stone-900"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="px-2 text-xs font-bold text-stone-800">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, 1)}
                      className="p-1 text-stone-500 hover:text-stone-900"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <span className="text-sm font-extrabold text-[#0F382C] w-14 text-right">
                    ₹{item.price * item.quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="p-1.5 text-stone-400 hover:text-rose-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout sidebar */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleCheckout}
              className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4 sticky top-24"
            >
              <h3 className="font-bold text-stone-900 text-base pb-2 border-b border-stone-100">
                Meetup & Handover Details
              </h3>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Campus Handover Point
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-amber-600 absolute left-3 top-3 pointer-events-none" />
                  <select
                    value={meetupLocation}
                    onChange={(e) => setMeetupLocation(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C] bg-white cursor-pointer"
                  >
                    <option value="Central University Library - Front Fountain">
                      Central University Library - Front Fountain
                    </option>
                    <option value="Main Canteen / Food Court Steps">
                      Main Canteen / Food Court Steps
                    </option>
                    <option value="Student Activity Center (SAC) Cafe">
                      Student Activity Center (SAC) Cafe
                    </option>
                    <option value="Computer Science Dept Courtyard">
                      Computer Science Dept Courtyard
                    </option>
                    <option value="Campus Main Gate Coffee Shop">
                      Campus Main Gate Coffee Shop
                    </option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Preferred Date & Time Window
                </label>
                <input
                  type="text"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  placeholder="e.g. Tomorrow 1-3 PM or Post-Lab 5 PM"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Note to Seller (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Please bring solved question paper printouts"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                />
              </div>

              {/* Price Breakdown */}
              <div className="pt-3 border-t border-stone-100 space-y-2 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Books Subtotal</span>
                  <span className="font-semibold text-stone-900">₹{cartTotal}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Platform / Shipping Fee</span>
                  <span>₹0 (Free Campus Handover)</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-stone-900 pt-2 border-t border-stone-200">
                  <span>Total Amount Due:</span>
                  <span className="text-xl text-[#0F382C]">₹{cartTotal}</span>
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  No advance payment needed. Pay student directly in cash/UPI only
                  after physically checking pages and condition.
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] text-amber-300 font-bold text-xs sm:text-sm shadow-md transition-colors"
              >
                Confirm Campus Pickup Reservation
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

