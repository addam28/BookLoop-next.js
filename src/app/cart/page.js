"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  ArrowLeft,
  CreditCard,
  Building2,
  Sparkles,
  Tag,
  Info,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import { BOOK_FALLBACK_IMAGE } from "@/lib/bookImages";

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartTotal,
    cartItemCount,
    showToast,
    addOrder,
    currentUser,
  } = useBookContext();

  const [meetupLocation, setMeetupLocation] = useState(
    "Central University Library - Front Fountain"
  );
  const [preferredTime, setPreferredTime] = useState("Tomorrow between 1:00 PM - 3:00 PM");
  const [paymentOption, setPaymentOption] = useState("UPI"); // 'UPI' | 'Cash'
  const [orderPlacedData, setOrderPlacedData] = useState(null);

  // Subtotal and Total calculations
  const subtotal = cartTotal;
  const platformFee = 0; // Free for students
  const deliveryFee = 0; // Free campus handover
  const finalTotal = subtotal + platformFee + deliveryFee;

  // Handle Checkout
  const handleProceedToCheckout = (e) => {
    e.preventDefault();
    if (!cart || cart.length === 0) {
      showToast("Your shopping cart is empty.", "info");
      return;
    }

    // Create order for each item in the cart or combined order
    const createdOrders = [];
    cart.forEach((item) => {
      if (addOrder) {
        const newOrd = addOrder({
          bookId: item.id,
          title: item.title,
          bookName: item.title,
          author: item.author,
          coverImage: item.coverImage,
          sellerName: item.sellerName || item.seller?.name || "Campus Student Seller",
          sellerCollege: item.seller?.college || currentUser?.college || "DTU",
          sellerDept: item.seller?.department || "Academic Branch",
          sellerPhone: item.seller?.phone || "+91 98765 43210",
          price: item.price * item.quantity,
          originalPrice: (item.originalPrice || item.price * 1.5) * item.quantity,
          meetupLocation: meetupLocation,
          paymentMethod: paymentOption === "UPI" ? "UPI (GPay / PhonePe)" : "Cash on Handover",
        });
        createdOrders.push(newOrd);
      }
    });

    // Clear cart after checkout
    clearCart();

    setOrderPlacedData({
      orders: createdOrders,
      meetupLocation,
      preferredTime,
      totalPaid: finalTotal,
    });

    showToast("Campus pickup reserved successfully!", "success");
  };

  // Order Confirmed Screen
  if (orderPlacedData) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-4 sm:p-6 py-12">
        <div className="bg-white rounded-3xl p-8 sm:p-10 max-w-lg w-full text-center border border-stone-200/90 shadow-xl space-y-5 animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Campus Handover Reserved
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-[#0F382C] mt-2">
              Order Placed Successfully!
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-1 leading-relaxed">
              Student sellers have been notified of your request. Prepare ₹{orderPlacedData.totalPaid} for the in-person inspection and handover.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-stone-200 text-xs text-left space-y-2">
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-stone-900">Campus Meetup Location:</p>
                <p className="text-stone-600">{orderPlacedData.meetupLocation}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-stone-200/80 flex items-start gap-2">
              <span className="font-bold text-stone-700">Preferred Time:</span>
              <span className="text-stone-600">{orderPlacedData.preferredTime}</span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/orders"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#0F382C] hover:bg-[#144838] text-amber-300 font-bold text-xs shadow-md transition-colors"
            >
              Track in My Orders →
            </Link>
            <Link
              href="/books"
              className="w-full sm:w-auto px-6 py-3 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 font-bold text-xs transition-colors"
            >
              Continue Browsing
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Breadcrumb */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C]">
              Shopping Cart ({cartItemCount})
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
              Review your course textbooks, adjust quantities, and select your campus pickup point.
            </p>
          </div>

          <Link
            href="/books"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-[#0F382C] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {/* Empty State */}
        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-stone-200/90 shadow-sm space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-stone-800">
                Your Shopping Cart is Empty
              </h2>
              <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto leading-relaxed">
                Explore thousands of semester reference books and textbooks listed by students across university campuses.
              </p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/books"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] hover:bg-[#144838] text-amber-300 font-bold text-xs shadow transition-colors"
              >
                <span>Browse Campus Books</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/wishlist"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 font-bold text-xs transition-colors"
              >
                <span>View Wishlist</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 Columns: Items List (Requirement 1, 2, 3, 4) */}
            <div className="lg:col-span-7 space-y-3.5">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">
                  Cart Items ({cart.length})
                </span>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-bold text-rose-600 hover:text-rose-800 transition-colors"
                >
                  Clear All
                </button>
              </div>

              {cart.map((item) => {
                const sellerName =
                  item.sellerName ||
                  item.seller?.name ||
                  "Verified Student Seller";

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-3xl p-4 sm:p-5 border border-stone-200/90 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    {/* Item Image & Details */}
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className="w-18 h-24 sm:w-20 sm:h-26 rounded-xl overflow-hidden shrink-0 bg-stone-100 border border-stone-200 shadow-2xs">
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

                      <div className="min-w-0 space-y-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {item.condition || "Like New"}
                        </span>

                        <h3 className="font-bold text-stone-900 text-sm sm:text-base leading-snug truncate">
                          {item.title}
                        </h3>

                        <p className="text-xs text-stone-500 truncate">
                          by {item.author}
                        </p>

                        {/* Seller Name (Requirement 2) */}
                        <p className="text-xs text-stone-600">
                          Seller:{" "}
                          <strong className="text-stone-800">{sellerName}</strong>
                        </p>

                        <div className="text-xs font-black text-[#0F382C] sm:hidden pt-0.5">
                          ₹{item.price} each
                        </div>
                      </div>
                    </div>

                    {/* Quantity Controls & Total (Requirement 3, 4, 5) */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                      {/* Price Calculation */}
                      <div className="text-left sm:text-right">
                        <span className="text-base sm:text-lg font-black text-[#0F382C]">
                          ₹{item.price * item.quantity}
                        </span>
                        <span className="text-[11px] text-stone-400 block -mt-0.5">
                          (₹{item.price} × {item.quantity})
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Quantity Changes (Requirement 3) */}
                        <div className="flex items-center border border-stone-200 rounded-xl bg-stone-50 px-1 py-0.5 shadow-2xs">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            disabled={(item.quantity || 1) <= 1}
                            aria-label="Decrease quantity"
                            className="p-1.5 text-stone-500 hover:text-stone-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            title="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-stone-800">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            aria-label="Increase quantity"
                            className="p-1.5 text-stone-500 hover:text-stone-900 transition-colors"
                            title="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Remove Book Button (Requirement 4) */}
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl border border-stone-200 transition-colors"
                          title="Remove from cart"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Free Handover Guarantee Badge */}
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-center gap-3 text-xs text-emerald-900">
                <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>
                  <strong>100% Free Campus Delivery:</strong> Pay zero shipping or platform fees. Inspect the physical book in-person at the campus meetup spot before transferring cash or UPI.
                </span>
              </div>
            </div>

            {/* Right 5 Columns: Checkout & Order Summary (Requirement 5 & 6) */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleProceedToCheckout}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-md space-y-5 sticky top-24"
              >
                <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                  <h2 className="text-base font-bold text-stone-900">
                    Order &amp; Handover Summary
                  </h2>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Peer Verification
                  </span>
                </div>

                {/* Meetup Location Input */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Select Campus Handover Point <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-amber-600 absolute left-3 top-1/2 -translate-y-1/2" />
                    <select
                      value={meetupLocation}
                      onChange={(e) => setMeetupLocation(e.target.value)}
                      className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white text-stone-900 font-medium cursor-pointer"
                    >
                      <option value="Central University Library - Front Fountain">
                        Central Library - Front Fountain
                      </option>
                      <option value="North Campus Canteen - Table #4">
                        North Campus Canteen - Table #4
                      </option>
                      <option value="Hostel Common Room & Reception">
                        Hostel Common Room &amp; Reception
                      </option>
                      <option value="CS & IT Department Lawn">
                        CS &amp; IT Department Lawn
                      </option>
                      <option value="Main University Gate Coffee Point">
                        Main Gate Coffee Point
                      </option>
                    </select>
                  </div>
                </div>

                {/* Preferred Handover Window */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Preferred Time Slot
                  </label>
                  <select
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white text-stone-900 font-medium cursor-pointer"
                  >
                    <option value="Today between 4:00 PM - 6:00 PM">
                      Today between 4:00 PM - 6:00 PM
                    </option>
                    <option value="Tomorrow between 1:00 PM - 3:00 PM">
                      Tomorrow between 1:00 PM - 3:00 PM (Lunch break)
                    </option>
                    <option value="Tomorrow after 5:00 PM">
                      Tomorrow after 5:00 PM (Post-classes)
                    </option>
                    <option value="Weekend morning 10:00 AM - 12:00 PM">
                      Weekend morning 10:00 AM - 12:00 PM
                    </option>
                  </select>
                </div>

                {/* Payment Option */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1.5">
                    Settlement Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentOption("UPI")}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all ${
                        paymentOption === "UPI"
                          ? "bg-emerald-50 text-emerald-900 border-emerald-400 shadow-2xs"
                          : "border-stone-200 text-stone-600 hover:bg-stone-50"
                      }`}
                    >
                      Instant UPI (QR/PhonePe)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentOption("Cash")}
                      className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all ${
                        paymentOption === "Cash"
                          ? "bg-emerald-50 text-emerald-900 border-emerald-400 shadow-2xs"
                          : "border-stone-200 text-stone-600 hover:bg-stone-50"
                      }`}
                    >
                      Cash on Handover
                    </button>
                  </div>
                </div>

                {/* Price Calculations (Requirement 5) */}
                <div className="space-y-2 pt-2 border-t border-stone-100 text-xs text-stone-600">
                  <div className="flex justify-between">
                    <span>Subtotal ({cartItemCount} items)</span>
                    <span className="font-bold text-stone-900">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Campus Peer Delivery</span>
                    <span className="text-emerald-700 font-bold">FREE (₹0)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Student Platform Fee</span>
                    <span className="text-emerald-700 font-bold">₹0</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-stone-200 text-sm font-black text-stone-900">
                    <span>Total Amount</span>
                    <span className="text-xl text-[#0F382C]">₹{finalTotal}</span>
                  </div>
                </div>

                {/* Proceed to Checkout Button (Requirement 6) */}
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#0F382C] hover:bg-[#144838] active:scale-[0.98] text-amber-300 font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-4 h-4 text-amber-400" />
                  <span>Proceed to Checkout (₹{finalTotal})</span>
                </button>

                <p className="text-[11px] text-stone-400 text-center">
                  By confirming, you agree to meet the seller on campus for book handover.
                </p>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
