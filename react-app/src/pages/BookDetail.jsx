// src/pages/BookDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { featuredBooksData } from '../data/booksData';
import BookCard from '../components/BookCard';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { 
  ArrowLeft, 
  Star, 
  ShoppingCart, 
  Heart, 
  Repeat, 
  ShieldCheck, 
  MapPin, 
  BookOpen, 
  Share2, 
  CheckCircle2, 
  Plus, 
  Minus, 
  MessageSquare 
} from 'lucide-react';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, getItemQuantity } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    const found = featuredBooksData.find((b) => b.id === id);
    setBook(found || null);
    setQuantity(1);
    setLoading(false);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-6">
        <div className="animate-spin w-8 h-8 border-4 border-[#0F382C] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-stone-200 text-center space-y-4 shadow-sm">
          <BookOpen className="w-12 h-12 text-stone-400 mx-auto" />
          <h2 className="font-serif text-2xl font-bold text-slate-900">Book Not Found</h2>
          <p className="text-stone-500 text-xs leading-relaxed">
            The book you are looking for does not exist or may have been exchanged already.
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0F382C] text-white text-xs font-bold rounded-xl shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Explore</span>
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = isInWishlist(book.id);
  const existingCartQty = getItemQuantity(book.id);

  const relatedBooks = featuredBooksData
    .filter((b) => b.category === book.category && b.id !== book.id)
    .slice(0, 3);

  const handleAddToCart = () => {
    setAddedAnimation(true);
    addToCart({ ...book, quantity });
    setTimeout(() => setAddedAnimation(false), 1200);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 md:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Breadcrumb & Back */}
        <div className="flex items-center justify-between">
          <nav className="flex items-center gap-2 text-xs text-stone-500 font-medium">
            <Link to="/" className="hover:text-emerald-800 transition-colors">Home</Link>
            <span>/</span>
            <Link to="/explore" className="hover:text-emerald-800 transition-colors">Explore</Link>
            <span>/</span>
            <span className="text-slate-900 font-bold truncate max-w-[200px] sm:max-w-xs">{book.title}</span>
          </nav>

          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-slate-900 px-3 py-1.5 bg-white border border-stone-200 rounded-xl shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        </div>

        {/* Main Details Card */}
        <div className="bg-white rounded-3xl border border-stone-200/90 p-6 md:p-10 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            
            {/* Left Cover Image (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-stone-100 border border-stone-200 shadow-md">
                <img
                  src={book.coverImage}
                  alt={book.title}
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600";
                  }}
                  className="w-full h-full object-cover"
                />

                {/* Top Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-slate-800 shadow-sm border border-stone-200 backdrop-blur-md">
                    {book.condition}
                  </span>
                  {book.exchangeAvailable && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-sm flex items-center gap-1">
                      <Repeat className="w-3.5 h-3.5" />
                      Barter Available
                    </span>
                  )}
                </div>

                {/* Wishlist toggle */}
                <button
                  onClick={() => toggleWishlist(book)}
                  title={isSaved ? "Remove from wishlist" : "Save to wishlist"}
                  className="absolute top-4 right-4 p-2.5 rounded-full bg-white/95 backdrop-blur-md text-stone-600 hover:text-rose-500 shadow-sm transition-all border border-stone-200 active:scale-125"
                >
                  <Heart className={`w-5 h-5 transition-colors ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
                </button>
              </div>

              {/* Share & ISBN */}
              <div className="flex items-center justify-between text-xs text-stone-500 pt-1">
                <span className="font-mono">ISBN: {book.isbn || '978-0132350884'}</span>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-1 text-emerald-800 hover:underline font-semibold"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>{copied ? 'Link Copied!' : 'Share Listing'}</span>
                </button>
              </div>
            </div>

            {/* Right Information Details (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Category & Rating */}
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 uppercase tracking-wider">
                  {book.category}
                </span>

                <div className="flex items-center gap-1.5 text-xs text-amber-500 font-bold bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{book.rating}</span>
                  <span className="text-stone-400 font-normal">({book.reviewsCount} reviews)</span>
                </div>
              </div>

              {/* Title & Author */}
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
                  {book.title}
                </h1>
                <p className="text-sm text-stone-600 mt-2">
                  Written by <span className="font-semibold text-slate-800">{book.author}</span>
                </p>
              </div>

              {/* Price Row */}
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 flex items-center justify-between flex-wrap gap-4">
                <div>
                  <span className="text-xs text-stone-500 block font-medium">Campus Selling Price</span>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-3xl font-black text-slate-900 font-mono">
                      ₹{book.price}
                    </span>
                    {book.originalPrice && (
                      <span className="text-sm text-stone-400 line-through">
                        ₹{book.originalPrice}
                      </span>
                    )}
                    {book.discount && (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                        Save {book.discount}
                      </span>
                    )}
                  </div>
                </div>

                {existingCartQty > 0 && (
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>In Cart ({existingCartQty})</span>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="space-y-2">
                <h3 className="font-serif text-base font-bold text-slate-900">
                  Description & Condition Notes
                </h3>
                <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">
                  {book.description}
                </p>
              </div>

              {/* Seller Profile Card */}
              {book.seller && (
                <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-stone-200 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={book.seller.avatar}
                      alt={book.seller.name}
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150";
                      }}
                      className="w-12 h-12 rounded-full object-cover border border-stone-200"
                    />
                    <div>
                      <h4 className="font-bold text-sm text-slate-900">{book.seller.name}</h4>
                      <p className="text-xs text-stone-500 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        {book.seller.campus}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => alert(`Simulated Chat initialized with ${book.seller.name}`)}
                    className="px-3.5 py-2 bg-white hover:bg-stone-50 text-stone-800 text-xs font-bold rounded-xl border border-stone-300 transition-all flex items-center gap-1.5 shadow-xs"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Contact Seller</span>
                  </button>
                </div>
              )}

              {/* Quantity Picker & Add to Cart Action */}
              <div className="pt-2 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-800">Quantity:</span>
                  <div className="flex items-center border border-stone-200 rounded-xl bg-stone-50 p-1">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white text-stone-600 disabled:opacity-30 transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center font-mono font-bold text-xs text-slate-900">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => q + 1)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-white text-stone-600 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <span className="text-xs text-stone-500">
                    Total: <strong className="font-mono text-slate-900">₹{book.price * quantity}</strong>
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <button
                    onClick={handleAddToCart}
                    className={`w-full sm:flex-1 py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-md ${
                      addedAnimation
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#0F382C] hover:bg-emerald-950 text-white active:scale-95'
                    }`}
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>{addedAnimation ? 'Added to Cart!' : `Add to Cart (${quantity})`}</span>
                  </button>

                  <button
                    onClick={() => toggleWishlist(book)}
                    className={`w-full sm:w-auto px-5 py-3.5 rounded-xl text-sm font-bold border transition-all flex items-center justify-center gap-2 shadow-xs ${
                      isSaved
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
                    <span>{isSaved ? 'In Wishlist' : 'Save'}</span>
                  </button>
                </div>
              </div>

              {/* Campus Guarantees */}
              <div className="grid grid-cols-2 gap-3 pt-2 text-xs text-stone-500 border-t border-stone-100">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Verified Student ID</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Inspect book before paying</span>
                </div>
              </div>

            </div>

          </div>
        </div>

        {/* Related Books in Category */}
        {relatedBooks.length > 0 && (
          <div className="space-y-6 pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-2xl font-bold text-slate-900">
                  More in {book.category}
                </h3>
                <p className="text-xs text-stone-500">Recommended books from other campus students</p>
              </div>
              <Link
                to={`/explore?category=${book.category}`}
                className="text-xs font-bold text-[#0F382C] hover:underline"
              >
                View all in {book.category} →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {relatedBooks.map((relBook) => (
                <BookCard key={relBook.id} book={relBook} />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
