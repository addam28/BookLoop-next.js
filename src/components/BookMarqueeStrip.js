"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  BOOK_FALLBACK_IMAGE,
  MARQUEE_BOOK_COVERS,
  isConfiguredNextImageHost,
} from "@/lib/bookImages";

function MarqueeCoverCard({ item }) {
  const [imgSrc, setImgSrc] = useState(item.coverImage || BOOK_FALLBACK_IMAGE);
  const useUnoptimized = !isConfiguredNextImageHost(imgSrc) || imgSrc.startsWith("data:");

  return (
    <Link
      href={item.href}
      title={`${item.title} — ${item.category}`}
      className="group relative shrink-0 w-[104px] sm:w-[124px] lg:w-[138px] aspect-[2/3] rounded-lg overflow-hidden bg-stone-200 dark:bg-slate-800 border border-stone-200/80 dark:border-slate-700/80 shadow-sm hover:shadow-md transition-transform duration-200 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-amber-500"
    >
      <Image
        src={imgSrc}
        alt={item.title}
        fill
        loading="eager"
        decoding="async"
        sizes="(max-width: 640px) 104px, (max-width: 1024px) 124px, 138px"
        unoptimized={useUnoptimized}
        className="object-cover transition-transform duration-300 group-hover:scale-105"
        onError={() => {
          if (imgSrc !== BOOK_FALLBACK_IMAGE) {
            setImgSrc(BOOK_FALLBACK_IMAGE);
          }
        }}
      />
      {/* Subtle spine crease along the left edge for realistic physical book feel */}
      <div className="absolute inset-y-0 left-0 w-2 bg-gradient-to-r from-black/25 to-transparent pointer-events-none" />
    </Link>
  );
}

export default function BookMarqueeStrip({ books = [] }) {
  const stripItems = useMemo(() => {
    const items = [];
    const seenImages = new Set();
    const seenTitles = new Set();

    // 1. Prioritize live database / uploaded books first
    for (const book of books) {
      if (!book) continue;
      const src = book.coverImage || book.image;
      const titleKey = (book.title || "").trim().toLowerCase();
      if (!src || seenImages.has(src) || (titleKey && seenTitles.has(titleKey))) {
        continue;
      }
      seenImages.add(src);
      if (titleKey) seenTitles.add(titleKey);

      items.push({
        key: `db-${book._id || book.id || titleKey}`,
        title: book.title || "Campus Textbook",
        category: book.category || "Textbooks",
        coverImage: src,
        href: book._id || book.id ? `/books/${book._id || book.id}` : "/books",
      });
    }

    // 2. Supplement with unique verified covers across all 10 student categories
    for (const sample of MARQUEE_BOOK_COVERS) {
      const titleKey = sample.title.toLowerCase();
      if (seenImages.has(sample.coverImage) || seenTitles.has(titleKey)) {
        continue;
      }
      seenImages.add(sample.coverImage);
      seenTitles.add(titleKey);

      items.push({
        key: `curated-${sample.key}`,
        title: sample.title,
        category: sample.category,
        coverImage: sample.coverImage,
        href: `/books?q=${encodeURIComponent(sample.title.split("(")[0].trim())}`,
      });

      if (items.length >= 18) break;
    }

    return items;
  }, [books]);

  if (stripItems.length === 0) return null;

  return (
    <section
      aria-label="Popular textbooks and book covers showcase"
      className="relative w-full overflow-hidden bg-[#F4EFE6] dark:bg-[#121923] border-y border-stone-200/80 dark:border-slate-800 py-5 sm:py-6"
    >
      {/* Subtle viewport edge fades without heavy visual noise */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-[#F4EFE6] dark:from-[#121923] to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-[#F4EFE6] dark:from-[#121923] to-transparent z-10" />

      <div className="bookloop-marquee-viewport w-full overflow-hidden">
        <div className="bookloop-marquee-track">
          <div className="flex shrink-0 items-center gap-3.5 sm:gap-5 pr-3.5 sm:pr-5">
            {stripItems.map((item) => (
              <MarqueeCoverCard key={`a-${item.key}-${item.coverImage}`} item={item} />
            ))}
          </div>

          <div
            aria-hidden="true"
            className="bookloop-marquee-duplicate flex shrink-0 items-center gap-3.5 sm:gap-5 pr-3.5 sm:pr-5"
          >
            {stripItems.map((item) => (
              <MarqueeCoverCard key={`b-${item.key}-${item.coverImage}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
