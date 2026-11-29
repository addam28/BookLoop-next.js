// src/components/Categories.jsx
import React from 'react';
import CategoryCard from './CategoryCard';
import { categoriesData } from '../data/booksData';
import { Layers, ArrowRight } from 'lucide-react';

export default function Categories({ selectedCategory, onSelectCategory, onViewAll }) {
  return (
    <section className="py-16 md:py-20 bg-stone-50/60 border-y border-stone-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-2">
              <Layers className="w-3.5 h-3.5" />
              <span>Curated Collections</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Explore Popular Categories
            </h2>
            <p className="text-stone-600 text-sm sm:text-base mt-2 max-w-xl">
              From high-demand engineering textbooks to weekend page-turners, browse curated campus collections.
            </p>
          </div>

          {selectedCategory && (
            <button
              onClick={() => onSelectCategory(null)}
              className="text-xs font-bold text-[#0F382C] hover:text-emerald-700 bg-white border border-stone-200 px-4 py-2 rounded-xl shadow-xs self-start md:self-auto"
            >
              Clear filter ({selectedCategory})
            </button>
          )}
        </div>

        {/* 5 Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {categoriesData.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              isSelected={selectedCategory === category.name}
              onSelect={onSelectCategory}
            />
          ))}
        </div>

      </div>
    </section>
  );
}
