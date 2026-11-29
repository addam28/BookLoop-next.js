// src/components/CartModal.jsx
import React from 'react';
import { ShoppingCart, X, Trash2, ArrowRight, BookOpen } from 'lucide-react';

export default function CartModal({ isOpen, onClose, cartItems = [], onRemoveItem, onClearCart }) {
  if (!isOpen) return null;

  const totalAmount = cartItems.reduce((sum, item) => sum + (item.price || 0), 0);

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="relative bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-stone-200 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-stone-100 flex items-center justify-between bg-stone-50/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0F382C] text-amber-400 flex items-center justify-center">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-slate-900 text-base">Your Reading Cart</h3>
              <p className="text-[11px] text-stone-500">{cartItems.length} items selected</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white border border-stone-200 text-stone-500 hover:text-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cart Item List */}
        <div className="p-5 overflow-y-auto space-y-3 flex-1">
          {cartItems.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="w-12 h-12 text-stone-300 mx-auto mb-3" />
              <p className="font-serif font-bold text-slate-700 text-base">Your cart is empty</p>
              <p className="text-xs text-stone-400 mt-1 max-w-xs mx-auto">
                Explore campus textbooks and add pre-loved copies to save money this semester.
              </p>
            </div>
          ) : (
            cartItems.map((item, index) => (
              <div 
                key={`${item.id}-${index}`}
                className="flex items-center gap-3.5 p-3 rounded-2xl border border-stone-100 bg-stone-50/50 hover:bg-stone-50 transition-colors"
              >
                <img
                  src={item.coverImage}
                  alt={item.title}
                  className="w-12 h-16 object-cover rounded-lg border border-stone-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-serif font-bold text-xs text-slate-900 truncate">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-stone-500 truncate">{item.author}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-black text-slate-900 font-mono">
                      ₹{item.price}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-medium">
                      {item.condition}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => onRemoveItem(index)}
                  title="Remove from cart"
                  className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer / Summary */}
        {cartItems.length > 0 && (
          <div className="p-5 border-t border-stone-100 bg-stone-50/80 space-y-3">
            <div className="flex items-center justify-between text-xs text-stone-600">
              <span>Subtotal ({cartItems.length} books)</span>
              <span className="font-mono font-bold text-slate-900 text-sm">₹{totalAmount}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-emerald-700 font-medium">
              <span>Campus Delivery / Handover</span>
              <span className="font-bold uppercase tracking-wider text-[10px]">FREE</span>
            </div>
            <div className="pt-2 border-t border-stone-200 flex items-center justify-between">
              <span className="font-serif font-bold text-slate-900 text-sm">Total</span>
              <span className="font-mono font-black text-lg text-slate-900">₹{totalAmount}</span>
            </div>
            <button
              onClick={() => {
                alert(`Demo Order placed for ${cartItems.length} books! Total: ₹${totalAmount}`);
                onClearCart();
                onClose();
              }}
              className="w-full py-3 bg-[#0F382C] hover:bg-emerald-950 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Proceed to Campus Handover</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
