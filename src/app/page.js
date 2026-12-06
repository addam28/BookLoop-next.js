"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BookOpen,
  Repeat,
  ArrowRight,
  GraduationCap,
  Search,
  CheckCircle2,
  BadgePercent,
  ArrowLeftRight,
  Leaf,
  MessageSquare,
  Star,
  ChevronRight,
  BookMarked,
  Barcode,
  Clock,
} from "lucide-react";
import SearchBar from "@/components/SearchBar";
import BookMarqueeStrip from "@/components/BookMarqueeStrip";
import CategoryCard from "@/components/CategoryCard";
import BookCard from "@/components/BookCard";
import BookCardSkeleton from "@/components/BookCardSkeleton";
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
  const dbBooks = context?.books || [];
  const booksLoading = Boolean(context?.booksLoading);
  const allBooks = dbBooks.length > 0 ? dbBooks : featuredBooksData;

  const filteredBooks = useMemo(() => {
    return allBooks
      .filter((book) => {
        if (!book) return false;
        if (selectedFilter === "all") return true;
        if (selectedFilter === "exchange") return Boolean(book.availableForExchange);
        return (book.category || "").toLowerCase().replace(/\s+/g, "-") === selectedFilter;
      })
      .slice(0, 8);
  }, [allBooks, selectedFilter]);

  const recentlyAddedBooks = useMemo(() => {
    const source = dbBooks.length > 0 ? [...dbBooks] : [];
    source.sort((a, b) => {
      const timeA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
      return timeB - timeA;
    });
    return source.slice(0, 4);
  }, [dbBooks]);

  const filterTabs = [
    { id: "all", label: "All Books" },
    { id: "computer-science", label: "Computer Science" },
    { id: "engineering", label: "Engineering" },
    { id: "programming", label: "Programming" },
    { id: "fiction", label: "Fiction" },
    { id: "competitive-exams", label: "Competitive Exams" },
    { id: "school-books", label: "School Books" },
    { id: "exchange", label: "Available for Exchange" },
  ];

  return (
    <div className="pb-16">
      {/* =========================================================================
          1. HERO SECTION (Clean editorial bookstore layout matching reference)
         ========================================================================= */}
      <section className="bg-[#FAF8F4] dark:bg-[#0E141B] pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column: Headline, Subtitle, Search & Primary Actions */}
            <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
              <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] text-amber-800 dark:text-amber-400">
                A Peer-to-Peer Campus Book Marketplace
              </p>

              <h1 className="font-book-title text-4xl sm:text-5xl xl:text-6xl font-bold text-[#0F382C] dark:text-stone-100 tracking-tight leading-[1.12]">
                Give Books a{" "}
                <span className="text-amber-700 dark:text-amber-400">
                  Second Life.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-stone-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Buy, sell, and exchange verified semester textbooks, engineering
                manuals, and novels directly with students on your campus. Save up
                to 70% with zero middleman fees.
              </p>

              <div className="pt-1 max-w-xl mx-auto lg:mx-0">
                <SearchBar
                  placeholder="Search by book title, author or ISBN..."
                  showCategories={true}
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
                <Link
                  href="/books"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#0F382C] hover:bg-[#154b3b] active:scale-[0.98] text-amber-300 font-semibold text-sm sm:text-base shadow-sm transition-colors group"
                >
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <span>Browse Books</span>
                  <ArrowRight className="w-4 h-4 text-amber-400 transition-transform group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href="/sell"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white hover:bg-stone-50 active:scale-[0.98] text-stone-900 font-semibold text-sm sm:text-base border border-stone-300 hover:border-[#0F382C] shadow-xs transition-colors"
                >
                  <Repeat className="w-4 h-4 text-amber-700" />
                  <span>Sell Books</span>
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-stone-600 dark:text-slate-400 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  Zero Commission
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  Safe Campus Handovers
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                  Verified Book Conditions
                </span>
              </div>
            </div>

            {/* Right Column: Clean Framed Bookshelf Photography */}
            <div className="lg:col-span-6">
              <div className="relative w-full aspect-[16/10] sm:aspect-[16/10] rounded-2xl overflow-hidden shadow-lg border border-stone-200 dark:border-slate-800 bg-stone-900">
                <Image
                  src="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&q=80&w=1000"
                  alt="Rows of academic textbooks and novels on wooden bookstore shelves"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-stone-950/15 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6 flex flex-wrap items-end justify-between gap-2 text-white">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                      Student-to-Student Shelf
                    </p>
                    <p className="text-base sm:text-lg font-bold text-white leading-snug">
                      Textbooks, Exam Prep & Campus Reads
                    </p>
                  </div>
                  <Link
                    href="/exchange"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 text-stone-900 text-xs font-semibold hover:bg-amber-50 transition-colors"
                  >
                    <Repeat className="w-3.5 h-3.5 text-[#0F382C]" />
                    <span>Book Exchange</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. INFINITE SCROLLING BOOK COVER STRIP (Directly below Hero)
         ========================================================================= */}
      <BookMarqueeStrip books={allBooks} />

      <div className="space-y-16 sm:space-y-20 pt-12 sm:pt-16">
        {/* =========================================================================
            3. FEATURED BOOKS SECTION
           ========================================================================= */}
        <section id="books" className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800 bg-emerald-100/80 px-2.5 py-1 rounded-md mb-2">
                <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                <span>Verified Campus Listings</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C] tracking-tight">
                Featured Books
              </h2>
              <p className="text-sm text-stone-600 mt-1 max-w-xl">
                Popular semester textbooks and reference guides available for direct
                pickup or campus swap.
              </p>
            </div>

            <Link
              href="/books"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F382C] hover:text-amber-700 transition-colors group shrink-0"
            >
              <span>Browse Full Catalog</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 no-scrollbar">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedFilter(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedFilter === tab.id
                    ? "bg-[#0F382C] text-amber-300 shadow-xs"
                    : "bg-white text-stone-700 hover:bg-stone-100 border border-stone-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {booksLoading && dbBooks.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, idx) => (
                <BookCardSkeleton key={idx} />
              ))}
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-2xl border border-stone-200">
              <BookOpen className="w-10 h-10 text-stone-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-stone-800">
                No books listed in this category yet
              </h3>
              <p className="text-xs text-stone-500 mt-1 mb-4">
                Have a textbook in this subject? List it in under a minute.
              </p>
              <Link
                href="/sell"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F382C] text-amber-300 text-xs font-semibold"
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

          <div className="mt-10 text-center">
            <Link
              href="/books"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-lg bg-[#0F382C] hover:bg-[#154e3d] text-amber-300 font-semibold text-sm shadow-xs transition-colors"
            >
              <span>Explore All Books</span>
              <ArrowRight className="w-4 h-4 text-amber-400" />
            </Link>
          </div>
        </section>

        {/* =========================================================================
            4. RECENTLY ADDED BOOKS SECTION (Live newest listings from MongoDB)
           ========================================================================= */}
        <section
          id="recent-books"
          className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-stone-200/80 dark:border-slate-800"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md mb-2">
                <Clock className="w-3.5 h-3.5 text-amber-700" />
                <span>Fresh From Campus Sellers</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C] tracking-tight">
                Recently Added Books
              </h2>
              <p className="text-sm text-stone-600 mt-1 max-w-xl">
                Latest student textbook listings posted across departments.
              </p>
            </div>

            <Link
              href="/books?sort=newest"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F382C] hover:text-amber-700 transition-colors group shrink-0"
            >
              <span>View Newest Listings</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          {booksLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, idx) => (
                <BookCardSkeleton key={idx} />
              ))}
            </div>
          ) : recentlyAddedBooks.length === 0 ? (
            <div className="p-10 text-center bg-white rounded-2xl border border-stone-200">
              <BookOpen className="w-10 h-10 text-stone-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-stone-800">
                No recent listings found yet
              </h3>
              <p className="text-xs text-stone-500 mt-1 mb-4">
                Start selling your completed semester books to reach fellow students.
              </p>
              <Link
                href="/sell"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0F382C] text-amber-300 text-xs font-semibold"
              >
                <span>Sell a Book</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentlyAddedBooks.map((book) => (
                <BookCard key={`recent-${book.id}`} book={book} />
              ))}
            </div>
          )}
        </section>

        {/* =========================================================================
            5. BROWSE BY CATEGORY SECTION
           ========================================================================= */}
        <section
          id="categories"
          className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-stone-200/80 dark:border-slate-800"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md mb-2">
                <BookMarked className="w-3.5 h-3.5 text-amber-700" />
                <span>Browse by Discipline</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C] tracking-tight">
                Browse by Category
              </h2>
              <p className="text-sm text-stone-600 mt-1 max-w-xl">
                Curated textbook collections across Computer Science, Engineering,
                Sciences, Exam Prep, and Literature.
              </p>
            </div>

            <Link
              href="/books"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F382C] hover:text-amber-700 transition-colors group"
            >
              <span>View All Categories</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {categoriesData.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </section>

        {/* =========================================================================
            6. HOW BOOKLOOP WORKS SECTION
           ========================================================================= */}
        <section id="how-it-works" className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#0F382C] dark:bg-[#132922] text-white rounded-2xl p-8 sm:p-12 lg:p-14 border border-emerald-950/30 shadow-md">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-300 bg-white/10 px-3 py-1 rounded-md">
                Simple 3-Step Process
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-3 tracking-tight">
                How BookLoop Works
              </h2>
              <p className="text-sm text-stone-200 mt-2 leading-relaxed">
                Buying and swapping textbooks on campus takes three direct steps
                with zero shipping delays.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {howItWorksSteps.map((stepItem, idx) => (
                <div
                  key={stepItem.step}
                  className="bg-white/10 rounded-xl p-6 border border-white/15 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-3xl font-extrabold text-amber-300/70 font-mono">
                        {stepItem.step}
                      </span>
                      <div className="w-10 h-10 rounded-lg bg-amber-400 text-stone-950 flex items-center justify-center">
                        {idx === 0 && <Search className="w-5 h-5" />}
                        {idx === 1 && <MessageSquare className="w-5 h-5" />}
                        {idx === 2 && <Repeat className="w-5 h-5" />}
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2">
                      {stepItem.title}
                    </h3>
                    <p className="text-xs text-stone-200 leading-relaxed mb-4">
                      {stepItem.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 text-[11px] font-medium text-amber-200 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    <span>{stepItem.highlight}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 pt-6 border-t border-white/15 text-center flex flex-col sm:flex-row items-center justify-center gap-4">
              <p className="text-xs text-stone-200">
                Have books from last semester collecting dust?
              </p>
              <Link
                href="/sell"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-semibold text-xs transition-colors"
              >
                <span>List Your Book Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* =========================================================================
            7. WHY CHOOSE BOOKLOOP SECTION
           ========================================================================= */}
        <section id="about" className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md">
              Built for Campus Communities
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C] mt-3 tracking-tight">
              Why Choose BookLoop
            </h2>
            <p className="text-sm text-stone-600 mt-1 leading-relaxed">
              Practical savings and trustworthy peer handovers for every semester.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {whyBookLoopReasons.map((reason, idx) => (
              <div
                key={reason.title}
                className="bg-white rounded-2xl p-6 border border-stone-200/90 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-lg bg-stone-100 text-[#0F382C] flex items-center justify-center mb-4 border border-stone-200">
                    {idx === 0 && <BadgePercent className="w-5 h-5 text-amber-600" />}
                    {idx === 1 && <ArrowLeftRight className="w-5 h-5 text-emerald-700" />}
                    {idx === 2 && <GraduationCap className="w-5 h-5 text-[#0F382C]" />}
                    {idx === 3 && <Leaf className="w-5 h-5 text-emerald-600" />}
                  </div>

                  <h3 className="text-base font-bold text-stone-900 mb-2">
                    {reason.title}
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed mb-5">
                    {reason.description}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#FAF8F4] border border-stone-200/70">
                  <span className="block text-sm font-extrabold text-[#0F382C]">
                    {reason.stat}
                  </span>
                  <span className="text-[11px] text-stone-500 font-medium">
                    {reason.statLabel}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* =========================================================================
            8. DIRECT ISBN SEARCH & VERIFICATION (Existing Utility Preserved)
           ========================================================================= */}
        <section
          id="isbn-search"
          className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-stone-200/80 dark:border-slate-800"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md mb-2">
                <Barcode className="w-3.5 h-3.5 text-amber-700" />
                <span>Instant Catalog Verification</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C] tracking-tight">
                Direct ISBN Book Lookup
              </h2>
              <p className="text-sm text-stone-600 mt-1 max-w-xl">
                Enter any 10 or 13-digit ISBN to look up edition metadata before
                buying or listing a textbook.
              </p>
            </div>

            <Link
              href="/isbn-search"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F382C] hover:text-amber-700 transition-colors group"
            >
              <span>Dedicated ISBN Portal</span>
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <IsbnSearch isStandalone={true} />
        </section>

        {/* =========================================================================
            9. STUDENT STORIES & FAQs (Preserved concisely)
           ========================================================================= */}
        <section className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#FAF8F4] dark:bg-[#131B24] rounded-2xl p-6 sm:p-10 border border-stone-200/80 dark:border-slate-800">
            <div className="text-center max-w-xl mx-auto mb-8">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C]">
                Trusted Across Campuses
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {testimonialsData.map((t, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-5 border border-stone-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-1 text-amber-400 mb-3">
                      {[...Array(t.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm text-stone-700 leading-relaxed mb-5">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-3 border-t border-stone-100">
                    <img
                      src={t.avatar}
                      alt={t.name}
                      className="w-9 h-9 rounded-full object-cover"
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
            10. FREQUENTLY ASKED QUESTIONS (Preserved)
           ========================================================================= */}
        <section id="faqs" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Common Questions
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C] mt-1">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "How does the book exchange feature work?",
                a: "When listing a book, sellers can mark it as 'Available for Exchange' and specify which textbook they want in return. You can send a direct swap request and meet on campus to exchange books without spending cash.",
              },
              {
                q: "Is there any commission or platform fee on BookLoop?",
                a: "Zero! BookLoop is free for college students. Buyers pay the listed price directly to the student seller via UPI or cash upon physical inspection.",
              },
              {
                q: "Where do students usually meet for handovers?",
                a: "Students agree upon public campus landmarks such as the Central University Library, Student Activity Center, or department canteens.",
              },
              {
                q: "How is book condition verified?",
                a: "Sellers assign condition labels ('New', 'Like New', 'Good', 'Acceptable') with real photos from their device. Buyers inspect pages and binding in person before completing handover.",
              },
            ].map((faq, index) => (
              <details
                key={index}
                className="group bg-white rounded-xl border border-stone-200/90 p-4 transition-colors"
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
            11. CALL TO ACTION SECTION
           ========================================================================= */}
        <section className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#0F382C] dark:bg-[#132922] rounded-2xl p-8 sm:p-12 text-center text-white shadow-md">
            <div className="max-w-2xl mx-auto space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Ready to Give Your Books a Second Life?
              </h2>
              <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                Pass on completed semester textbooks to fellow students or find your
                next study guide at a fraction of retail price.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link
                  href="/sell"
                  className="w-full sm:w-auto px-6 py-3 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-semibold text-sm transition-colors"
                >
                  List a Book for Sale / Swap
                </Link>
                <Link
                  href="/books"
                  className="w-full sm:w-auto px-6 py-3 rounded-lg border border-white/30 hover:bg-white/10 text-white font-semibold text-sm transition-colors"
                >
                  Browse Available Books
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
