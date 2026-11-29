// src/components/FeaturedBooks.jsx
import React, { useState, useMemo } from 'react';
import BookCard from './BookCard';
import { featuredBooksData } from '../data/booksData';
import { useCart } from '../context/CartContext';
import { 
  Sparkles, 
  X, 
  ShoppingCart, 
  Star, 
  MapPin, 
  BookOpen 
} from 'lucide-react';

export default function FeaturedBooks({ 
  selectedCategory, 
  onSelectCategory, 
  searchQuery = ''
}) {
  const [activeTab, setActiveTab] = useState('All');
  const [previewBook, setPreviewBook] = useState(null);
  const { addToCart } = useCart();

  const categoriesTabs = ['All', 'Programming', 'Fiction', 'Science', 'Self Development', 'Competitive Exams'];

  const currentCategory = selectedCategory || (activeTab === 'All' ? null : activeTab);

  const filteredBooks = useMemo(() => {
    return featuredBooksData.filter((book) => {
      const matchesCategory = currentCategory 
        ? book.category.toLowerCase() === currentCategory.toLowerCase()
        : true;

      const query = searchQuery.trim().toLowerCase();
      const matchesSearch = query
        ? book.title.toLowerCase().includes(query) ||
          book.author.toLowerCase().includes(query) ||
          book.category.toLowerCase().includes(query) ||
          (book.isbn && book.isbn.toLowerCase().includes(query))
        : true;

      return matchesCategory && matchesSearch;
    });
  }, [currentCategory, searchQuery]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (selectedCategory && onSelectCategory) {
      onSelectCategory(tab === 'All' ? null : tab);
    }
  };

  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading & Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Campus Verified</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Featured Books on Campus
            </h2>
            <p className="text-stone-600 text-sm sm:text-base mt-2">
              Hand-picked verified listings from students across semester branches.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-stone-100/90 p-1.5 rounded-2xl border border-stone-200">
            {categoriesTabs.map((tab) => {
              const isActive = (selectedCategory ? selectedCategory === tab : activeTab === tab) || 
                               (selectedCategory === null && activeTab === 'All' && tab === 'All');
              return (
                <button
                  key={tab}
                  onClick={() => handleTabChange(tab)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#0F382C] text-white shadow-xs'
                      : 'text-stone-600 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        {/* Books Grid */}
        {filteredBooks.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onQuickView={(b) => setPreviewBook(b)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-stone-50 rounded-3xl border-2 border-dashed border-stone-200 p-8">
            <BookOpen className="w-12 h-12 text-stone-300 mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-slate-800">
              No books found
            </h3>
            <p className="text-stone-500 text-sm mt-1 max-w-md mx-auto">
              We couldn't find any books matching your selected filters. Try choosing "All" or clearing your search.
            </p>
            <button
              onClick={() => {
                setActiveTab('All');
                if (onSelectCategory) onSelectCategory(null);
              }}
              className="mt-4 px-4 py-2 bg-[#0F382C] text-white text-xs font-bold rounded-xl"
            >
              Reset Filters
            </button>
          </div>
        )}

      </div>

      {/* Quick View Modal */}
      {previewBook && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setPreviewBook(null)}
        >
          <div 
            className="relative bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-stone-200 p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setPreviewBook(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              <div className="sm:col-span-5 aspect-[3/4] rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 shadow-sm">
                <img
                  src={previewBook.coverImage}
                  alt={previewBook.title}
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600";
                  }}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="sm:col-span-7 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                    {previewBook.category}
                  </span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700">
                    {previewBook.condition}
                  </span>
                </div>

                <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                  {previewBook.title}
                </h3>
                <p className="text-xs text-stone-500">
                  by <span className="font-semibold text-slate-800">{previewBook.author}</span>
                </p>

                <div className="flex items-center gap-1.5 text-xs text-amber-500 font-bold">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{previewBook.rating}</span>
                  <span className="text-stone-400 font-normal">({previewBook.reviewsCount} reviews)</span>
                </div>

                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed pt-1">
                  {previewBook.description}
                </p>

                {previewBook.seller && (
                  <div className="flex items-center gap-2.5 p-3 rounded-xl bg-stone-50 border border-stone-200/80">
                    <img
                      src={previewBook.seller.avatar}
                      alt={previewBook.seller.name}
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150";
                      }}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div className="text-xs">
                      <p className="font-bold text-slate-800">{previewBook.seller.name}</p>
                      <p className="text-stone-500 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-stone-400" />
                        {previewBook.seller.campus}
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-stone-200 flex items-center justify-between">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-black text-slate-900 font-mono">
                        ₹{previewBook.price}
                      </span>
                      {previewBook.originalPrice && (
                        <span className="text-xs text-stone-400 line-through">
                          ₹{previewBook.originalPrice}
                        </span>
                      )}
                    </div>
                    {previewBook.discount && (
                      <span className="text-[11px] font-bold text-emerald-600">
                        {previewBook.discount}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      addToCart(previewBook);
                      setPreviewBook(null);
                    }}
                    className="px-5 py-2.5 bg-[#0F382C] hover:bg-emerald-950 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition-all"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </button>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
