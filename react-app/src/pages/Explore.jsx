// src/pages/Explore.jsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import SearchFilterBar from '../components/SearchFilterBar';
import BookCard from '../components/BookCard';
import { featuredBooksData } from '../data/booksData';
import { 
  Compass, 
  BookOpen, 
  RotateCcw, 
  Sparkles, 
  ShieldCheck 
} from 'lucide-react';

/**
 * Explore Page Component
 * 
 * VIVA / PRACTICAL EXPLANATION:
 * -----------------------------
 * 1. useMemo (Memoizing Expensive Calculations):
 *    `filteredBooks` recalculates ONLY when [books, searchQuery, selectedCategory, conditionFilter, exchangeOnly, sortBy]
 *    change. If other component states or re-renders trigger (e.g. preview modal open/close, navbar badges),
 *    the expensive array filter & sort logic is skipped, returning the cached result.
 * 
 * 2. useCallback (Referential Stability):
 *    In JavaScript, functions are objects. On every render of Explore, normal functions are recreated with new memory references.
 *    Passing recreated functions to SearchFilterBar breaks `React.memo(SearchFilterBar)` optimization.
 *    Wrapping handlers in `useCallback` preserves the exact same function reference across renders.
 */
export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State variables
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [sortBy, setSortBy] = useState('featured');
  const [conditionFilter, setConditionFilter] = useState('All');
  const [exchangeOnly, setExchangeOnly] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [books, setBooks] = useState([]);

  // Sync URL parameter if category changes
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [searchParams]);

  // Simulate initial data fetching
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      setBooks(featuredBooksData);
      setLoading(false);
    }, 200);

    return () => clearTimeout(timer);
  }, []);

  // 1. useMemo: Optimized filtered & sorted book calculation
  const filteredBooks = useMemo(() => {
    let result = [...books];

    // Filter by title, author, or ISBN
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          (b.isbn && b.isbn.toLowerCase().includes(q))
      );
    }

    // Filter by Category
    if (selectedCategory !== 'All') {
      result = result.filter(
        (b) => b.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Filter by Condition
    if (conditionFilter !== 'All') {
      result = result.filter((b) => b.condition === conditionFilter);
    }

    // Filter by Barter Availability
    if (exchangeOnly) {
      result = result.filter((b) => b.exchangeAvailable === true);
    }

    // Sort by Price or Rating
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [books, searchQuery, selectedCategory, conditionFilter, exchangeOnly, sortBy]);

  // 2. useCallback: Memoize callback handlers to ensure referential equality for React.memo child
  const handleSearchChange = useCallback((value) => {
    setSearchQuery(value);
  }, []);

  const handleCategoryChange = useCallback((value) => {
    setSelectedCategory(value);
  }, []);

  const handleSortChange = useCallback((value) => {
    setSortBy(value);
  }, []);

  const handleConditionChange = useCallback((value) => {
    setConditionFilter(value);
  }, []);

  const handleExchangeToggle = useCallback(() => {
    setExchangeOnly((prev) => !prev);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('featured');
    setConditionFilter('All');
    setExchangeOnly(false);
    setSearchParams({});
  }, [setSearchParams]);

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold uppercase tracking-wider mb-2">
              <Compass className="w-3.5 h-3.5 text-emerald-700" />
              <span>Campus Marketplace</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
              Explore Available Books
            </h1>
            <p className="text-stone-600 text-sm sm:text-base mt-2 max-w-2xl font-sans">
              Browse pre-loved syllabus textbooks, study guides, and popular reads listed by verified students across departments.
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-stone-500">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Direct Handover
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-amber-600" />
              Save up to 70%
            </span>
          </div>
        </div>

        {/* Memoized Search & Filter Bar with useCallback props */}
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          sortBy={sortBy}
          onSortChange={handleSortChange}
          conditionFilter={conditionFilter}
          onConditionChange={handleConditionChange}
          exchangeOnly={exchangeOnly}
          onExchangeToggle={handleExchangeToggle}
          totalResults={filteredBooks.length}
          onResetFilters={handleResetFilters}
        />

        {/* Books Grid, Skeletons or Empty State */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div 
                key={n} 
                className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-xs animate-pulse space-y-4"
              >
                <div className="aspect-[3/4] bg-stone-200 rounded-xl" />
                <div className="h-4 bg-stone-200 rounded w-3/4" />
                <div className="h-3 bg-stone-200 rounded w-1/2" />
                <div className="h-8 bg-stone-200 rounded-xl mt-4" />
              </div>
            ))}
          </div>
        ) : filteredBooks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 px-6 bg-white rounded-3xl border-2 border-dashed border-stone-200 shadow-sm max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mx-auto">
              <BookOpen className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-2xl font-bold text-slate-900">
              No matching books found
            </h3>
            <p className="text-stone-500 text-sm max-w-md mx-auto leading-relaxed">
              We couldn't find any books matching "{searchQuery || selectedCategory}". Try adjusting your keywords, switching categories, or clearing filters.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <button
                onClick={handleResetFilters}
                className="px-5 py-2.5 bg-[#0F382C] hover:bg-emerald-950 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
              <Link
                to="/"
                className="px-5 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-bold rounded-xl transition-all"
              >
                Back to Homepage
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
