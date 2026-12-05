"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Repeat,
  Heart,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Send,
  ArrowRight,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const { showToast } = useBookContext();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      showToast("Thank you for subscribing to campus book alerts!", "success");
      setEmail("");
    }
  };

  return (
    <footer className="bg-[#0A201A] dark:bg-[#080D13] text-stone-300 pt-16 pb-12 border-t-4 border-amber-600 dark:border-amber-500 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-stone-800">
          {/* Column 1: Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-[#0A201A] shadow-md group-hover:scale-105 transition-transform duration-200">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-2xl tracking-tight text-white">
                  Book<span className="text-amber-400">Loop</span>
                </span>
                <span className="text-[10px] text-amber-200/80 font-medium tracking-wide -mt-1">
                  Book Exchange & Selling Portal
                </span>
              </div>
            </Link>

            <p className="text-sm text-stone-400 leading-relaxed max-w-sm">
              Empowering college students across India to affordably buy, sell,
              and exchange semester textbooks. Save up to 70% on academic reading
              while reducing paper waste on campus.
            </p>

            {/* Campus Trust Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stone-900/80 border border-stone-700 text-xs text-amber-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>100% Student-to-Student Verified Network</span>
            </div>

            {/* Newsletter Subscription */}
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">
                Get Semester Book Alerts & Discounts
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter college email ID..."
                  required
                  className="flex-1 bg-stone-900 border border-stone-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <span>Join</span>
                  <Send className="w-3 h-3" />
                </button>
              </form>
              {subscribed && (
                <p className="text-[11px] text-emerald-400 mt-1">
                  ✓ Successfully subscribed to campus book drops!
                </p>
              )}
            </div>
          </div>

          {/* Column 2: Navigation Links */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-400">
              <li>
                <Link href="/" className="hover:text-amber-300 transition-colors">
                  Home Page
                </Link>
              </li>
              <li>
                <Link href="/books" className="hover:text-amber-300 transition-colors">
                  Explore All Books
                </Link>
              </li>
              <li>
                <Link href="/isbn-search" className="hover:text-amber-300 transition-colors">
                  ISBN Book Search (API)
                </Link>
              </li>
              <li>
                <Link href="/sell" className="hover:text-amber-300 transition-colors">
                  Sell Your Textbooks
                </Link>
              </li>
              <li>
                <Link href="/exchange" className="hover:text-amber-300 transition-colors">
                  Book-for-Book Exchange
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-amber-300 transition-colors">
                  My Orders & Swaps
                </Link>
              </li>
              <li>
                <Link href="/messages" className="hover:text-amber-300 transition-colors">
                  Campus Messages &amp; Chat
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-amber-300 transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-amber-300 transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-amber-300 transition-colors">
                  Student Account &amp; Profile
                </Link>
              </li>
              <li>
                <Link href="/tech-specs" className="text-amber-400 font-bold hover:underline transition-colors flex items-center gap-1">
                  <span>⚛️ React &amp; ▲ Next.js Specs</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Featured Categories */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Categories
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-400">
              <li>
                <Link href="/books?cat=engineering" className="hover:text-amber-300 transition-colors">
                  Engineering Core
                </Link>
              </li>
              <li>
                <Link href="/books?cat=computer-science" className="hover:text-amber-300 transition-colors">
                  Computer Science & IT
                </Link>
              </li>
              <li>
                <Link href="/books?cat=programming" className="hover:text-amber-300 transition-colors">
                  Programming & Coding
                </Link>
              </li>
              <li>
                <Link href="/books?cat=fiction" className="hover:text-amber-300 transition-colors">
                  Fiction & Literature
                </Link>
              </li>
              <li>
                <Link href="/books?cat=competitive-exams" className="hover:text-amber-300 transition-colors">
                  GATE, CAT & UPSC
                </Link>
              </li>
              <li>
                <Link href="/books?cat=school-books" className="hover:text-amber-300 transition-colors">
                  Class 11 & 12 / NCERT
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Help, Safety & Support */}
          <div>
            <h4 className="text-white font-bold text-sm tracking-wider uppercase mb-4 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              Support & Legal
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-400">
              <li>
                <Link href="/#about" className="hover:text-amber-300 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-amber-300 transition-colors">
                  How BookLoop Works
                </Link>
              </li>
              <li>
                <Link href="/#faqs" className="hover:text-amber-300 transition-colors">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link href="/#contact" className="hover:text-amber-300 transition-colors">
                  Contact Campus Team
                </Link>
              </li>
              <li>
                <Link href="/#privacy" className="hover:text-amber-300 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/#terms" className="hover:text-amber-300 transition-colors">
                  Community Guidelines
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Contact info strip */}
        <div className="py-6 border-b border-stone-800 flex flex-wrap items-center justify-between gap-4 text-xs text-stone-400">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-amber-400" />
              <span>support@bookloop.campus.in</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-400" />
              <span>+91 98765 43210 (Mon-Sat, 9am - 7pm)</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-400" />
              <span>Student Activity Center, University Campus</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-stone-400">
            <GraduationCap className="w-4 h-4 text-amber-400" />
            <span>Serving 45+ Engineering & Degree Campuses</span>
          </div>
        </div>

        {/* Bottom Copyright & Disclaimer */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <p>
            © {new Date().getFullYear()} BookLoop Portal. All rights reserved. A student-led open exchange initiative.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/#privacy" className="hover:text-stone-400 transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/#terms" className="hover:text-stone-400 transition-colors">
              Terms of Use
            </Link>
            <span>•</span>
            <Link href="/#safety" className="hover:text-stone-400 transition-colors">
              Campus Safety
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

