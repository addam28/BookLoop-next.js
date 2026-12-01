"use client";

import React, { useState, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Search,
  Filter,
  SlidersHorizontal,
  X,
  BookOpen,
  ArrowUpDown,
  Sparkles,
  RotateCcw,
  Tag,
  DollarSign,
  ChevronDown,
  Layers,
  Check,
} from "lucide-react";
import BookCard from "@/components/BookCard";
import BookCardSkeleton from "@/components/BookCardSkeleton";
import { categoriesData } from "@/data/booksData";
import { useBookContext } from "@/context/BookContext";

function BooksContent() {
  const { books } = useBookContext();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCat = searchParams.get("cat") || "all";
  const initialQ = searchParams.get("q") || "";

  // State
  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [selectedCondition, setSelectedCondition] = useState("all");
  const [priceRange, setPriceRange] = useState("all"); // 'all' | 'under-300' | '300-500' | 'above-500' | 'custom'
  const [maxPrice, setMaxPrice] = useState(1500);
  const [sortBy, setSortBy] = useState("featured"); // 'featured' | 'price-low' | 'price-high' | 'rating'

  // Filter & Search Logic (Requirements 4 & 5)
  const filteredBooks = useMemo(() => {
    const safeBooks = Array.isArray(books) ? books : [];
    return safeBooks
      .filter((book) => {
        if (!book) return false;
        // Requirement 4: Search by Title, Author, or ISBN
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const matchesTitle = (book.title || "").toLowerCase().includes(q);
          const matchesAuthor = (book.author || "").toLowerCase().includes(q);
          const matchesIsbn = (book.isbn || "").toLowerCase().includes(q);

          if (!matchesTitle && !matchesAuthor && !matchesIsbn) {
            return false;
          }
        }

        // Requirement 5: Filter by Category
        if (selectedCategory !== "all") {
          const bookCatSlug = (book.category || "").toLowerCase().replace(/\s+/g, "-");
          if (bookCatSlug !== selectedCategory) {
            return false;
          }
        }

        // Requirement 5: Filter by Condition
        if (selectedCondition !== "all") {
          if (book.condition !== selectedCondition) {
            return false;
          }
        }

        // Requirement 5: Filter by Price Range
        const price = Number(book.price) || 0;
        if (priceRange === "under-300") {
          if (price > 300) return false;
        } else if (priceRange === "300-500") {
          if (price < 300 || price > 500) return false;
        } else if (priceRange === "above-500") {
          if (price < 500) return false;
        } else if (priceRange === "custom") {
          if (price > maxPrice) return false;
        }

        return true;
      })
      .sort((a, b) => {
        // Requirement 5: Sort by Price (low to high, high to low)
        if (sortBy === "price-low") return (Number(a.price) || 0) - (Number(b.price) || 0);
        if (sortBy === "price-high") return (Number(b.price) || 0) - (Number(a.price) || 0);
        if (sortBy === "rating") return (Number(b.rating) || 0) - (Number(a.rating) || 0);
        return 0; // featured/default order
      });
  }, [
    books,
    searchQuery,
    selectedCategory,
    selectedCondition,
    priceRange,
    maxPrice,
    sortBy,
  ]);

  // Requirement 6: Clear Filters Button
  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedCondition("all");
    setPriceRange("all");
    setMaxPrice(1500);
    setSortBy("featured");
  };

  const isFiltered =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedCondition !== "all" ||
    priceRange !== "all" ||
    sortBy !== "featured";

  return (
    <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Page Header Banner */}
      <div className="bg-gradient-to-br from-[#0F382C] to-[#164839] rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        {/* Decorative backdrop */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-stone-950 text-xs font-bold shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Campus Textbook Exchange & Marketplace</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            Explore Available Books
          </h1>

          <p className="text-stone-200 text-sm sm:text-base leading-relaxed max-w-2xl">
            Browse verified second-hand textbooks, engineering reference manuals,
            and novels listed by students across campuses. Save up to 70% with direct
            handover.
          </p>
        </div>
      </div>

      {/* Search and Filters Control Panel */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-md space-y-6">
        {/* Requirement 4: Search Input (Title, Author, ISBN) */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-2">
            Search Campus Catalog
          </label>
          <div className="relative flex items-center">
            <Search className="w-5 h-5 text-stone-400 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by book title, author, or ISBN (e.g. Algorithms, Cormen, 978-0262033848)..."
              className="w-full pl-12 pr-11 py-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-sm sm:text-base text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#0F382C]/30 focus:border-[#0F382C] focus:bg-white transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 p-1.5 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Requirement 5: Filters Grid (Category, Price Range, Condition, Sort) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-stone-100">
          {/* Category Filter */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-emerald-800" />
              <span>Category</span>
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm font-medium text-stone-800 focus:outline-none focus:border-[#0F382C] focus:bg-white cursor-pointer shadow-xs transition-colors"
            >
              <option value="all">All Disciplines</option>
              <option value="computer-science">Computer Science</option>
              <option value="engineering">Engineering</option>
              <option value="programming">Programming</option>
              <option value="fiction">Fiction</option>
              <option value="competitive-exams">Competitive Exams</option>
              <option value="school-books">School Books</option>
            </select>
          </div>

          {/* Condition Filter */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Book Condition</span>
            </label>
            <select
              value={selectedCondition}
              onChange={(e) => setSelectedCondition(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm font-medium text-stone-800 focus:outline-none focus:border-[#0F382C] focus:bg-white cursor-pointer shadow-xs transition-colors"
            >
              <option value="all">All Conditions</option>
              <option value="Like New">Like New (Mint)</option>
              <option value="Good">Good (Lightly Used)</option>
              <option value="Acceptable">Acceptable (Readable)</option>
            </select>
          </div>

          {/* Price Range Filter */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-amber-600" />
              <span>Price Range</span>
            </label>
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm font-medium text-stone-800 focus:outline-none focus:border-[#0F382C] focus:bg-white cursor-pointer shadow-xs transition-colors"
            >
              <option value="all">All Prices</option>
              <option value="under-300">Under ₹300 (Pocket Friendly)</option>
              <option value="300-500">₹300 - ₹500 (Core Books)</option>
              <option value="above-500">Above ₹500 (Heavy Reference)</option>
              <option value="custom">Custom Max Price Slider</option>
            </select>
          </div>

          {/* Sort By Filter (Price Low-to-High / High-to-Low) */}
          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1.5 flex items-center gap-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-stone-600" />
              <span>Sort Order</span>
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm font-medium text-stone-800 focus:outline-none focus:border-[#0F382C] focus:bg-white cursor-pointer shadow-xs transition-colors"
            >
              <option value="featured">Featured / Relevant</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Top Rated Sellers</option>
            </select>
          </div>
        </div>

        {/* Custom Price Slider if 'custom' is selected */}
        {priceRange === "custom" && (
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 animate-in fade-in duration-200 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-stone-700">
              <span>Maximum Price Cap:</span>
              <span className="text-base text-[#0F382C] font-extrabold">
                ₹{maxPrice}
              </span>
            </div>
            <input
              type="range"
              min="150"
              max="1500"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#0F382C] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-stone-400">
              <span>₹150</span>
              <span>₹750</span>
              <span>₹1,500</span>
            </div>
          </div>
        )}

        {/* Active Filter Chips & Requirement 6: Clear Filters Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-100 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-stone-500">Active Filters:</span>

            {searchQuery && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-stone-100 text-stone-800 font-semibold border border-stone-200">
                "{searchQuery}"
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="hover:text-rose-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedCategory !== "all" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-900 font-semibold border border-emerald-200">
                Category: {selectedCategory}
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className="hover:text-rose-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {selectedCondition !== "all" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 font-semibold border border-amber-200">
                Condition: {selectedCondition}
                <button
                  type="button"
                  onClick={() => setSelectedCondition("all")}
                  className="hover:text-rose-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {priceRange !== "all" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-900 font-semibold border border-blue-200">
                Price: {priceRange}
                <button
                  type="button"
                  onClick={() => setPriceRange("all")}
                  className="hover:text-rose-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}

            {!isFiltered && (
              <span className="text-stone-400 italic">None applied</span>
            )}
          </div>

          {/* Requirement 6: Clear Filters Button */}
          {isFiltered && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold transition-colors shadow-2xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear All Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Catalog Results Header */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-stone-600">
        <p>
          Showing{" "}
          <strong className="text-stone-900 font-extrabold">
            {filteredBooks.length}
          </strong>{" "}
          {filteredBooks.length === 1 ? "book" : "books"} listed on campus
        </p>
      </div>

      {/* Requirement 2: Responsive Grid of Book Cards */}
      {filteredBooks.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 sm:p-16 text-center border border-stone-200 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
            <BookOpen className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-stone-900">
            No matching books found
          </h3>
          <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto leading-relaxed">
            We couldn't find any books matching your search query or filter
            criteria. Try clearing filters or searching with a different term.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow hover:bg-[#154b3a] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Search & Filters</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function BooksPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
          <div className="h-10 w-48 bg-stone-200/80 rounded-xl animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <BookCardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <BooksContent />
    </Suspense>
  );
}
