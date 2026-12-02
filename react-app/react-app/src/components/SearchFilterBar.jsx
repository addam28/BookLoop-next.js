// src/components/SearchFilterBar.jsx
import React, { useRef, useEffect } from 'react';
import { 
  Search, 
  X, 
  RotateCcw, 
  Repeat, 
  Keyboard 
} from 'lucide-react';
import { academicCategories } from '../data/booksData';

/**
 * SearchFilterBar Component
 * 
 * VIVA / PRACTICAL EXPLANATION:
 * -----------------------------
 * 1. React.memo (Higher Order Component):
 *    Wraps this component so React skips re-rendering it if its incoming props
 *    (searchQuery, selectedCategory, sortBy, etc.) haven't changed by shallow comparison.
 *    Works in synergy with useCallback() in the parent (Explore.jsx) to ensure function
 *    references remain stable across renders.
 * 
 * 2. useRef (Direct DOM Access):
 *    `inputRef = useRef(null)` creates a mutable ref object whose `.current` property
 *    persists across re-renders. We use it for imperatively calling `.focus()` on the
 *    HTML input element when clicking the keyboard shortcut pill or clearing text.
 */
function SearchFilterBar({
  searchQuery,
  onSearchChange,
  setSearchQuery,
  selectedCategory,
  onCategoryChange,
  setSelectedCategory,
  sortBy,
  onSortChange,
  setSortBy,
  conditionFilter,
  onConditionChange,
  setConditionFilter,
  exchangeOnly,
  onExchangeToggle,
  setExchangeOnly,
  totalResults,
  onResetFilters,
  onReset
}) {
  const handleSearch = onSearchChange || setSearchQuery || (() => {});
  const handleCategory = onCategoryChange || setSelectedCategory || (() => {});
  const handleSort = onSortChange || setSortBy || (() => {});
  const handleCondition = onConditionChange || setConditionFilter || (() => {});
  const handleExchange = onExchangeToggle || (setExchangeOnly ? () => setExchangeOnly((prev) => !prev) : (() => {}));
  const handleReset = onResetFilters || onReset || (() => {});

  // useRef hook to demonstrate imperative DOM access
  const searchInputRef = useRef(null);

  // Focus helper
  const handleFocusClick = () => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  };

  // Keyboard shortcut listener: Pressing '/' focuses the search box
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Focus if '/' is pressed and user is not already typing in another input
      if (e.key === '/' && document.activeElement !== searchInputRef.current && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
        if (searchInputRef.current) {
          searchInputRef.current.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isFiltered = 
    searchQuery.trim() !== '' || 
    selectedCategory !== 'All' || 
    sortBy !== 'featured' || 
    conditionFilter !== 'All' || 
    exchangeOnly;

  return (
    <div className="bg-white rounded-3xl p-5 md:p-6 border border-stone-200/90 shadow-sm space-y-4">
      {/* Top Row: Search Input with useRef attachment */}
      <div className="relative flex items-center bg-stone-50 rounded-2xl border border-stone-200 focus-within:border-[#0F382C] focus-within:bg-white focus-within:shadow-md transition-all">
        <Search className="w-5 h-5 text-stone-400 ml-4 shrink-0" />
        
        {/* Input attached to searchInputRef */}
        <input
          ref={searchInputRef}
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search by book title, author, or keywords..."
          className="w-full px-3 py-3.5 text-sm text-slate-800 placeholder-stone-400 focus:outline-hidden bg-transparent"
        />

        {/* Clear & Focus shortcuts */}
        <div className="flex items-center gap-1.5 mr-3">
          {searchQuery ? (
            <button
              onClick={() => {
                handleSearch('');
                handleFocusClick(); // Re-focus after clearing
              }}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200 transition-colors"
              title="Clear search (Refocus input)"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFocusClick}
              title="Press '/' to focus"
              className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-md bg-stone-200/70 hover:bg-stone-200 text-[10px] font-mono text-stone-600 transition-colors cursor-pointer"
            >
              <Keyboard className="w-3 h-3 text-stone-500" />
              <span>Press /</span>
            </button>
          )}
        </div>
      </div>

      {/* Second Row: Filters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
        {/* Category Filter */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
            Category
          </label>
          <select
            value={selectedCategory}
            onChange={(e) => handleCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-slate-800 focus:outline-hidden focus:border-[#0F382C] hover:border-stone-300 transition-all cursor-pointer"
          >
            <option value="All">All Categories</option>
            {academicCategories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Price / Rating Sorting */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
            Sort By Price / Rating
          </label>
          <select
            value={sortBy}
            onChange={(e) => handleSort(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-slate-800 focus:outline-hidden focus:border-[#0F382C] hover:border-stone-300 transition-all cursor-pointer"
          >
            <option value="featured">Featured / Best Match</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated ★</option>
          </select>
        </div>

        {/* Condition Filter */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-1">
            Condition
          </label>
          <select
            value={conditionFilter}
            onChange={(e) => handleCondition(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-slate-800 focus:outline-hidden focus:border-[#0F382C] hover:border-stone-300 transition-all cursor-pointer"
          >
            <option value="All">All Conditions</option>
            <option value="Like New">Like New</option>
            <option value="Good">Good</option>
            <option value="Acceptable">Acceptable</option>
          </select>
        </div>

        {/* Barter Toggle & Reset */}
        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={handleExchange}
            className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              exchangeOnly
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold shadow-xs'
                : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300'
            }`}
          >
            <Repeat className={`w-3.5 h-3.5 ${exchangeOnly ? 'text-emerald-700' : 'text-stone-400'}`} />
            <span>Barter Only</span>
          </button>

          {isFiltered && (
            <button
              onClick={handleReset}
              title="Reset all filters"
              className="py-2.5 px-3 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-all flex items-center gap-1 shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Result Info Bar */}
      <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
        <div>
          Showing <span className="font-bold text-slate-800">{totalResults}</span> book{totalResults === 1 ? '' : 's'} available on campus
        </div>

        {isFiltered && (
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-semibold text-emerald-800">
              Active Filters Applied
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// React.memo optimization: Prevents unnecessary re-renders when parent states change
export default React.memo(SearchFilterBar);
