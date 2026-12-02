// src/pages/Cart.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ordersAPI } from '../api/apiClient';
import { 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  BookOpen, 
  ShieldCheck, 
  RotateCcw,
  Sparkles,
  Loader2,
  CheckCircle2,
  MessageSquare
} from 'lucide-react';

export default function Cart() {
  const { 
    cartItems, 
    totalItemCount, 
    subtotal, 
    totalSavings, 
    increaseQuantity, 
    decreaseQuantity, 
    removeFromCart, 
    clearCart,
    loading 
  } = useCart();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const [checkingOut, setCheckingOut] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const handleCheckout = async () => {
    if (!currentUser) {
      showToast('Please sign in to place an order', 'info');
      return;
    }

    setCheckingOut(true);
    try {
      // Create backend order for items
      for (const item of cartItems) {
        const bookId = item._id || item.id;
        await ordersAPI.create({ bookId });
      }
      showToast(`Order placed for ${totalItemCount} book(s)! Check your dashboard or orders.`, 'success');
      await clearCart();
      setOrderPlaced(true);
    } catch (err) {
      showToast(err.message || 'Failed to place order', 'error');
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-10 md:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Page Title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold uppercase tracking-wider mb-2">
              <ShoppingCart className="w-3.5 h-3.5 text-emerald-700" />
              <span>Campus Book Bag</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900">
              Your Shopping Cart
            </h1>
            <p className="text-stone-500 text-xs sm:text-sm mt-1">
              Review your pre-loved textbooks before arranging direct peer handover.
            </p>
          </div>

          {cartItems.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 bg-white border border-rose-200 px-3.5 py-2 rounded-xl shadow-xs self-start sm:self-auto flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear Entire Cart</span>
            </button>
          )}
        </div>

        {/* Empty State / Loading State */}
        {loading ? (
          <div className="bg-white rounded-3xl p-16 border border-stone-200 text-center space-y-4 max-w-lg mx-auto">
            <Loader2 className="w-10 h-10 text-[#0F382C] animate-spin mx-auto" />
            <p className="text-sm font-semibold text-stone-600">Loading your cart from campus database...</p>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 sm:p-16 border-2 border-dashed border-stone-200 text-center space-y-4 shadow-sm max-w-lg mx-auto">
            <div className="w-20 h-20 rounded-3xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mx-auto shadow-xs">
              <ShoppingCart className="w-10 h-10" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-slate-900">
              Your cart is currently empty
            </h2>
            <p className="text-stone-500 text-xs sm:text-sm max-w-sm mx-auto leading-relaxed">
              Looks like you haven't added any books yet. Explore pre-loved course textbooks and study notes from your peers.
            </p>
            <div className="pt-2">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#0F382C] text-white text-xs font-bold rounded-xl shadow-md hover:bg-emerald-950 transition-all active:scale-95"
              >
                <BookOpen className="w-4 h-4" />
                <span>Explore Campus Textbooks</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Cart Items List (8 cols) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-stone-100 text-xs text-stone-500 font-semibold">
                  <span>Selected Textbooks ({totalItemCount} total items)</span>
                  <span>Direct Campus Handover</span>
                </div>

                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-stone-50/70 border border-stone-200/70 hover:border-emerald-200 transition-colors"
                    >
                      {/* Book Cover & Info */}
                      <div className="flex items-center gap-4">
                        <Link to={`/books/${item.id}`} className="shrink-0">
                          <img
                            src={item.coverImage}
                            alt={item.title}
                            onError={(e) => {
                              e.currentTarget.src = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600";
                            }}
                            className="w-16 h-20 object-cover rounded-xl border border-stone-200 hover:opacity-90 transition-opacity"
                          />
                        </Link>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded">
                            {item.category}
                          </span>
                          <Link 
                            to={`/books/${item.id}`}
                            className="font-serif font-bold text-sm text-slate-900 mt-1 line-clamp-1 hover:text-[#0F382C] block transition-colors"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-stone-500">by {item.author}</p>
                          <span className="text-[11px] text-stone-400 block mt-0.5">
                            Condition: <strong className="text-stone-700">{item.condition}</strong>
                            {item.seller?.name ? (
                              <> • Seller: <strong className="text-stone-700">{item.seller.name}</strong></>
                            ) : null}
                          </span>
                          <Link
                            to={`/messages?bookId=${item._id || item.id}`}
                            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#0F382C] border border-emerald-200 text-[11px] font-bold transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Chat with Seller (Where & When)</span>
                          </Link>
                        </div>
                      </div>

                      {/* Quantity Stepper & Price */}
                      <div className="flex items-center justify-between sm:justify-end gap-5 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-stone-200">
                        {/* Stepper */}
                        <div className="flex items-center border border-stone-300 rounded-xl bg-white p-1 shadow-2xs">
                          <button
                            onClick={() => decreaseQuantity(item.id)}
                            title="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-stone-100 text-stone-600 transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono font-bold text-xs text-slate-900">
                            {item.quantity || 1}
                          </span>
                          <button
                            onClick={() => increaseQuantity(item.id)}
                            title="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-stone-100 text-stone-600 transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Price computation */}
                        <div className="text-right min-w-[70px]">
                          <span className="font-mono text-base font-black text-slate-900 block">
                            ₹{(item.price || 0) * (item.quantity || 1)}
                          </span>
                          <span className="text-[11px] text-stone-400 font-mono">
                            ₹{item.price} each
                          </span>
                        </div>

                        {/* Remove item button */}
                        <button
                          onClick={() => removeFromCart(item.id, item.title)}
                          title="Remove from cart"
                          className="p-2 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Campus Peer Trust Card */}
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 text-xs text-emerald-950">
                <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>
                  <strong>Zero Online Surcharges:</strong> You pay zero commission fees. Inspect textbook condition directly on campus with your senior before payment.
                </span>
              </div>
            </div>

            {/* Order Summary Card (4 cols) */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-7 border border-stone-200/90 shadow-sm space-y-5">
              <h3 className="font-serif text-lg font-bold text-slate-900">
                Order Breakdown
              </h3>

              <div className="space-y-3 text-xs text-stone-600">
                <div className="flex justify-between">
                  <span>Subtotal ({totalItemCount} copies)</span>
                  <span className="font-mono font-bold text-slate-900">₹{subtotal}</span>
                </div>
                {totalSavings > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Retail Savings</span>
                    <span className="font-mono font-bold">₹{totalSavings}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Campus Delivery / Handover</span>
                  <span className="font-bold text-emerald-700 uppercase tracking-wider text-[10px]">
                    FREE
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-stone-200 flex justify-between items-baseline">
                <span className="font-serif font-bold text-slate-900 text-base">Total Due</span>
                <span className="font-mono font-black text-2xl text-slate-900">₹{subtotal}</span>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full py-3.5 bg-[#0F382C] hover:bg-emerald-950 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 active:scale-95"
              >
                <span>Proceed to Campus Handover</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <Link
                to="/explore"
                className="block text-center text-xs font-bold text-stone-600 hover:text-slate-900 pt-1"
              >
                ← Continue Browsing Textbooks
              </Link>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
