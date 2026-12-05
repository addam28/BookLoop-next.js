"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  BookOpen,
  ArrowUpDown,
  Sparkles,
  RotateCcw,
  Tag,
  Repeat,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import BookCard from "@/components/BookCard";
import BookCardSkeleton from "@/components/BookCardSkeleton";
import { booksAPI } from "@/lib/api";
import { normalizeBookRecord } from "@/context/BookContext";
import { useDebounce } from "@/hooks/useDebounce";

const CATEGORY_OPTIONS = [
  { value: "all", label: "All Disciplines" },
  { value: "Computer Science", label: "Computer Science" },
  { value: "Engineering", label: "Engineering" },
  { value: "Programming", label: "Programming" },
  { value: "Fiction", label: "Fiction & Novels" },
  { value: "Competitive Exams", label: "Competitive Exams" },
  { value: "School Books", label: "School Books" },
  { value: "Science", label: "Science" },
  { value: "Self Development", label: "Self Development" },
];

const CONDITION_OPTIONS = [
  { value: "all", label: "All Conditions" },
  { value: "New", label: "New (Sealed / Unopened)" },
  { value: "Like New", label: "Like New (Mint)" },
  { value: "Good", label: "Good (Lightly Used)" },
  { value: "Acceptable", label: "Acceptable (Readable)" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "rating", label: "Highest Rated" },
];

function BooksContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("cat") || "all");
  const [selectedCondition, setSelectedCondition] = useState(
    searchParams.get("condition") || "all"
  );
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [exchangeOnly, setExchangeOnly] = useState(searchParams.get("exchange") === "true");
  const [sortBy, setSortBy] = useState(searchParams.get("sortBy") || "newest");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filteredBooks, setFilteredBooks] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const debouncedSearch = useDebounce(searchQuery, 250);
  const debouncedMinPrice = useDebounce(minPrice, 300);
  const debouncedMaxPrice = useDebounce(maxPrice, 300);

  const fetchFilteredBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit: 12,
        sortBy,
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (selectedCategory !== "all") params.category = selectedCategory;
      if (selectedCondition !== "all") params.condition = selectedCondition;
      if (debouncedMinPrice !== "" && !isNaN(Number(debouncedMinPrice))) {
        params.minPrice = Math.max(0, Number(debouncedMinPrice));
      }
      if (debouncedMaxPrice !== "" && !isNaN(Number(debouncedMaxPrice))) {
        params.maxPrice = Math.max(0, Number(debouncedMaxPrice));
      }
      if (exchangeOnly) params.availableForExchange = "true";

      const res = await booksAPI.getAll(params);
      const rawBooks = Array.isArray(res?.books) ? res.books : res?.data || [];
      setFilteredBooks(rawBooks.map(normalizeBookRecord).filter(Boolean));
      setPagination({
        total: res?.pagination?.total ?? rawBooks.length,
        page: res?.pagination?.page ?? page,
        totalPages: res?.pagination?.totalPages ?? 1,
      });
    } catch (err) {
      setError(err.message || "Failed to load books from server.");
      setFilteredBooks([]);
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    selectedCategory,
    selectedCondition,
    debouncedMinPrice,
    debouncedMaxPrice,
    exchangeOnly,
    sortBy,
    page,
  ]);

  useEffect(() => {
    fetchFilteredBooks();
  }, [fetchFilteredBooks]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [
    debouncedSearch,
    selectedCategory,
    selectedCondition,
    debouncedMinPrice,
    debouncedMaxPrice,
    exchangeOnly,
    sortBy,
  ]);

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedCondition("all");
    setMinPrice("");
    setMaxPrice("");
    setExchangeOnly(false);
    setSortBy("newest");
    setPage(1);
    router.replace("/books");
  };

  const applyPricePreset = (min, max) => {
    setMinPrice(min === "" ? "" : String(min));
    setMaxPrice(max === "" ? "" : String(max));
  };

  const activeFilterCount = [
    searchQuery.trim() !== "",
    selectedCategory !== "all",
    selectedCondition !== "all",
    minPrice !== "",
    maxPrice !== "",
    exchangeOnly,
    sortBy !== "newest",
  ].filter(Boolean).length;

  const isPriceRangeInvalid =
    minPrice !== "" &&
    maxPrice !== "" &&
    !isNaN(Number(minPrice)) &&
    !isNaN(Number(maxPrice)) &&
    Number(minPrice) > Number(maxPrice);

  return (
    <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Page Header Banner */}
      <div className="bg-gradient-to-br from-[#0F382C] to-[#164839] rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-stone-950 text-xs font-bold shadow-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Live MongoDB Campus Catalog</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            Explore Available Books
          </h1>

          <p className="text-stone-200 text-sm sm:text-base leading-relaxed max-w-2xl">
            Combine price ranges, physical condition, subject categories, exchange availability, and custom sorting across verified student listings.
          </p>
        </div>
      </div>

      {/* Search & Filter Panel */}
      <div className="bg-white rounded-3xl p-5 sm:p-8 border border-stone-200/90 shadow-md space-y-5">
        {/* Search Input + Mobile Filter Toggle */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <div className="relative flex-1 flex items-center">
            <Search className="w-5 h-5 text-stone-400 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by book title, author, ISBN, or subject..."
              className="w-full pl-12 pr-11 py-3 rounded-2xl bg-stone-50 border border-stone-200 text-sm sm:text-base text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#0F382C]/30 focus:border-[#0F382C] focus:bg-white transition-all"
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

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border border-stone-200 bg-stone-50 text-xs font-bold text-stone-800"
          >
            <SlidersHorizontal className="w-4 h-4 text-amber-600" />
            <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}</span>
          </button>
        </div>

        {/* Multi-Filter Controls */}
        <div
          className={`${
            mobileFiltersOpen ? "block" : "hidden lg:block"
          } pt-4 border-t border-stone-100 space-y-4`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Category / Course */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                <span>Category / Subject</span>
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm font-medium text-stone-800 focus:outline-none focus:border-[#0F382C] focus:bg-white cursor-pointer"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Condition */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Condition</span>
              </label>
              <select
                value={selectedCondition}
                onChange={(e) => setSelectedCondition(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm font-medium text-stone-800 focus:outline-none focus:border-[#0F382C] focus:bg-white cursor-pointer"
              >
                {CONDITION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Price */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-amber-600" />
                <span>Min Price (₹)</span>
              </label>
              <input
                type="number"
                min={0}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="e.g. 100"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm font-medium text-stone-800 focus:outline-none focus:border-[#0F382C] focus:bg-white"
              />
            </div>

            {/* Max Price */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-amber-600" />
                <span>Max Price (₹)</span>
              </label>
              <input
                type="number"
                min={0}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="e.g. 1000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm font-medium text-stone-800 focus:outline-none focus:border-[#0F382C] focus:bg-white"
              />
            </div>

            {/* Sort By */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1.5 flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-stone-600" />
                <span>Sort Books</span>
              </label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-stone-50 text-xs sm:text-sm font-medium text-stone-800 focus:outline-none focus:border-[#0F382C] focus:bg-white cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isPriceRangeInvalid && (
            <p className="text-xs font-semibold text-rose-600 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              Minimum price cannot exceed maximum price.
            </p>
          )}

          {/* Quick Price Presets + Exchange Toggle + Clear Button */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-stone-500">Quick Price:</span>
              <button
                type="button"
                onClick={() => applyPricePreset("", 300)}
                className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                  minPrice === "" && maxPrice === "300"
                    ? "bg-[#0F382C] text-amber-300"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                Under ₹300
              </button>
              <button
                type="button"
                onClick={() => applyPricePreset(300, 600)}
                className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                  minPrice === "300" && maxPrice === "600"
                    ? "bg-[#0F382C] text-amber-300"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                ₹300 – ₹600
              </button>
              <button
                type="button"
                onClick={() => applyPricePreset(600, "")}
                className={`px-3 py-1 rounded-full font-semibold transition-colors cursor-pointer ${
                  minPrice === "600" && maxPrice === ""
                    ? "bg-[#0F382C] text-amber-300"
                    : "bg-stone-100 text-stone-700 hover:bg-stone-200"
                }`}
              >
                ₹600+
              </button>

              <button
                type="button"
                onClick={() => setExchangeOnly((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold transition-colors cursor-pointer ${
                  exchangeOnly
                    ? "bg-amber-400 text-stone-950"
                    : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                }`}
              >
                <Repeat className="w-3 h-3" />
                <span>Exchange Eligible Only</span>
              </button>
            </div>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs border border-rose-200 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear All Filters</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Count Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
        <p className="text-sm font-semibold text-stone-700">
          {loading ? (
            <span>Loading matching books...</span>
          ) : (
            <>
              Showing{" "}
              <span className="font-extrabold text-[#0F382C]">{filteredBooks.length}</span> of{" "}
              <span className="font-extrabold text-stone-900">{pagination.total}</span> matching{" "}
              {pagination.total === 1 ? "book" : "books"}
            </>
          )}
        </p>

        {pagination.totalPages > 1 && (
          <p className="text-xs text-stone-500 font-medium">
            Page {pagination.page} of {pagination.totalPages}
          </p>
        )}
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <BookCardSkeleton key={i} />
          ))}
        </div>
      ) : error ? (
        <div className="bg-white rounded-3xl p-10 border border-rose-200 text-center space-y-4">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h3 className="text-lg font-bold text-stone-900">Unable to load books</h3>
          <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto">{error}</p>
          <button
            type="button"
            onClick={fetchFilteredBooks}
            className="px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : filteredBooks.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-stone-200 text-center space-y-4 shadow-xs">
          <BookOpen className="w-12 h-12 text-stone-300 mx-auto" />
          <h3 className="text-xl font-bold text-stone-900">No books match your active filters</h3>
          <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto">
            Try widening your price range, switching condition, or clearing all filters to view the full campus catalog.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear All Filters</span>
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-stone-200 bg-white text-xs font-bold text-stone-700 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <span className="text-xs font-bold text-stone-600">
                {pagination.page} / {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-stone-200 bg-white text-xs font-bold text-stone-700 disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default function BooksPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <BookCardSkeleton key={i} />
          ))}
        </div>
      }
    >
      <BooksContent />
    </Suspense>
  );
}
