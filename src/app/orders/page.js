"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Package,
  Repeat,
  MapPin,
  Clock,
  CheckCircle2,
  Phone,
  MessageSquare,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState("purchases");
  const { showToast } = useBookContext();

  const samplePurchases = [
    {
      id: "ORD-8492",
      title: "Clean Code: A Handbook of Agile Craftsmanship",
      author: "Robert C. Martin",
      price: 499,
      date: "12 Nov 2026",
      status: "Ready for Pickup",
      meetupLocation: "Central Library Fountain, DTU",
      seller: "Priya Nair (Final Year ISE)",
      coverImage: "https://images.unsplash.com/photo-1532012164546-f432f2e3777a?auto=format&fit=crop&q=80&w=600",
    },
    {
      id: "ORD-7193",
      title: "Higher Engineering Mathematics (44th Ed)",
      author: "Dr. B.S. Grewal",
      price: 390,
      date: "04 Nov 2026",
      status: "Completed",
      meetupLocation: "North Canteen Bench #4",
      seller: "Rohan Verma (Mech Engg)",
      coverImage: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=600",
    },
  ];

  const sampleSwaps = [
    {
      id: "SWP-3021",
      offeredBook: "Operating System Concepts (10th Ed)",
      receivedBook: "Database System Concepts (7th Ed)",
      partner: "Sneha Patel (IT 3rd Year)",
      date: "10 Nov 2026",
      status: "Swap Completed",
      meetupLocation: "Department Courtyard Lawn",
      coverImage: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&q=80&w=600",
    },
  ];

  const sampleListings = [
    {
      id: "LST-504",
      title: "Introduction to Algorithms (CLRS)",
      price: 650,
      status: "Active Listing",
      views: 42,
      inquiries: 5,
      coverImage: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-[#FAF8F4] p-6 sm:p-8 rounded-3xl border border-stone-200/80 shadow-xs">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md">
          Student Activity
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F382C] mt-2">
          My Orders & Campus Swaps
        </h1>
        <p className="text-sm text-stone-600 mt-1">
          Track upcoming book handovers, chat with fellow students, and inspect
          your active textbook listings.
        </p>

        {/* Tab Selector */}
        <div className="mt-6 flex gap-2 border-b border-stone-200/80 pb-1">
          {[
            { id: "purchases", label: "Book Purchases", count: samplePurchases.length },
            { id: "swaps", label: "Peer Swaps", count: sampleSwaps.length },
            { id: "listings", label: "My Listed Books", count: sampleListings.length },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === tab.id
                  ? "bg-[#0F382C] text-amber-300 shadow-sm"
                  : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
              }`}
            >
              <span>{tab.label}</span>
              <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-black/10">
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="space-y-4">
        {activeTab === "purchases" && (
          <div className="space-y-4">
            {samplePurchases.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-20 rounded-lg overflow-hidden shrink-0 bg-stone-100 border border-stone-200">
                    <img
                      src={order.coverImage}
                      alt={order.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-mono font-bold text-stone-400">
                        {order.id}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          order.status === "Completed"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-900 animate-pulse"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-stone-900 text-base">
                      {order.title}
                    </h3>
                    <p className="text-xs text-stone-500">{order.author}</p>
                    <p className="text-xs text-stone-600 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-amber-600" />
                      <span>{order.meetupLocation}</span>
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3 pt-3 sm:pt-0 border-t sm:border-0 border-stone-100">
                  <span className="text-xl font-extrabold text-[#0F382C]">
                    ₹{order.price}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      showToast(`Opened chat with seller: ${order.seller}`, "info")
                    }
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Chat with Seller</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "swaps" && (
          <div className="space-y-4">
            {sampleSwaps.map((swap) => (
              <div
                key={swap.id}
                className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-20 rounded-lg overflow-hidden shrink-0 bg-stone-100 border border-stone-200">
                    <img
                      src={swap.coverImage}
                      alt="Swap"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {swap.status}
                    </span>
                    <h3 className="font-bold text-stone-900 text-sm mt-1">
                      Swapped: {swap.offeredBook}
                    </h3>
                    <p className="text-xs text-emerald-800 font-semibold mt-0.5">
                      ⇄ Received: {swap.receivedBook}
                    </p>
                    <p className="text-xs text-stone-500 mt-1">
                      Partner: {swap.partner} • {swap.meetupLocation}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                    ₹0 Net Cost
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "listings" && (
          <div className="space-y-4">
            {sampleListings.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-20 rounded-lg overflow-hidden shrink-0 bg-stone-100 border border-stone-200">
                    <img
                      src={item.coverImage}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {item.status}
                    </span>
                    <h3 className="font-bold text-stone-900 text-base mt-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-stone-500">
                      {item.views} student views • {item.inquiries} purchase inquiries
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                  <span className="text-xl font-extrabold text-[#0F382C]">
                    ₹{item.price}
                  </span>
                  <Link
                    href="/sell"
                    className="text-xs font-bold text-amber-800 hover:underline"
                  >
                    Edit Listing
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

