// src/components/Hero.jsx
import React, { useState } from 'react';
import { 
  Search, 
  ArrowRight, 
  PlusCircle, 
  ShieldCheck, 
  Sparkles, 
  Repeat, 
  BookOpen, 
  Award,
  Users
} from 'lucide-react';
import { statsData } from '../data/booksData';

export default function Hero({ onExploreClick, onSellClick, onSearchSubmit }) {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearchSubmit) onSearchSubmit(searchTerm);
  };

  return (
    <section className="relative overflow-hidden pt-8 pb-16 md:pt-16 md:pb-24 bg-gradient-to-b from-[#FAF8F4] via-[#F4EFE6]/50 to-white">
      {/* Background subtle decorative blobs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -left-20 w-96 h-96 bg-emerald-100/60 rounded-full blur-3xl" />
        <div className="absolute top-40 -right-20 w-96 h-96 bg-amber-100/70 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Text Column (7 cols on lg) */}
          <div className="lg:col-span-7 text-center lg:text-left space-y-6">
            
            {/* Pill Announcement */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-stone-200/90 shadow-xs text-xs font-semibold text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-[#0F382C] font-bold">Campus Book Marketplace</span>
              <span className="text-stone-300">•</span>
              <span className="text-stone-500">Zero commission barter & sales</span>
            </div>

            {/* Main Heading */}
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
              Discover Your Next <br className="hidden sm:inline" />
              <span className="relative inline-block text-[#0F382C]">
                Favourite Book
                <svg
                  className="absolute -bottom-2 left-0 w-full text-amber-500/70"
                  viewBox="0 0 250 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M3 9C60 3 190 3 247 9"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            {/* Supporting Description */}
            <p className="text-base sm:text-lg text-stone-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-sans">
              Connect with fellow students to buy pre-loved semester textbooks at up to 70% discount, 
              sell completed course books in minutes, or swap reads through verified campus barter exchanges.
            </p>

            {/* Search Bar Input */}
            <form onSubmit={handleSearch} className="max-w-xl mx-auto lg:mx-0">
              <div className="relative flex items-center bg-white rounded-2xl border-2 border-stone-200 hover:border-emerald-600 focus-within:border-[#0F382C] shadow-lg shadow-stone-900/5 transition-all p-1.5">
                <Search className="w-5 h-5 text-stone-400 ml-3 shrink-0" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by book title, author, course, or ISBN..."
                  className="w-full px-3 py-2 text-sm text-slate-800 placeholder-stone-400 focus:outline-hidden bg-transparent"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#0F382C] hover:bg-emerald-900 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shrink-0 flex items-center gap-1.5"
                >
                  <span>Search</span>
                </button>
              </div>
            </form>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={onExploreClick}
                className="px-7 py-3.5 bg-[#0F382C] hover:bg-emerald-950 text-white font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-emerald-950/20 transition-all flex items-center gap-2 group active:scale-95"
              >
                <span>Explore Books</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={onSellClick}
                className="px-7 py-3.5 bg-white hover:bg-stone-50 text-slate-800 font-bold rounded-xl border-2 border-stone-200 hover:border-stone-300 transition-all flex items-center gap-2 shadow-xs active:scale-95"
              >
                <PlusCircle className="w-4 h-4 text-emerald-700" />
                <span>Sell Your Books</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-stone-500 font-medium">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Verified Student Listings</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Repeat className="w-4 h-4 text-amber-600" />
                <span>Direct Campus Handover</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>0% Commission Fee</span>
              </div>
            </div>

          </div>

          {/* Right Visual Column (5 cols on lg) */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Main Visual Card */}
              <div className="relative bg-white rounded-3xl p-6 shadow-2xl shadow-stone-900/10 border border-stone-200/80">
                <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-stone-100 mb-6">
                  <img
                    src="https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=800"
                    alt="Campus Library Books"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-5">
                    <div className="text-white">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-400 text-stone-900 uppercase tracking-wider">
                        Trending On Campus
                      </span>
                      <h3 className="font-serif text-lg font-bold mt-1 text-white leading-tight">
                        Introduction to Algorithms (CLRS)
                      </h3>
                      <p className="text-xs text-stone-200">
                        Listed by CSE Dept • ₹680 (Save 51%)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Micro Stats inside Card */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="bg-[#FAF8F4] p-3 rounded-xl border border-stone-200/60">
                    <div className="flex items-center gap-2 text-[#0F382C] font-black text-lg font-mono">
                      <BookOpen className="w-4 h-4 text-emerald-700" />
                      ₹240 - ₹690
                    </div>
                    <p className="text-[11px] text-stone-500 font-medium">Avg Semester Book Cost</p>
                  </div>
                  <div className="bg-[#FAF8F4] p-3 rounded-xl border border-stone-200/60">
                    <div className="flex items-center gap-2 text-amber-700 font-black text-lg font-mono">
                      <Repeat className="w-4 h-4 text-amber-600" />
                      100% Free
                    </div>
                    <p className="text-[11px] text-stone-500 font-medium">Peer Barter Exchange</p>
                  </div>
                </div>
              </div>

              {/* Floating Badge 1 - Top Left */}
              <div className="absolute -top-6 -left-6 bg-white rounded-2xl p-3.5 shadow-xl border border-stone-200/90 hidden sm:flex items-center gap-3 animate-bounce [animation-duration:4s]">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-800">4.9 ★ Campus Trust</p>
                  <p className="text-[10px] text-stone-500">Over 3,500 active students</p>
                </div>
              </div>

              {/* Floating Badge 2 - Bottom Right */}
              <div className="absolute -bottom-6 -right-6 bg-[#0F382C] text-white rounded-2xl p-4 shadow-xl border border-emerald-900/50 hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-900 flex items-center justify-center font-bold">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-amber-300">12,400+ Books</p>
                  <p className="text-[10px] text-emerald-100">Saved from waste this year</p>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Bottom Stats Row */}
        <div className="mt-16 pt-10 border-t border-stone-200/80 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {statsData.map((stat, idx) => (
            <div key={idx} className="space-y-1">
              <div className="font-serif text-2xl sm:text-3xl font-black text-[#0F382C]">
                {stat.value}
              </div>
              <p className="text-xs sm:text-sm text-stone-500 font-medium">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
