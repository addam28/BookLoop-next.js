"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Repeat,
  ArrowLeftRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import BookCard from "@/components/BookCard";
import { featuredBooksData } from "@/data/booksData";

export default function ExchangePage() {
  const exchangeBooks = featuredBooksData.filter((b) => b.availableForExchange);
  const [selectedBranch, setSelectedBranch] = useState("all");

  const filtered = exchangeBooks.filter((b) => {
    if (selectedBranch === "all") return true;
    return b.category.toLowerCase().replace(/\s+/g, "-") === selectedBranch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#0F382C] via-[#144436] to-[#0A261E] rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-stone-950 text-xs font-bold shadow-xs">
            <Repeat className="w-3.5 h-3.5" />
            <span>₹0 Peer-to-Peer Barter Exchange</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Book-for-Book Exchange Portal
          </h1>
          <p className="text-sm text-stone-200 leading-relaxed">
            Trade your completed semester books with other students without spending
            cash. See what textbooks other students have and what they need in return.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/sell"
              className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs shadow transition-colors flex items-center gap-1.5"
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>Post Your Book for Swap</span>
            </Link>
          </div>
        </div>
      </div>

      {/* How Barter Works 3-card Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            step: "1",
            title: "Check 'Wanted' Wishlist",
            desc: "Each card shows which book the student wants in exchange for theirs.",
          },
          {
            step: "2",
            title: "Propose Your Swap",
            desc: "Tap details and message the student with the textbook edition you have.",
          },
          {
            step: "3",
            title: "Meet at Campus Canteen",
            desc: "Swap physical books on spot with zero courier charges or delays.",
          },
        ].map((item) => (
          <div
            key={item.step}
            className="p-4 rounded-2xl bg-white border border-stone-200 shadow-xs flex items-start gap-3"
          >
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-900 font-bold flex items-center justify-center text-xs shrink-0">
              {item.step}
            </div>
            <div>
              <h4 className="text-xs font-bold text-stone-900">{item.title}</h4>
              <p className="text-[11px] text-stone-500 mt-0.5 leading-snug">
                {item.desc}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Filter and Count */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2">
        <div>
          <h2 className="text-2xl font-bold text-[#0F382C]">
            Books Available for Immediate Swap ({filtered.length})
          </h2>
          <p className="text-xs text-stone-500">
            All listings verified by current campus students
          </p>
        </div>

        <select
          value={selectedBranch}
          onChange={(e) => setSelectedBranch(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-xs font-semibold text-stone-700 cursor-pointer shadow-xs"
        >
          <option value="all">All Disciplines</option>
          <option value="computer-science">Computer Science</option>
          <option value="programming">Programming</option>
          <option value="fiction">Fiction</option>
          <option value="competitive-exams">Competitive Exams</option>
          <option value="school-books">School Books</option>
        </select>
      </div>

      {/* Books Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filtered.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </div>
  );
}

