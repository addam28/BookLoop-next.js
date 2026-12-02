// src/pages/BookDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { booksAPI } from '../api/apiClient';
import { featuredBooksData } from '../data/booksData';
import BookCard from '../components/BookCard';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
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
  MessageSquare,
  Loader2 
} from 'lucide-react';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, getItemQuantity } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { currentUser, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addedAnimation, setAddedAnimation] = useState(false);
  const [copied, setCopied] = useState(false);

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // First try fetching book by ID from backend
    booksAPI
      .getById(id)
      .then((res) => {
        if (res && res.book) {
          setBook(normalizeBook(res.book));
        } else {
          const fallback = featuredBooksData.find((b) => b.id === id);
          setBook(fallback ? normalizeBook(fallback) : null);
        }
      })
      .catch(() => {
        const fallback = featuredBooksData.find((b) => b.id === id);
        setBook(fallback ? normalizeBook(fallback) : null);
      })
      .finally(() => {
        setLoading(false);
        setQuantity(1);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-6">
        <Loader2 className="w-10 h-10 text-[#0F382C] animate-spin" />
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

  const isSaved = isInWishlist(book.id || book._id);
  const existingCartQty = getItemQuantity(book.id || book._id);

  const relatedBooks = featuredBooksData
    .filter((b) => b.category === book.category && b.id !== book.id)
    .slice(0, 3);

  const handleAddToCart = () => {
    addToCart(book);
    setAddedAnimation(true);
    setTimeout(() => setAddedAnimation(false), 1500);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleChatWithSeller = () => {
    if (!isAuthenticated) {
      showToast('Please sign in first to chat privately with the seller.', 'info');
      navigate('/login');
      return;
    }
    const targetId = book._id || book.id;
    const isMongoId = /^[a-f\d]{24}$/i.test(String(targetId || ''));
    if (!isMongoId) {
      showToast('Private chat is available for live student-listed books.', 'info');
      return;
    }
    const sellerId = (book.seller?._id || book.seller?.id || book.seller || '').toString();
    const myId = (currentUser?._id || currentUser?.id || '').toString();
    if (sellerId && myId && sellerId === myId) {
      showToast('This is your own listing. Open Messages to reply to buyers.', 'info');
      navigate('/messages');
      return;
    }
    navigate(`/messages?bookId=${targetId}`);
  };

  const discountPercent =
    book.originalPrice && book.originalPrice > book.price
      ? Math.round(((book.originalPrice - book.price) / book.originalPrice) * 100)
      : null;

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-bold text-stone-600 hover:text-[#0F382C] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to listings</span>
          </button>

          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-800 bg-white px-3 py-1.5 rounded-xl border border-stone-200 shadow-xs transition-colors"
          >
            {copied ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700">Link Copied!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Book</span>
              </>
            )}
          </button>
        </div>

        {/* Book Product Hero Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/90 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Book Cover Presentation */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-sm rounded-2xl overflow-hidden shadow-xl border border-stone-200 bg-stone-100 group">
              <img
                src={book.coverImage}
                alt={book.title}
                className="w-full aspect-3/4 object-cover object-center group-hover:scale-102 transition-transform duration-500"
              />
              {discountPercent && (
                <div className="absolute top-4 left-4 bg-emerald-600 text-white text-xs font-black px-2.5 py-1 rounded-full shadow-md uppercase tracking-wide">
                  {discountPercent}% OFF
                </div>
              )}
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-stone-500 font-medium">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Physically verified student textbook</span>
            </div>
          </div>

          {/* Right Column: Book Metadata, Price & Buying Actions */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Category & Condition Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                {book.category}
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-900 text-xs font-bold border border-amber-200">
                Condition: {book.condition}
              </span>
              {book.exchangeAvailable && (
                <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-bold border border-blue-200 flex items-center gap-1">
                  <Repeat className="w-3 h-3" />
                  Barter Swap Available
                </span>
              )}
            </div>

            {/* Title & Author */}
            <div className="space-y-1">
              <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight">
                {book.title}
              </h1>
              <p className="text-sm sm:text-base text-stone-600 font-medium">
                by <span className="text-[#0F382C] font-semibold">{book.author}</span>
              </p>
            </div>

            {/* Price & Savings */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F4] border border-stone-200 flex flex-wrap items-baseline gap-4">
              <div className="text-3xl sm:text-4xl font-black text-[#0F382C]">
                ₹{book.price}
              </div>
              {book.originalPrice && (
                <div className="text-base text-stone-400 line-through font-semibold">
                  MRP ₹{book.originalPrice}
                </div>
              )}
              {discountPercent && (
                <div className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                  Save ₹{book.originalPrice - book.price} ({discountPercent}%)
                </div>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-stone-800 uppercase tracking-wider">
                Listing Description & Notes
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                {book.description ||
                  'Well-maintained course textbook with clean pages and minimal margin highlights. Ideal for university course preparation and exams.'}
              </p>
            </div>

            {/* Action Buttons: Add to Cart, Chat & Wishlist */}
            <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <button
                onClick={handleAddToCart}
                className={`flex-1 py-3.5 px-6 rounded-2xl font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 ${
                  addedAnimation
                    ? 'bg-emerald-700 text-white'
                    : 'bg-[#0F382C] hover:bg-emerald-950 text-white active:scale-98'
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{addedAnimation ? 'Added to Cart!' : 'Add to Campus Bag'}</span>
              </button>

              <button
                type="button"
                onClick={handleChatWithSeller}
                className="py-3.5 px-5 rounded-2xl font-bold text-xs sm:text-sm border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-[#0F382C] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 text-emerald-700" />
                <span>Chat with Seller</span>
              </button>

              <button
                onClick={() => toggleWishlist(book)}
                className={`py-3.5 px-5 rounded-2xl font-bold text-xs sm:text-sm border transition-all flex items-center justify-center gap-2 ${
                  isSaved
                    ? 'bg-rose-50 border-rose-200 text-rose-700'
                    : 'bg-white hover:bg-stone-50 border-stone-200 text-stone-700'
                }`}
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
                <span>{isSaved ? 'Saved in Wishlist' : 'Add to Wishlist'}</span>
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
