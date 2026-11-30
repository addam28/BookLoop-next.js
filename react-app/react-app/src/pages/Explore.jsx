// src/pages/Explore.jsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import SearchFilterBar from '../components/SearchFilterBar';
import BookCard from '../components/BookCard';
import { booksAPI } from '../api/apiClient';
import { featuredBooksData } from '../data/booksData';
import { 
  Compass, 
  BookOpen, 
  RotateCcw, 
  Sparkles, 
  ShieldCheck,
  Loader2,
  AlertCircle
} from 'lucide-react';

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // State variables
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [sortBy, setSortBy] = useState('featured');
  const [conditionFilter, setConditionFilter] = useState('All');
  const [exchangeOnly, setExchangeOnly] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [books, setBooks] = useState([]);

  // Sync URL parameter if category changes
  useEffect(() => {
    const categoryParam = searchParams.get('category');
    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
  }, [searchParams]);

  // Normalize book for consistent rendering
  const normalizeBook = (b) => {
    if (!b) return null;
    return {
      ...b,
      id: b._id || b.id,
      _id: b._id || b.id,
      coverImage:
        b.image ||
        b.coverImage ||
        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600',
      price: Number(b.price || 0),
      originalPrice:
        Number(b.originalPrice) || Math.round(Number(b.price || 0) * 1.4),
      rating: b.rating || 4.5,
      reviewsCount: b.reviewsCount || 10,
    };
  };

  // Fetch books from backend GET /api/books
  const fetchAllBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await booksAPI.getAll();
      if (res && res.books && res.books.length > 0) {
        setBooks(res.books.map(normalizeBook));
      } else {
        // If database has 0 books yet, fallback to featuredBooksData
        setBooks(featuredBooksData.map(normalizeBook));
      }
    } catch (err) {
      console.warn('Backend unavailable, using local catalogue fallback:', err);
      setBooks(featuredBooksData.map(normalizeBook));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllBooks();
  }, [fetchAllBooks]);

  // 1. useMemo: Optimized filtered & sorted book calculation
  const filteredBooks = useMemo(() => {
    let result = [...books];

    // Filter by title, author, or ISBN
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (b) =>
          b.title?.toLowerCase().includes(q) ||
          b.author?.toLowerCase().includes(q) ||
          b.category?.toLowerCase().includes(q) ||
          (b.isbn && b.isbn.toLowerCase().includes(q))
      );
    }

    // Filter by Category
    if (selectedCategory !== 'All') {
      result = result.filter(
        (b) => b.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Filter by Condition
    if (conditionFilter !== 'All') {
      result = result.filter((b) => b.condition === conditionFilter);
    }

    // Filter by Barter Availability
    if (exchangeOnly) {
      result = result.filter((b) => b.exchangeAvailable !== false);
    }

    // Sort criteria
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'featured':
      default:
        break;
    }

    return result;
  }, [books, searchQuery, selectedCategory, conditionFilter, exchangeOnly, sortBy]);

  // 2. useCallback: Memoized filter handlers
  const handleCategoryChange = useCallback((category) => {
    setSelectedCategory(category);
    setSearchParams(category === 'All' ? {} : { category });
  }, [setSearchParams]);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('All');
    setConditionFilter('All');
    setExchangeOnly(false);
    setSortBy('featured');
    setSearchParams({});
  }, [setSearchParams]);

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-[#0F382C] to-emerald-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-amber-400/10 to-transparent pointer-events-none" />
          <div className="relative z-10 max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-xs text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5" />
              <span>Campus Book Market</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-black text-amber-50">
              Find Textbooks from Verified Peers
            </h1>
            <p className="text-stone-300 text-xs sm:text-sm leading-relaxed">
              Browse pre-loved engineering, management, and literature textbooks listed by students in your college. Pay zero platform fee and meet safely on campus.
            </p>
          </div>
        </div>

        {/* Search, Filter, and Sort Toolbar */}
        <SearchFilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedCategory={selectedCategory}
          onCategoryChange={handleCategoryChange}
          conditionFilter={conditionFilter}
          onConditionChange={setConditionFilter}
          exchangeOnly={exchangeOnly}
          onExchangeToggle={() => setExchangeOnly((prev) => !prev)}
          sortBy={sortBy}
          onSortChange={setSortBy}
          onResetFilters={handleResetFilters}
          totalResults={filteredBooks.length}
          // Backwards compatibility props
          setSearchQuery={setSearchQuery}
          setSelectedCategory={handleCategoryChange}
          setConditionFilter={setConditionFilter}
          setExchangeOnly={setExchangeOnly}
          setSortBy={setSortBy}
          onReset={handleResetFilters}
        />

        {/* Main Content Area */}
        {loading ? (
          <div className="bg-white rounded-3xl p-16 border border-stone-200 text-center space-y-4">
            <Loader2 className="w-10 h-10 text-[#0F382C] animate-spin mx-auto" />
            <p className="text-sm font-semibold text-stone-600">Loading campus book catalogue...</p>
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 border-2 border-dashed border-stone-200 text-center space-y-4 max-w-md mx-auto my-12">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
              <BookOpen className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-xl font-bold text-slate-900">
              No textbooks matched your filter
            </h3>
            <p className="text-xs text-stone-500 leading-relaxed">
              We couldn't find any books matching "{searchQuery || selectedCategory}". Try loosening your search criteria or resetting filters.
            </p>
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] text-white text-xs font-bold hover:bg-emerald-950 transition-colors shadow-xs"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset All Filters</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-stone-500 px-1">
              <span>Showing <strong>{filteredBooks.length}</strong> available listings</span>
              <span className="flex items-center gap-1.5 text-emerald-800 font-medium">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Verified Student Listings
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredBooks.map((book) => (
                <BookCard key={book.id || book._id} book={book} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
