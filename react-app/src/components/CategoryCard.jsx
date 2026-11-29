// src/components/CategoryCard.jsx
import React from 'react';
import { 
  Code2, 
  BookOpen, 
  Atom, 
  TrendingUp, 
  GraduationCap, 
  ArrowRight 
} from 'lucide-react';

const iconMap = {
  Code2,
  BookOpen,
  Atom,
  TrendingUp,
  GraduationCap
};

/**
 * CategoryCard Component
 * 
 * VIVA / PRACTICAL EXPLANATION:
 * -----------------------------
 * React.memo:
 * A Higher Order Component that memoizes this component's rendered output.
 * Since the category data is static, wrapping CategoryCard with React.memo prevents
 * all 5 category cards from re-rendering whenever parent state updates (such as
 * typing in the search box or opening a preview modal).
 */
function CategoryCard({ category, onSelect, isSelected = false }) {
  const IconComponent = iconMap[category.iconName] || BookOpen;

  return (
    <div
      onClick={() => onSelect && onSelect(category.name)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect && onSelect(category.name);
        }
      }}
      className={`group relative overflow-hidden rounded-2xl p-6 transition-all duration-300 cursor-pointer border text-left ${
        isSelected
          ? 'bg-[#0F382C] text-white border-[#0F382C] shadow-lg shadow-[#0F382C]/20 translate-y-[-4px]'
          : 'bg-white hover:bg-white text-slate-800 border-stone-200/80 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-950/5 hover:-translate-y-1'
      }`}
    >
      {/* Top row with icon & book count */}
      <div className="flex items-center justify-between mb-4">
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 ${
            isSelected
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
              : category.bgLight
          }`}
        >
          <IconComponent className="w-6 h-6" />
        </div>
        <span
          className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
            isSelected
              ? 'bg-emerald-900/60 text-emerald-200 border-emerald-700/50'
              : 'bg-stone-100 text-stone-600 border-stone-200'
          }`}
        >
          {category.bookCount} books
        </span>
      </div>

      {/* Title & Description */}
      <h3 className={`font-serif text-lg font-bold mb-1.5 transition-colors ${
        isSelected ? 'text-white' : 'text-slate-900 group-hover:text-[#0F382C]'
      }`}>
        {category.name}
      </h3>
      <p className={`text-xs leading-relaxed line-clamp-2 ${
        isSelected ? 'text-emerald-100/80' : 'text-slate-500'
      }`}>
        {category.description}
      </p>

      {/* Explore prompt */}
      <div className={`mt-4 pt-3 flex items-center text-xs font-semibold border-t transition-colors ${
        isSelected 
          ? 'border-emerald-800/60 text-amber-300' 
          : 'border-stone-100 text-[#0F382C] group-hover:text-emerald-700'
      }`}>
        <span>Browse Category</span>
        <ArrowRight className="w-3.5 h-3.5 ml-1 transition-transform group-hover:translate-x-1" />
      </div>
    </div>
  );
}

export default React.memo(CategoryCard);
