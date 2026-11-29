"use client";

import React from "react";

export default function BookCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-stone-200/90 shadow-sm p-4 space-y-4 animate-pulse">
      {/* Cover Skeleton */}
      <div className="w-full h-56 rounded-xl bg-stone-200/80" />

      {/* Meta skeleton */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="w-20 h-4 bg-stone-200 rounded" />
          <div className="w-12 h-4 bg-stone-200 rounded" />
        </div>
        <div className="w-3/4 h-5 bg-stone-200 rounded" />
        <div className="w-1/2 h-3.5 bg-stone-100 rounded" />
        <div className="w-1/3 h-3 bg-stone-100 rounded" />
      </div>

      {/* Price & button skeleton */}
      <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
        <div className="w-16 h-6 bg-stone-200 rounded" />
        <div className="w-24 h-8 bg-stone-200 rounded-xl" />
      </div>
    </div>
  );
}
