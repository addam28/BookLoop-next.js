"use client";

import React from "react";
import Link from "next/link";
import {
  Cpu,
  Code2,
  Terminal,
  BookOpen,
  GraduationCap,
  School,
  ArrowRight,
  BookMarked,
} from "lucide-react";

const ICON_MAP = {
  Cpu,
  Code2,
  Terminal,
  BookOpen,
  GraduationCap,
  School,
  BookMarked,
};

export default function CategoryCard({ category }) {
  const IconComponent = ICON_MAP[category.iconName] || BookOpen;

  return (
    <Link
      href={`/books?cat=${category.id}`}
      className="group relative bg-white rounded-2xl p-6 border border-stone-200/90 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 flex flex-col justify-between overflow-hidden"
    >
      {/* Subtle background glow on hover */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-amber-100/40 to-emerald-100/30 dark:from-amber-500/10 dark:to-emerald-500/10 rounded-bl-full pointer-events-none transition-all duration-300 group-hover:scale-125" />

      <div>
        {/* Top bar with Icon and Count badge */}
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-xl bg-[#0F382C]/10 text-[#0F382C] group-hover:bg-[#0F382C] group-hover:text-amber-300 flex items-center justify-center transition-all duration-300 shadow-xs">
            <IconComponent className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" />
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200/60">
            {category.count}
          </span>
        </div>

        {/* Title and Description */}
        <h3 className="text-lg font-bold text-stone-900 group-hover:text-[#0F382C] transition-colors mb-1.5">
          {category.name}
        </h3>
        <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
          {category.description}
        </p>
      </div>

      {/* Bottom link indicator */}
      <div className="mt-5 pt-3 border-t border-stone-100 flex items-center justify-between text-xs font-semibold text-[#0F382C] group-hover:text-amber-700">
        <span>Explore Collection</span>
        <div className="w-6 h-6 rounded-full bg-stone-100 group-hover:bg-amber-100 flex items-center justify-center transition-colors">
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  );
}

