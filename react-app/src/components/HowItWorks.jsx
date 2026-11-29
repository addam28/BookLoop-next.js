// src/components/HowItWorks.jsx
import React from 'react';
import { 
  Search, 
  Repeat, 
  MapPin, 
  Sparkles, 
  ArrowRight, 
  HelpCircle 
} from 'lucide-react';
import { howItWorksSteps } from '../data/booksData';

const iconMap = {
  Search,
  Repeat,
  MapPin,
  Sparkles
};

export default function HowItWorks({ onGetStarted }) {
  return (
    <section className="py-16 md:py-24 bg-[#FAF8F4] border-t border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-200/80 text-stone-700 text-xs font-bold uppercase tracking-wider mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-emerald-700" />
            <span>Simple 4-Step Process</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            How BookLoop Works
          </h2>
          <p className="text-stone-600 text-sm sm:text-base mt-3">
            BookLoop is tailored specifically for college campuses. Save money on syllabus books and help your peers study smarter.
          </p>
        </div>

        {/* 4 Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {howItWorksSteps.map((item, idx) => {
            const IconComp = iconMap[item.iconName] || Sparkles;
            return (
              <div 
                key={idx}
                className="relative bg-white rounded-2xl p-6 border border-stone-200/80 shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between group hover:-translate-y-1"
              >
                <div>
                  {/* Step Number & Icon */}
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-serif text-3xl font-black text-emerald-950/20 group-hover:text-emerald-900/40 transition-colors">
                      {item.step}
                    </span>
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#0F382C] border border-emerald-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <IconComp className="w-6 h-6" />
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-serif text-lg font-bold text-slate-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Highlight Badge */}
                <div className="mt-5 pt-4 border-t border-stone-100">
                  <span className="inline-block text-[11px] font-semibold text-emerald-800 bg-emerald-50/80 px-2.5 py-1 rounded-md">
                    ✓ {item.highlight}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Banner */}
        <div className="mt-14 p-8 rounded-3xl bg-[#0F382C] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div>
            <h3 className="font-serif text-xl sm:text-2xl font-bold">
              Ready to recycle your semester reads?
            </h3>
            <p className="text-emerald-100/80 text-xs sm:text-sm mt-1 max-w-xl">
              Post your textbooks in less than a minute with ISBN autofill and connect directly with campus buyers.
            </p>
          </div>
          <button
            onClick={onGetStarted}
            className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-sm rounded-xl transition-all shadow-md shrink-0 flex items-center gap-2"
          >
            <span>Start Selling Today</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
}
