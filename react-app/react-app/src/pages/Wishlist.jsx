// src/pages/Wishlist.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { 
  Heart, 
  ShoppingCart, 
  Trash2, 
  BookOpen, 
  ArrowRight,
  Eye,
  Star
} from 'lucide-react';

export default function Wishlist() {
  const { wishlistItems, wishlistCount, moveToCart, removeFromWishlist, clearWishlist } = useWishlist();

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-10 md:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-800 text-xs font-bold uppercase tracking-wider mb-2">
              <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
              <span>Saved Textbooks</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900">
              My Wishlist ({wishlistCount})
            </h1>
            <p className="text-stone-500 text-xs sm:text-sm mt-1">
              Textbooks and study material bookmarked for purchase or barter swap this semester.
            </p>
          </div>

          {wishlistCount > 0 && (
            <button
              onClick={clearWishlist}
              className="text-xs font-bold text-stone-600 hover:text-rose-600 bg-white border border-stone-200 px-3.5 py-2 rounded-xl shadow-xs self-start sm:self-auto flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Wishlist</span>
            </button>
          )}
        </div>

        {/* Empty State */}
        {wishlistCount === 0 ? (
          <div className="bg-white rounded-3xl p-10 sm:p-16 border-2 border-dashed border-stone-200 text-center space-y-4 shadow-sm max-w-lg mx-auto">
            <div className="w-20 h-20 rounded-3xl bg-rose-50 text-rose-500 border border-rose-200 flex items-center justify-center mx-auto shadow-xs">
              <Heart className="w-10 h-10" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-slate-900">
              Your wishlist is empty
            </h2>
            <p className="text-stone-500 text-xs sm:text-sm max-w-sm mx-auto leading-relaxed">
              Found a textbook you like? Click the heart icon on any book card to save it here for later.
            </p>
            <div className="pt-2">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#0F382C] text-white text-xs font-bold rounded-xl shadow-md hover:bg-emerald-950 transition-all active:scale-95"
              >
                <BookOpen className="w-4 h-4" />
                <span>Explore Books</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {wishlistItems.map((book) => (
              <div
                key={book.id}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/90 shadow-xs hover:shadow-md transition-all flex gap-4 sm:gap-5 items-center"
              >
                {/* Book Cover */}
                <Link to={`/books/${book.id}`} className="shrink-0">
                  <img
                    src={book.coverImage}
                    alt={book.title}
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600";
                    }}
                    className="w-20 h-28 object-cover rounded-xl border border-stone-200 hover:opacity-90 transition-opacity"
                  />
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                      {book.category}
                    </span>
                    <button
                      onClick={() => removeFromWishlist(book.id, book.title)}
                      title="Remove from wishlist"
                      className="p-1 text-stone-400 hover:text-rose-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <Link 
                    to={`/books/${book.id}`}
                    className="font-serif font-bold text-sm text-slate-900 truncate block hover:text-[#0F382C] transition-colors"
                  >
                    {book.title}
                  </Link>

                  <p className="text-xs text-stone-500 truncate">by {book.author}</p>

                  <div className="flex items-center gap-2 pt-0.5">
                    <span className="font-mono font-black text-slate-900 text-sm">₹{book.price}</span>
                    {book.originalPrice && (
                      <span className="text-xs text-stone-400 line-through">₹{book.originalPrice}</span>
                    )}
                    {book.condition && (
                      <span className="text-[10px] font-medium text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded">
                        {book.condition}
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => moveToCart(book)}
                      className="px-3.5 py-2 bg-[#0F382C] hover:bg-emerald-950 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-xs transition-all active:scale-95"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Move to Cart</span>
                    </button>

                    <Link
                      to={`/books/${book.id}`}
                      className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold rounded-xl flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
