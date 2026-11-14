import React from "react";
import Link from "next/link";
import {
  Barcode,
  Sparkles,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";
import IsbnSearch from "@/components/IsbnSearch";

export const metadata = {
  title: "ISBN Book Search – BookLoop Campus Portal",
  description:
    "Instant ISBN lookup powered by Open Library API. Enter any 10-digit or 13-digit textbook ISBN to fetch title, author, publisher and list it for sale on campus.",
};

export default function IsbnSearchPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header Banner */}
      <div className="bg-[#FAF8F4] p-6 sm:p-10 rounded-3xl border border-stone-200/80 shadow-xs">
        <div className="max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md">
            <Barcode className="w-3.5 h-3.5 text-amber-700" />
            <span>Open Library Integration</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F382C] tracking-tight">
            Official ISBN Book Search
          </h1>

          <p className="text-stone-600 text-sm sm:text-base leading-relaxed">
            Enter your textbook's 10-digit or 13-digit ISBN to retrieve verified
            bibliographic records, publisher details, and cover art. Once located,
            you can list it on BookLoop with a single click.
          </p>
        </div>
      </div>

      {/* Main ISBN Search Component */}
      <IsbnSearch isStandalone={true} />

      {/* Visual Guide: How to find the ISBN on textbooks */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm space-y-6">
        <div>
          <h2 className="text-xl font-bold text-[#0F382C]">
            Where Can I Find My Book's ISBN?
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Every published textbook or syllabus novel has a unique International
            Standard Book Number.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-2xl bg-[#FAF8F4] border border-stone-200 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 font-bold flex items-center justify-center text-xs">
              01
            </div>
            <h3 className="font-bold text-sm text-stone-900">
              Back Cover Barcode
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Look above or below the printed barcode on the bottom-right corner of
              the back cover. It begins with <strong>978</strong> or <strong>979</strong>.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#FAF8F4] border border-stone-200 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-900 font-bold flex items-center justify-center text-xs">
              02
            </div>
            <h3 className="font-bold text-sm text-stone-900">
              Inside Copyright Page
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Open to the first 2-3 pages opposite the title sheet. The publisher
              copyright block lists the official 10-digit and 13-digit ISBN.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#FAF8F4] border border-stone-200 space-y-2">
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-900 font-bold flex items-center justify-center text-xs">
              03
            </div>
            <h3 className="font-bold text-sm text-stone-900">
              Syllabus / Course Portal
            </h3>
            <p className="text-xs text-stone-600 leading-relaxed">
              Check your university subject syllabus or professor's course outline,
              where prescribed reference text ISBNs are typically provided.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
