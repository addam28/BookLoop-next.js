"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Repeat,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  TrendingUp,
  Award,
  Users,
  Search,
  CheckCircle2,
  BadgePercent,
  ArrowLeftRight,
  Leaf,
  MessageSquare,
  Star,
  MapPin,
  ChevronRight,
  BookMarked,
  Layers,
  HeartHandshake,
  Barcode,
} from "lucide-react";
import SearchBar from "@/components/SearchBar";
import CategoryCard from "@/components/CategoryCard";
import BookCard from "@/components/BookCard";
import IsbnSearch from "@/components/IsbnSearch";
import { useBookContext } from "@/context/BookContext";
import {
  categoriesData,
  featuredBooksData,
  howItWorksSteps,
  whyBookLoopReasons,
  testimonialsData,
} from "@/data/booksData";

export default function Home() {
  const [selectedFilter, setSelectedFilter] = useState("all");
  const context = useBookContext();
  const allBooks = context?.books && context.books.length > 0 ? context.books : featuredBooksData;

  // Filter books dynamically based on selected tab
  const filteredBooks = allBooks.filter((book) => {
    if (!book) return false;
    if (selectedFilter === "all") return true;
    if (selectedFilter === "exchange") return book.availableForExchange;
    return (book.category || "").toLowerCase().replace(/\s+/g, "-") === selectedFilter;
  });

  const filterTabs = [
    { id: "all", label: "All Books" },
    { id: "computer-science", label: "Computer Science" },
    { id: "engineering", label: "Engineering" },
    { id: "programming", label: "Programming" },
    { id: "fiction", label: "Fiction" },
    { id: "competitive-exams", label: "Competitive Exams" },
    { id: "school-books", label: "School Books" },
    { id: "exchange", label: "🔄 Available for Exchange" },
  ];

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* =========================================================================
          1. HERO SECTION
         ========================================================================= */}
      <section className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24 bg-gradient-to-b from-[#FAF8F4] via-[#F4EFE6] to-[#FAF8F4] dark:from-[#0E141B] dark:via-[#141D28] dark:to-[#0E141B] border-b border-stone-200/70 dark:border-slate-800">
        {/* Subtle Decorative Elements */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[800px] h-[350px] bg-gradient-to-r from-amber-200/30 via-emerald-200/20 to-stone-200/40 dark:from-amber-500/10 dark:via-emerald-500/10 dark:to-slate-800/20 blur-3xl pointer-events-none rounded-full" />

        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column: Heading, Subtitle, Search, CTA */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Campus pill */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/80 border border-amber-300/80 text-amber-950 text-xs font-bold tracking-wide shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                <span>The #1 Peer-to-Peer College Book Marketplace</span>
              </div>

              {/* Main Heading */}
              <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold text-[#0F382C] tracking-tight leading-[1.12]">
                Give Books a <br className="hidden sm:inline" />
                <span className="relative inline-block text-amber-600">
                  Second Life
                  <svg
                    className="absolute -bottom-2 left-0 w-full text-amber-400"
                    viewBox="0 0 300 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M5 15C80 5 220 5 295 14"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-stone-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Buy, sell and exchange books with students. Save up to 70% on
                semester textbooks, connect with classmates, and pick up right
                at your campus library or canteen.
              </p>

              {/* Reusable Search Bar */}
              <div className="pt-2">
                <SearchBar
                  placeholder="Search by book title, author or ISBN..."
                  showCategories={true}
                />
              </div>

              {/* Two CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Link
                  href="/books"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#0F382C] hover:bg-[#154b3b] active:scale-[0.98] text-amber-300 font-bold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all duration-200 group"
                >
                  <BookOpen className="w-5 h-5 text-amber-400" />
                  <span>Explore Books</span>
                  <ArrowRight className="w-4 h-4 text-amber-400 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/sell"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white hover:bg-stone-50 active:scale-[0.98] text-stone-900 font-bold text-sm sm:text-base border-2 border-stone-300 hover:border-[#0F382C] shadow-sm hover:shadow transition-all duration-200"
                >
                  <Repeat className="w-5 h-5 text-amber-600" />
                  <span>Start Selling & Swapping</span>
                </Link>
              </div>

              {/* Trust highlights under CTA */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-xs text-stone-600 font-medium">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Zero Middleman Commission</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Safe Campus Handover</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Transparent Condition Badges</span>
                </div>
              </div>
            </div>

            {/* Right Column: Bookstore Visual Showcase */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-md">
                {/* Main Visual Composition: Premium Book Stack + Floating Cards */}
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white dark:border-slate-700/80 bg-stone-900 group">
                  <img
                    src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=800"
                    alt="Campus Library & Bookstore"
                    className="w-full h-[400px] object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A201A] via-stone-900/40 to-transparent" />

                  {/* Overlaid Tagline */}
                  <div className="absolute bottom-5 left-5 right-5 text-white">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 bg-amber-950/70 border border-amber-600/40 px-2 py-0.5 rounded">
                      Featured Campus Shelf
                    </span>
                    <h3 className="text-xl font-bold mt-1 text-white">
                      Top Semester Syllabus Books Ready to Swap
                    </h3>
                    <p className="text-xs text-stone-300 mt-0.5">
                      Verified from seniors at DTU, IITs & NITs
                    </p>
                  </div>
                </div>

                {/* Floating Card 1: Live Exchange Notification */}
                <div className="absolute -top-4 left-2 sm:-top-5 sm:-left-4 md:-left-6 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 sm:p-3.5 shadow-xl border border-stone-200/90 flex items-center gap-2.5 sm:gap-3 animate-in fade-in duration-500 max-w-[200px] sm:max-w-[250px] z-20">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-bold shrink-0">
                    <Repeat className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <span className="text-[9px] sm:text-[10px] uppercase font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.2 rounded">
                      Live Swap
                    </span>
                    <p className="text-[11px] sm:text-xs font-bold text-stone-900 mt-0.5 leading-tight truncate">
                      Clean Code ⇄ CLRS
                    </p>
                    <p className="text-[9px] sm:text-[10px] text-stone-500">Exchanged 4m ago</p>
                  </div>
                </div>

                {/* Floating Card 2: Student Savings Badge */}
                <div className="absolute -bottom-4 right-2 sm:-bottom-6 sm:-right-4 md:-right-6 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 sm:p-3.5 shadow-xl border border-stone-200/90 flex items-center gap-2.5 sm:gap-3 max-w-[200px] sm:max-w-[240px] z-20">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#0F382C] text-amber-300 flex items-center justify-center shrink-0">
                    <BadgePercent className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <p className="text-[11px] sm:text-xs font-extrabold text-[#0F382C] leading-none">
                      Avg. ₹1,800 Saved
                    </p>
                    <p className="text-[9px] sm:text-[10px] text-stone-500 mt-0.5">
                      Per student every semester
                    </p>
                    <div className="flex items-center gap-1 mt-0.5 sm:mt-1 text-[9px] sm:text-[10px] font-bold text-amber-600">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      <span>4.9 / 5 Rating</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Campus Metrics Bar */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 p-5 rounded-2xl bg-white shadow-md border border-stone-200/80">
            <div className="text-center p-2 border-r last:border-0 border-stone-100">
              <span className="block text-2xl sm:text-3xl font-extrabold text-[#0F382C]">
                12,400+
              </span>
              <span className="text-xs text-stone-500 font-medium">
                Books Listed for Sale & Swap
              </span>
            </div>
            <div className="text-center p-2 border-r last:border-0 border-stone-100">
              <span className="block text-2xl sm:text-3xl font-extrabold text-amber-600">
                ₹18 Lakhs+
              </span>
              <span className="text-xs text-stone-500 font-medium">
                Saved by College Students
              </span>
            </div>
            <div className="text-center p-2 border-r last:border-0 border-stone-100">
              <span className="block text-2xl sm:text-3xl font-extrabold text-[#0F382C]">
                45+
              </span>
              <span className="text-xs text-stone-500 font-medium">
                Active University Campuses
              </span>
            </div>
            <div className="text-center p-2">
              <span className="block text-2xl sm:text-3xl font-extrabold text-emerald-700">
                98.4%
              </span>
              <span className="text-xs text-stone-500 font-medium">
                Successful Campus Handover
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. FEATURED CATEGORIES SECTION
         ========================================================================= */}
      <section id="categories" className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md mb-2">
              <BookMarked className="w-3.5 h-3.5 text-amber-700" />
              <span>Browse by Discipline</span>
            </div>
            <h2 className="text-3xl font-extrabold text-[#0F382C] tracking-tight">
              Featured Categories
            </h2>
            <p className="text-sm text-stone-600 mt-1 max-w-xl">
              Curated textbook collections prescribed across B.Tech, BCA, MCA,
              Degree, and Competitive Exam syllabi.
            </p>
          </div>

          <Link
            href="/books"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F382C] hover:text-amber-700 transition-colors group"
          >
            <span>View All Categories</span>
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 6 Reusable Category Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categoriesData.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      {/* =========================================================================
          3. FEATURED BOOKS SECTION (At least 8 cards)
         ========================================================================= */}
      <section id="books" className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/80 px-2.5 py-1 rounded-md mb-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              <span>Verified Campus Listings</span>
            </div>
            <h2 className="text-3xl font-extrabold text-[#0F382C] tracking-tight">
              Featured Books on Campus
            </h2>
            <p className="text-sm text-stone-600 mt-1 max-w-xl">
              Recently listed textbooks and bestseller titles available for
              immediate cash pickup or peer-to-peer exchange.
            </p>
          </div>

          {/* Quick link */}
          <Link
            href="/books"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F382C] hover:text-amber-700 transition-colors group"
          >
            <span>See All ({featuredBooksData.length}+ Books)</span>
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                selectedFilter === tab.id
                  ? "bg-[#0F382C] text-amber-300 shadow-sm"
                  : "bg-white text-stone-700 hover:bg-stone-100 border border-stone-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Books Grid: Displays 8+ book cards */}
        {filteredBooks.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-stone-200">
            <BookOpen className="w-12 h-12 text-stone-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-stone-800">
              No books listed in this category yet
            </h3>
            <p className="text-xs text-stone-500 mt-1 mb-4">
              Be the first student to list a book in this category and earn money!
            </p>
            <Link
              href="/sell"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold"
            >
              <span>List a Book Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}

        {/* View All Button */}
        <div className="mt-12 text-center">
          <Link
            href="/books"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-[#0F382C] hover:bg-[#154e3d] text-amber-300 font-bold text-sm shadow-md hover:shadow-lg transition-all"
          >
            <span>Explore Entire Campus Catalog</span>
            <ArrowRight className="w-4 h-4 text-amber-400" />
          </Link>
        </div>
      </section>

      {/* =========================================================================
          4. DEDICATED ISBN SEARCH SECTION (Open Library Live Lookup)
         ========================================================================= */}
      <section id="isbn-search" className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md mb-2">
              <Barcode className="w-3.5 h-3.5 text-amber-700" />
              <span>Instant Catalog Verification</span>
            </div>
            <h2 className="text-3xl font-extrabold text-[#0F382C] tracking-tight">
              Direct ISBN Book Lookup
            </h2>
            <p className="text-sm text-stone-600 mt-1 max-w-xl">
              Holding a textbook right now? Enter its 10 or 13-digit ISBN to pull
              verified metadata via the Open Library API and list it in seconds.
            </p>
          </div>

          <Link
            href="/isbn-search"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0F382C] hover:text-amber-700 transition-colors group"
          >
            <span>Dedicated ISBN Portal</span>
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Embedded Live ISBN Search Box */}
        <IsbnSearch isStandalone={true} />
      </section>

      {/* =========================================================================
          5. HOW IT WORKS (3 Simple Steps)
         ========================================================================= */}
      <section
        id="how-it-works"
        className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8"
      >
        <div className="bg-gradient-to-br from-[#0F382C] to-[#12362b] text-white rounded-3xl p-8 sm:p-12 lg:p-16 shadow-2xl relative overflow-hidden">
          {/* Decorative background glows */}
          <div className="absolute -top-24 -right-24 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto mb-12 relative z-10">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-950/80 border border-amber-600/40 px-3 py-1 rounded-full">
              Seamless 3-Step Process
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3 tracking-tight">
              How BookLoop Works
            </h2>
            <p className="text-sm text-stone-300 mt-2 leading-relaxed">
              Exchanging and buying books on your campus takes just 3 simple
              steps without any complicated delivery or payment delays.
            </p>
          </div>

          {/* 3 Step Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
            {howItWorksSteps.map((stepItem, idx) => (
              <div
                key={stepItem.step}
                className="relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/15 hover:border-amber-400/50 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  {/* Step number and icon */}
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-4xl font-black text-amber-400/40 font-mono">
                      {stepItem.step}
                    </span>
                    <div className="w-12 h-12 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-bold shadow-md">
                      {idx === 0 && <Search className="w-6 h-6" />}
                      {idx === 1 && <MessageSquare className="w-6 h-6" />}
                      {idx === 2 && <Repeat className="w-6 h-6" />}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-xl font-bold text-white mb-2">
                    {stepItem.title}
                  </h3>
                  <p className="text-xs text-stone-300 leading-relaxed mb-4">
                    {stepItem.description}
                  </p>
                </div>

                {/* Highlight footer */}
                <div className="pt-3 border-t border-white/10 text-[11px] font-semibold text-amber-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{stepItem.highlight}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom callout inside banner */}
          <div className="mt-12 pt-8 border-t border-white/15 text-center flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
            <p className="text-xs text-stone-300">
              Have books from last semester collecting dust?
            </p>
            <Link
              href="/sell"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs shadow-md transition-colors"
            >
              <span>List Your Book in 60 Seconds</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. WHY BOOKLOOP (4 Key Pillars)
         ========================================================================= */}
      <section id="about" className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md mb-2">
            <Award className="w-3.5 h-3.5 text-amber-700" />
            <span>Built by Students, for Students</span>
          </div>
          <h2 className="text-3xl font-extrabold text-[#0F382C] tracking-tight">
            Why College Students Choose BookLoop
          </h2>
          <p className="text-sm text-stone-600 mt-1 leading-relaxed">
            The smartest, most sustainable, and cost-effective way to get your
            complete semester reading list sorted.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {whyBookLoopReasons.map((reason, idx) => (
            <div
              key={reason.title}
              className="bg-white rounded-2xl p-6 border border-stone-200/90 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
            >
              <div>
                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4 border border-amber-200/50">
                  {idx === 0 && <BadgePercent className="w-6 h-6 text-amber-600" />}
                  {idx === 1 && <ArrowLeftRight className="w-6 h-6 text-emerald-700" />}
                  {idx === 2 && <GraduationCap className="w-6 h-6 text-[#0F382C]" />}
                  {idx === 3 && <Leaf className="w-6 h-6 text-emerald-600" />}
                </div>

                {/* Title and Description */}
                <h3 className="text-lg font-bold text-stone-900 mb-2">
                  {reason.title}
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed mb-6">
                  {reason.description}
                </p>
              </div>

              {/* Metric Card at bottom */}
              <div className="p-3 rounded-xl bg-[#FAF8F4] border border-stone-200/70">
                <span className="block text-sm font-extrabold text-[#0F382C]">
                  {reason.stat}
                </span>
                <span className="text-[10px] text-stone-500 font-medium">
                  {reason.statLabel}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =========================================================================
          6. CAMPUS STUDENT REVIEWS / TESTIMONIALS
         ========================================================================= */}
      <section className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#FAF8F4] dark:bg-[#131B24] rounded-3xl p-8 sm:p-12 border border-stone-200/80 dark:border-slate-800 shadow-sm">
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md">
              Real Campus Experiences
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C] mt-2">
              Loved by Students Across Top Colleges
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonialsData.map((t, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed italic mb-6">
                    "{t.quote}"
                  </p>
                </div>

                <div className="flex items-center gap-3 pt-4 border-t border-stone-100">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-700/30"
                  />
                  <div>
                    <h4 className="font-bold text-xs text-stone-900">{t.name}</h4>
                    <p className="text-[11px] text-stone-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. FREQUENTLY ASKED QUESTIONS (Accordion/FAQ preview)
         ========================================================================= */}
      <section id="faqs" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Got Questions?
          </span>
          <h2 className="text-3xl font-extrabold text-[#0F382C] mt-1">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {[
            {
              q: "How does the book exchange feature work?",
              a: "When listing a book, sellers can mark it as 'Available for Exchange' and specify which textbook they want in return (e.g. Operating Systems for Algorithms). You can send a direct swap request and meet on campus to exchange books without spending cash.",
            },
            {
              q: "Is there any commission or platform fee on BookLoop?",
              a: "Zero! BookLoop is 100% free for college students. Buyers pay the exact listed price directly to the student seller via UPI or cash upon physical inspection.",
            },
            {
              q: "Where do students usually meet for handovers?",
              a: "Students agree upon safe, well-lit campus landmarks such as the Central University Library, Student Activity Center, or main department canteens.",
            },
            {
              q: "How is the book condition verified?",
              a: "Sellers assign transparent condition badges ('Like New', 'Good', 'Acceptable') accompanied by real photos. Buyers inspect the binding, pages, and markings in person before concluding the transaction.",
            },
          ].map((faq, index) => (
            <details
              key={index}
              className="group bg-white rounded-2xl border border-stone-200/90 p-4 transition-all duration-200 open:shadow-md"
            >
              <summary className="font-bold text-sm text-stone-900 cursor-pointer list-none flex items-center justify-between">
                <span>{faq.q}</span>
                <span className="w-6 h-6 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 group-open:rotate-90 transition-transform">
                  ›
                </span>
              </summary>
              <p className="text-xs text-stone-600 mt-3 pt-3 border-t border-stone-100 leading-relaxed">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* =========================================================================
          8. BOTTOM CTA BANNER
         ========================================================================= */}
      <section className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#0F382C] rounded-3xl p-8 sm:p-12 text-center text-white shadow-xl relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to Give Your Books a Second Life?
            </h2>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              Join thousands of students saving money and recycling textbooks
              across campuses. It takes less than 60 seconds to list your first book.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
              <Link
                href="/sell"
                className="w-full sm:w-auto px-7 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-sm shadow-md transition-colors"
              >
                List a Book for Sale / Swap
              </Link>
              <Link
                href="/books"
                className="w-full sm:w-auto px-7 py-3 rounded-xl border border-white/30 hover:bg-white/10 text-white font-bold text-sm transition-colors"
              >
                Browse Available Books
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
