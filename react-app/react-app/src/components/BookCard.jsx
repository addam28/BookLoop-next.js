// src/components/BookCard.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Star, 
  Repeat, 
  ShoppingCart, 
  Eye, 
  Heart, 
  Check, 
  MapPin 
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

/**
 * BookCard Component
 * 
 * VIVA / PRACTICAL EXPLANATION:
 * -----------------------------
 * React.memo:
 * A performance optimization Higher Order Component.
 * By default, whenever a parent component (like Explore.jsx) re-renders,
 * all its children re-render. Since a catalogue can have dozens or hundreds
 * of book cards, wrapping BookCard in React.memo ensures that each card
 * only re-renders if its specific props change, significantly reducing
 * virtual DOM diffing time and improving UI responsiveness.
 */
function BookCard({ book, onQuickView }) {
  const navigate = useNavigate();
  const { addToCart, isBookInCart, getItemQuantity } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [addedAnimation, setAddedAnimation] = useState(false);
  const [imageError, setImageError] = useState(false);

  const isSaved = isInWishlist(book.id);
  const inCart = isBookInCart(book.id);
  const cartQty = getItemQuantity(book.id);

  const handleCardClick = () => {
    navigate(`/books/${book.id}`);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    setAddedAnimation(true);
    addToCart(book);
    setTimeout(() => setAddedAnimation(false), 1200);
  };

  const handleToggleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(book);
  };

  const handleQuickView = (e) => {
    e.stopPropagation();
    if (onQuickView) onQuickView(book);
  };

  const conditionColors = {
    'Like New': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Good': 'bg-blue-50 text-blue-700 border-blue-200',
    'Acceptable': 'bg-amber-50 text-amber-700 border-amber-200'
  };

  const fallbackImage = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600";

  return (
    <div 
      onClick={handleCardClick}
      className="group relative bg-white rounded-2xl border border-stone-200/90 overflow-hidden shadow-xs hover:shadow-xl hover:shadow-stone-900/5 transition-all duration-300 flex flex-col hover:-translate-y-1 cursor-pointer"
    >
      {/* Top Image Container */}
      <div className="relative aspect-[3/4] bg-stone-100 overflow-hidden">
        <img
          src={imageError ? fallbackImage : book.coverImage}
          alt={book.title}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Gradient Overlay for aesthetic depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Badges on Top */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border shadow-xs backdrop-blur-md ${conditionColors[book.condition] || 'bg-stone-50 text-stone-700 border-stone-200'}`}>
            {book.condition}
          </span>
          {book.exchangeAvailable && (
            <span className="flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-600/95 text-white shadow-xs backdrop-blur-md">
              <Repeat className="w-3 h-3" />
              Barter
            </span>
          )}
        </div>

        {/* Wishlist Heart Button */}
        <button
          onClick={handleToggleWishlist}
          title={isSaved ? "Remove from wishlist" : "Save to wishlist"}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 backdrop-blur-md border border-stone-200/80 flex items-center justify-center text-stone-600 hover:text-rose-500 hover:bg-white shadow-xs transition-all z-10 active:scale-125"
        >
          <Heart className={`w-4 h-4 transition-colors ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {/* Quick View Button on Hover */}
        <div className="absolute inset-x-4 bottom-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex justify-center">
          <button
            onClick={handleQuickView}
            className="w-full py-2 bg-white/95 hover:bg-white text-slate-800 text-xs font-bold rounded-xl shadow-md backdrop-blur-md flex items-center justify-center gap-1.5 transition-all hover:scale-102"
          >
            <Eye className="w-3.5 h-3.5 text-stone-600" />
            Quick Preview
          </button>
        </div>
      </div>

      {/* Book Information */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Category & Rating */}
          <div className="flex items-center justify-between text-xs text-stone-500 mb-1.5">
            <span className="font-semibold uppercase tracking-wider text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
              {book.category}
            </span>
            <div className="flex items-center gap-1 text-amber-500 font-semibold text-xs">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{book.rating}</span>
              <span className="text-stone-400 text-[11px]">({book.reviewsCount})</span>
            </div>
          </div>

          {/* Title */}
          <h4 
            className="font-serif font-bold text-slate-900 text-sm md:text-base leading-snug line-clamp-2 hover:text-[#0F382C] transition-colors"
            title={book.title}
          >
            {book.title}
          </h4>

          {/* Author */}
          <p className="text-xs text-stone-500 mt-1 mb-2">
            by <span className="font-medium text-stone-700">{book.author}</span>
          </p>

          {/* Seller location snippet */}
          {book.seller && (
            <div className="flex items-center gap-1 text-[11px] text-stone-500 mb-3">
              <MapPin className="w-3 h-3 text-stone-400 shrink-0" />
              <span className="truncate">{book.seller.campus}</span>
            </div>
          )}
        </div>

        {/* Price & Action */}
        <div className="pt-3 border-t border-stone-100 flex items-center justify-between mt-auto">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-slate-900 font-mono">
                ₹{book.price}
              </span>
              {book.originalPrice && (
                <span className="text-xs text-stone-400 line-through">
                  ₹{book.originalPrice}
                </span>
              )}
            </div>
            {book.discount && (
              <span className="text-[10px] font-bold text-emerald-600 block">
                {book.discount}
              </span>
            )}
          </div>

          {/* Add to Cart button */}
          <button
            onClick={handleAddToCart}
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs ${
              addedAnimation
                ? 'bg-emerald-600 text-white scale-105'
                : inCart
                ? 'bg-emerald-800 hover:bg-emerald-900 text-white'
                : 'bg-[#0F382C] hover:bg-emerald-950 text-white active:scale-95'
            }`}
          >
            {addedAnimation ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : inCart ? (
              <>
                <ShoppingCart className="w-3.5 h-3.5 text-amber-300" />
                <span>Add ({cartQty})</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default React.memo(BookCard);
