"use client";

import React, { useState } from "react";
import { Search, X, SlidersHorizontal, BookOpen } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SearchBar({
  initialQuery = "",
  placeholder = "Search by book title, author or ISBN...",
  showCategories = true,
  className = "",
}) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const router = useRouter();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/books?q=${encodeURIComponent(query.trim())}&cat=${selectedCategory}`);
    } else {
      router.push(`/books?cat=${selectedCategory}`);
    }
  };

  const handleClear = () => {
    setQuery("");
  };

  return (
    <form
      onSubmit={handleSearch}
      className={`w-full max-w-3xl bg-white rounded-2xl shadow-xl border border-stone-200/80 p-2 sm:p-2.5 transition-all duration-300 hover:shadow-2xl focus-within:ring-2 focus-within:ring-amber-500/50 focus-within:border-amber-500 ${className}`}
    >
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        {/* Category selector on desktop/tablet */}
        {showCategories && (
          <div className="hidden sm:flex items-center gap-1.5 pl-3 pr-2 py-1.5 border-r border-stone-200 text-stone-600 text-sm font-medium">
            <BookOpen className="w-4 h-4 text-emerald-800" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-transparent text-stone-700 text-xs md:text-sm font-medium focus:outline-none cursor-pointer pr-1"
            >
              <option value="all">All Disciplines</option>
              <option value="engineering">Engineering</option>
              <option value="computer-science">Computer Science</option>
              <option value="programming">Programming</option>
              <option value="fiction">Fiction & Novels</option>
              <option value="competitive-exams">Competitive Exams</option>
              <option value="school-books">School Books</option>
            </select>
          </div>
        )}

        {/* Input area */}
        <div className="relative flex-1 flex items-center">
          <Search className="w-5 h-5 text-stone-400 absolute left-3 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-10 pr-9 py-2.5 sm:py-2 text-stone-800 text-sm sm:text-base placeholder-stone-400 bg-transparent focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-3 p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Search Submit Button */}
        <button
          type="submit"
          className="flex items-center justify-center gap-2 bg-[#0F382C] hover:bg-[#144838] active:scale-[0.98] text-amber-300 font-semibold px-6 py-3 sm:py-2.5 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 text-sm sm:text-base"
        >
          <Search className="w-4 h-4 text-amber-400" />
          <span>Search</span>
        </button>
      </div>

      {/* Quick suggestions tags */}
      <div className="flex flex-wrap items-center gap-1.5 mt-2.5 pt-2 border-t border-stone-100 px-2 text-xs text-stone-500">
        <span className="font-semibold text-stone-400 flex items-center gap-1">
          <SlidersHorizontal className="w-3 h-3" /> Trending on campus:
        </span>
        {["CLRS Algorithms", "Clean Code", "HC Verma", "GATE 2026", "RD Sharma", "Atomic Habits"].map(
          (tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => {
                setQuery(tag);
                router.push(`/books?q=${encodeURIComponent(tag)}`);
              }}
              className="px-2.5 py-0.5 rounded-full bg-stone-100 hover:bg-amber-100 hover:text-amber-900 text-stone-600 transition-colors"
            >
              {tag}
            </button>
          )
        )}
      </div>
    </form>
  );
}

