// src/components/FeaturedBooks.jsx
import React, { useState, useEffect, useMemo } from 'react';
import BookCard from './BookCard';
import { booksAPI } from '../api/apiClient';
import { featuredBooksData } from '../data/booksData';
import { Sparkles, ArrowRight, BookOpen, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const FILTER_TABS = ['All', 'Computer Science', 'Electronics', 'Mechanical', 'Novels & Fiction'];

export default function FeaturedBooks() {
  const [activeTab, setActiveTab] = useState('All');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    setLoading(true);
    booksAPI
      .getAll({ limit: 12 })
      .then((res) => {
        if (res && res.books && res.books.length > 0) {
          setBooks(res.books.map(normalizeBook));
        } else {
          setBooks(featuredBooksData.map(normalizeBook));
        }
      })
      .catch(() => {
        setBooks(featuredBooksData.map(normalizeBook));
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const filteredBooks = useMemo(() => {
    if (activeTab === 'All') return books.slice(0, 8);
    return books
      .filter((book) => {
        const cat = book.category?.toLowerCase() || '';
        const tab = activeTab.toLowerCase();
        if (tab === 'novels & fiction') {
          return cat.includes('novel') || cat.includes('fiction') || cat.includes('literature');
        }
        return cat.includes(tab) || tab.includes(cat);
      })
      .slice(0, 8);
  }, [books, activeTab]);

  return (
    <section className="py-16 md:py-24 bg-[#FAF8F4] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header & Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200/80 pb-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              <span>Campus Listings</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Featured Books Near You
            </h2>
            <p className="text-stone-500 text-xs sm:text-sm max-w-lg">
              Hand-picked verified course books and exam prep materials listed by seniors and peers.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  activeTab === tab
                    ? 'bg-[#0F382C] text-white shadow-xs'
                    : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200/80'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Books Grid */}
        {loading ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-stone-200">
            <Loader2 className="w-8 h-8 text-[#0F382C] animate-spin mx-auto" />
            <p className="text-xs text-stone-500 mt-2">Loading campus books...</p>
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 space-y-3">
            <BookOpen className="w-8 h-8 text-stone-400 mx-auto" />
            <p className="text-sm font-semibold text-stone-700">No books found in this category</p>
            <Link
              to="/explore"
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:underline"
            >
              <span>Explore all available books</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <BookCard key={book.id || book._id} book={book} />
            ))}
          </div>
        )}

        {/* Footer CTA */}
        <div className="text-center pt-4">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-white border border-stone-200/90 text-[#0F382C] text-xs font-bold hover:bg-emerald-50 hover:border-emerald-200 transition-all shadow-xs group"
          >
            <span>Browse Complete Campus Book Inventory</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

      </div>
    </section>
  );
}
