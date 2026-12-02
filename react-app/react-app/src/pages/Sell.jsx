// src/pages/Sell.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  PlusCircle, 
  Search, 
  Sparkles, 
  CheckCircle2, 
  BookOpen, 
  AlertCircle, 
  Loader2, 
  Globe 
} from 'lucide-react';
import { academicCategories } from '../data/booksData';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useIsbnLookup, SAMPLE_ISBNS } from '../hooks/useIsbnLookup';
import { booksAPI } from '../api/apiClient';

/**
 * Sell Page Component
 * 
 * VIVA / PRACTICAL EXPLANATION:
 * -----------------------------
 * Open Library API Integration with Custom Hook (useIsbnLookup):
 * Demonstrates real-world asynchronous API data fetching, custom hook consumption,
 * and managing all 3 critical API lifecycle states:
 * 1. Loading State (animated spinner while contacting openlibrary.org)
 * 2. Error State (graceful fallback banner with network/not found info)
 * 3. Empty / Success State (autofills controlled inputs with fetched book metadata)
 */
export default function Sell() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { currentUser } = useAuth();

  // Controlled form state
  const [isbnInput, setIsbnInput] = useState('');
  const [activeIsbnSearch, setActiveIsbnSearch] = useState('');

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState('Programming');
  const [condition, setCondition] = useState('Good');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [exchangeAvailable, setExchangeAvailable] = useState(true);
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState('https://images.unsplash.com/photo-1532012164546-f432f2e3777f?auto=format&fit=crop&q=80&w=600');
  const [submitted, setSubmitted] = useState(false);

  // Consume custom API hook
  const { book: apiBook, loading: apiLoading, error: apiError } = useIsbnLookup(activeIsbnSearch);

  // When API successfully returns data, autofill form
  useEffect(() => {
    if (apiBook) {
      setTitle(apiBook.title || '');
      setAuthor(apiBook.author || '');
      if (apiBook.category) {
        const matchedCat = academicCategories.find(
          (c) => c.name.toLowerCase() === apiBook.category.toLowerCase()
        );
        if (matchedCat) {
          setCategory(matchedCat.name);
        }
      }
      if (apiBook.coverUrl) setCoverImage(apiBook.coverUrl);
      setDescription(
        `Published by ${apiBook.publishers?.join(', ') || 'Academic Press'} (${apiBook.publishDate || 'N/A'}). ` +
        (apiBook.pages ? `${apiBook.pages} pages. ` : '') +
        'Verified textbook listing.'
      );
      showToast(`Autofilled "${apiBook.title}" from Open Library API!`, 'success');
    }
  }, [apiBook, showToast]);

  // Trigger search
  const handleTriggerIsbnLookup = () => {
    const cleaned = isbnInput.replace(/[-\s]/g, '').trim();
    if (cleaned.length >= 10) {
      setActiveIsbnSearch(cleaned);
    } else {
      showToast('Please enter a valid 10 or 13-digit ISBN.', 'error');
    }
  };

  const handleQuickIsbnClick = (sampleIsbn) => {
    setIsbnInput(sampleIsbn);
    setActiveIsbnSearch(sampleIsbn.replace(/[-\s]/g, ''));
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !price) {
      showToast('Please fill in at least the Title and Selling Price.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        author: author.trim() || 'Unknown Author',
        ISBN: isbnInput.trim() || undefined,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : Math.round(Number(price) * 1.4),
        category,
        condition,
        description: description.trim(),
        image: coverImage,
      };

      await booksAPI.create(payload);
      showToast(`Published "${title.slice(0, 20)}..." to your Dashboard!`, 'success');
      setSubmitted(true);
    } catch (err) {
      showToast(err.message || 'Failed to publish listing to campus backend', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-10 md:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center space-y-2 mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold uppercase tracking-wider">
            <PlusCircle className="w-3.5 h-3.5 text-emerald-700" />
            <span>Campus Seller Portal</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900">
            List a Book for Sale or Barter
          </h1>
          <p className="text-stone-600 text-xs sm:text-sm max-w-lg mx-auto">
            Sell your semester textbooks directly to students in your college. Zero platform fee, instant listings.
          </p>
        </div>

        {submitted ? (
          <div className="bg-white rounded-3xl p-8 border border-stone-200 text-center space-y-4 shadow-sm animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-slate-900">
              Listing Created Successfully!
            </h2>
            <p className="text-stone-600 text-xs sm:text-sm max-w-md mx-auto">
              Your book <strong className="text-slate-800">"{title}"</strong> has been listed on campus for <strong className="text-emerald-800 font-mono">₹{price}</strong>.
            </p>
            <div className="pt-4 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => {
                  setSubmitted(false);
                  setTitle('');
                  setPrice('');
                  setIsbnInput('');
                  setActiveIsbnSearch('');
                }}
                className="px-5 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold rounded-xl"
              >
                List Another Book
              </button>
              <Link
                to="/dashboard"
                className="px-5 py-2.5 bg-[#0F382C] hover:bg-emerald-950 text-white text-xs font-bold rounded-xl shadow-xs"
              >
                Manage in Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/90 shadow-sm space-y-6">
            
            {/* Open Library API Integration Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200/90 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-emerald-700" />
                  <span>Open Library API — Live ISBN Autofill</span>
                </label>
                <span className="text-[10px] font-mono text-emerald-800 bg-emerald-200/60 px-2 py-0.5 rounded">
                  REST API
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={isbnInput}
                  onChange={(e) => setIsbnInput(e.target.value)}
                  placeholder="Enter 10 or 13-digit ISBN (e.g. 9780132350884)"
                  className="flex-1 px-3.5 py-2 rounded-xl text-xs border border-emerald-300 bg-white focus:outline-hidden focus:border-emerald-600 font-mono"
                />
                <button
                  type="button"
                  onClick={handleTriggerIsbnLookup}
                  disabled={apiLoading}
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white text-xs font-bold rounded-xl shrink-0 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {apiLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Fetching...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-3.5 h-3.5" />
                      <span>Fetch Details</span>
                    </>
                  )}
                </button>
              </div>

              {/* Sample ISBN Chips for Quick Autofill */}
              <div className="pt-1 space-y-1.5">
                <span className="text-[11px] text-emerald-900 font-semibold block">
                  Try sample ISBNs (click to autofill):
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {SAMPLE_ISBNS.map((sample) => (
                    <button
                      key={sample.isbn}
                      type="button"
                      onClick={() => handleQuickIsbnClick(sample.isbn)}
                      className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono transition-colors cursor-pointer ${
                        isbnInput.replace(/[-\s]/g, '') === sample.isbn
                          ? 'bg-emerald-800 text-white border-emerald-800 font-bold'
                          : 'bg-white border-emerald-300 text-emerald-950 hover:bg-emerald-100'
                      }`}
                    >
                      {sample.isbn} ({sample.label})
                    </button>
                  ))}
                </div>
              </div>

              {/* API States: Loading / Error / Success */}
              {apiLoading && (
                <div className="p-2.5 rounded-xl bg-white border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                  <span>Connecting to Open Library API (openlibrary.org)...</span>
                </div>
              )}

              {apiError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{apiError}</span>
                </div>
              )}

              {apiBook && (
                <div className="p-2.5 rounded-xl bg-emerald-100/70 border border-emerald-300 text-xs text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    Successfully retrieved: <strong>{apiBook.title}</strong> by {apiBook.author}
                  </span>
                </div>
              )}
            </div>

            {/* Title & Author */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Book Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Introduction to Algorithms"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-hidden focus:border-[#0F382C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Author(s) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Cormen, Leiserson, Rivest"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-hidden focus:border-[#0F382C]"
                />
              </div>
            </div>

            {/* Category & Condition */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Academic Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs font-medium focus:outline-hidden focus:border-[#0F382C] bg-white cursor-pointer"
                >
                  {academicCategories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Book Condition
                </label>
                <select
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs font-medium focus:outline-hidden focus:border-[#0F382C] bg-white cursor-pointer"
                >
                  <option value="New">New (Unused copy)</option>
                  <option value="Like New">Like New (No marks, sturdy spine)</option>
                  <option value="Good">Good (Minor pencil notes)</option>
                  <option value="Used">Used / Acceptable (Highlighted pages, readable)</option>
                </select>
              </div>
            </div>

            {/* Pricing */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Selling Price (₹) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 450"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs font-mono font-bold focus:outline-hidden focus:border-[#0F382C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Original Retail Price (₹)
                </label>
                <input
                  type="number"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="e.g. 999"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs font-mono focus:outline-hidden focus:border-[#0F382C]"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Description & Notes for Juniors
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="Mention semester coursework, edition year, included lab manual, or specific meeting spots on campus..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:outline-hidden focus:border-[#0F382C]"
              />
            </div>

            {/* Barter Option */}
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-stone-50 border border-stone-200">
              <input
                type="checkbox"
                id="exchangeCheck"
                checked={exchangeAvailable}
                onChange={(e) => setExchangeAvailable(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded cursor-pointer"
              />
              <label htmlFor="exchangeCheck" className="text-xs text-slate-800 cursor-pointer">
                <strong>Open to Barter Exchange:</strong> Allow students to offer another book in exchange instead of cash.
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-3.5 bg-[#0F382C] hover:bg-emerald-950 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
            >
              Publish Free Campus Listing
            </button>

          </form>
        )}

      </div>
    </div>
  );
}
