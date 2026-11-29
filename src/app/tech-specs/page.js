"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Code2,
  Atom,
  Layers,
  Cpu,
  Workflow,
  Sparkles,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  HelpCircle,
  FileCode,
  FolderTree,
  Zap,
  Globe,
  Database,
  ShieldCheck,
  GraduationCap,
  ChevronRight,
  ExternalLink,
  Copy,
  Check,
} from "lucide-react";

export default function TechSpecsPage() {
  const [activeTab, setActiveTab] = useState("react"); // 'react' | 'nextjs' | 'viva'
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopyCode = (key, text) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header Hero */}
        <div className="bg-gradient-to-br from-[#0F382C] via-[#144436] to-[#0A261E] rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-amber-300">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Academic Presentation &amp; Architecture Showcase</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Dual Architecture Hub: <br />
              <span className="text-amber-400">React Core</span> &amp;{" "}
              <span className="text-emerald-300">Next.js App Router</span>
            </h1>

            <p className="text-sm sm:text-base text-stone-200 leading-relaxed">
              BookLoop is designed as a hybrid full-stack system. It implements the
              entire standard React curriculum (Hooks, Context API, Component Hierarchy,
              Controlled Forms, Virtual DOM optimization) powered by the modern Next.js
              App Router framework (File-based Routing, Dynamic Segments, Hybrid Rendering,
              Suspense Streaming, and SEO Metadata).
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
              <span className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 font-mono">
                ⚛️ React 19.3
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 font-mono">
                ▲ Next.js 16.4 (App Router)
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 font-mono">
                🎨 Tailwind CSS v4
              </span>
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="flex items-center gap-2 bg-stone-200/70 p-1.5 rounded-2xl w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab("react")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === "react"
                  ? "bg-[#0F382C] text-amber-300 shadow-md"
                  : "text-stone-700 hover:text-stone-900"
              }`}
            >
              <Atom className="w-4 h-4 text-cyan-400" />
              <span>React 19 Features (React Teacher)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("nextjs")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === "nextjs"
                  ? "bg-[#0F382C] text-amber-300 shadow-md"
                  : "text-stone-700 hover:text-stone-900"
              }`}
            >
              <Cpu className="w-4 h-4 text-emerald-400" />
              <span>Next.js Architecture (Next.js Teacher)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("viva")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === "viva"
                  ? "bg-[#0F382C] text-amber-300 shadow-md"
                  : "text-stone-700 hover:text-stone-900"
              }`}
            >
              <GraduationCap className="w-4 h-4 text-amber-400" />
              <span>Viva Q&amp;A &amp; Script</span>
            </button>
          </div>

          <div className="text-xs text-stone-500 font-medium">
            Click tabs to review technical talking points
          </div>
        </div>

        {/* =========================================================================
            TAB 1: REACT CURRICULUM FEATURES
           ========================================================================= */}
        {activeTab === "react" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Quick Summary Banner */}
            <div className="bg-cyan-50 border border-cyan-200 p-5 rounded-2xl flex items-start gap-3 text-cyan-950">
              <Atom className="w-6 h-6 text-cyan-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-sm">
                  What to tell your React Teacher:
                </h3>
                <p className="text-xs text-cyan-900/90 mt-1 leading-relaxed">
                  "Ma'am/Sir, this project is fully built with <strong>React functional components</strong>.
                  It showcases every core React concept: <strong>Component Composition</strong>,
                  global state management with the <strong>React Context API</strong> (eliminating prop drilling),
                  all standard React Hooks (<code>useState</code>, <code>useEffect</code>, <code>useContext</code>,
                  <code>useMemo</code>, <code>useRef</code>, <code>useCallback</code>), custom reusable hooks
                  (<code>useLocalStorage</code>, <code>useDebounce</code>), controlled inputs, and conditional rendering."
                </p>
              </div>
            </div>

            {/* Grid of React Features */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Feature 1: Context API */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-cyan-100 text-cyan-800 flex items-center justify-center font-bold">
                    01
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
                    src/context/BookContext.js
                  </span>
                </div>

                <h3 className="text-lg font-bold text-stone-900">
                  Global State Management (React Context API)
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Replaces complex prop drilling by providing a single source of truth
                  wrapped in a <code>&lt;BookProvider&gt;</code>. Components consume data
                  cleanly via the custom hook <code>useBookContext()</code>.
                </p>

                <div className="bg-stone-900 text-stone-200 p-3.5 rounded-2xl text-xs font-mono overflow-x-auto">
                  <p className="text-stone-400">// Consumed in any component:</p>
                  <p className="text-amber-300">
                    const &#123; cart, addToCart, wishlist, orders &#125; = useBookContext();
                  </p>
                </div>

                <ul className="text-xs text-stone-600 space-y-1.5 list-disc pl-4">
                  <li>Centralized Cart, Wishlist, and Order processing</li>
                  <li>Real-time sync with LocalStorage on client mount</li>
                  <li>Provides unified notification alerts via <code>showToast()</code></li>
                </ul>
              </div>

              {/* Feature 2: Complete Hook Suite */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                    02
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
                    React 19 Hooks
                  </span>
                </div>

                <h3 className="text-lg font-bold text-stone-900">
                  Standard &amp; Advanced React Hooks
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Every lifecycle and state interaction leverages modern functional hooks:
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                    <strong className="text-[#0F382C] block font-mono">useState</strong>
                    <span className="text-[11px] text-stone-500">
                      Search query, form data, tabs, modals
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                    <strong className="text-[#0F382C] block font-mono">useEffect</strong>
                    <span className="text-[11px] text-stone-500">
                      Storage sync &amp; window listeners
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                    <strong className="text-[#0F382C] block font-mono">useMemo</strong>
                    <span className="text-[11px] text-stone-500">
                      Multi-criteria filtering &amp; stats calculation
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200">
                    <strong className="text-[#0F382C] block font-mono">useRef</strong>
                    <span className="text-[11px] text-stone-500">
                      Latest state refs to avoid stale closures
                    </span>
                  </div>
                </div>
              </div>

              {/* Feature 3: Custom React Hooks */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                    03
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
                    src/hooks/
                  </span>
                </div>

                <h3 className="text-lg font-bold text-stone-900">
                  Custom Reusable React Hooks
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Engineered custom hooks to demonstrate deep understanding of hook composition:
                </p>

                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <code className="font-bold text-[#0F382C]">useLocalStorage(key, initialValue)</code>
                      <span className="text-[10px] text-stone-400">src/hooks/useLocalStorage.js</span>
                    </div>
                    <p className="text-[11px] text-stone-600">
                      Syncs any component state with browser localStorage with SSR hydration guards.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <code className="font-bold text-[#0F382C]">useDebounce(value, delay)</code>
                      <span className="text-[10px] text-stone-400">src/hooks/useDebounce.js</span>
                    </div>
                    <p className="text-[11px] text-stone-600">
                      Debounces live search keystrokes to prevent laggy re-renders and unnecessary API calls.
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature 4: Component Architecture */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold">
                    04
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
                    Component Tree
                  </span>
                </div>

                <h3 className="text-lg font-bold text-stone-900">
                  Modular Component Hierarchy
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Clean separation of concerns with atomic components:
                </p>

                <div className="bg-[#FAF8F4] p-3.5 rounded-2xl border border-stone-200/80 font-mono text-[11px] text-stone-700 space-y-1">
                  <p>📁 &lt;BookProvider&gt; (Root State)</p>
                  <p className="pl-4">├── 📁 &lt;Navbar&gt; (Live Cart &amp; Wishlist Badges)</p>
                  <p className="pl-4">├── 📁 &lt;BookCard&gt; (Card, Hover Spine, Quick Preview)</p>
                  <p className="pl-4">├── 📁 &lt;BookCardSkeleton&gt; (Shimmer Loading Skeleton)</p>
                  <p className="pl-4">├── 📁 &lt;QuickViewModal&gt; (Detail Preview Modal)</p>
                  <p className="pl-4">├── 📁 &lt;IsbnSearch&gt; (Open Library API UI)</p>
                  <p className="pl-4">└── 📁 &lt;Footer&gt; (Links &amp; Newsletter)</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 2: NEXT.JS APP ROUTER ARCHITECTURE
           ========================================================================= */}
        {activeTab === "nextjs" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Quick Summary Banner */}
            <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl flex items-start gap-3 text-emerald-950">
              <Cpu className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-sm">
                  What to tell your Next.js Teacher:
                </h3>
                <p className="text-xs text-emerald-900/90 mt-1 leading-relaxed">
                  "Sir/Ma'am, BookLoop is engineered using the latest <strong>Next.js 16 App Router</strong>.
                  It highlights <strong>file-system routing</strong> (with nested route groups and dynamic parameters like <code>/books/[id]</code>
                  and <code>/orders/[id]</code>), hybrid rendering via the <strong>&quot;use client&quot;</strong> directive,
                  optimized client navigation with <strong>Next.js &lt;Link&gt;</strong> prefetching,
                  <strong>&lt;Suspense&gt; streaming boundaries</strong> with custom skeleton fallbacks,
                  and exportable <strong>SEO Metadata</strong>."
                </p>
              </div>
            </div>

            {/* Grid of Next.js Features */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Feature 1: File-System Routing */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                    01
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
                    App Router (src/app/)
                  </span>
                </div>

                <h3 className="text-lg font-bold text-stone-900">
                  Next.js App Router &amp; Route Hierarchy
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Routes map 1:1 to directory structures with specialized Next.js files (<code>layout.js</code>, <code>page.js</code>, <code>not-found.js</code>).
                </p>

                <div className="bg-stone-900 text-stone-200 p-3.5 rounded-2xl text-xs font-mono space-y-1">
                  <p className="text-emerald-400">src/app/</p>
                  <p className="pl-3">├── layout.js <span className="text-stone-500">(Root Layout &amp; Metadata)</span></p>
                  <p className="pl-3">├── page.js <span className="text-stone-500">(Home /)</span></p>
                  <p className="pl-3">├── books/</p>
                  <p className="pl-6">├── page.js <span className="text-stone-500">(/books)</span></p>
                  <p className="pl-6">└── [id]/page.js <span className="text-amber-400">(/books/:id - Dynamic)</span></p>
                  <p className="pl-3">├── orders/</p>
                  <p className="pl-6">├── page.js <span className="text-stone-500">(/orders)</span></p>
                  <p className="pl-6">└── [id]/page.js <span className="text-amber-400">(/orders/:id - Dynamic Tracking)</span></p>
                  <p className="pl-3">├── seller/dashboard/page.js</p>
                  <p className="pl-3">└── exchange/page.js</p>
                </div>
              </div>

              {/* Feature 2: Dynamic Route Segments [id] */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
                    02
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
                    src/app/**/[id]/
                  </span>
                </div>

                <h3 className="text-lg font-bold text-stone-900">
                  Dynamic Route Segments ([id])
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Demonstrates URL param unwrapping and dynamic fetching without server reloads:
                </p>

                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <strong className="text-[#0F382C] block font-mono text-[12px]">
                      /books/[id] &rarr; /books/book-1
                    </strong>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      Renders individual book view, related books, and direct seller chat modal.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-stone-50 border border-stone-200">
                    <strong className="text-[#0F382C] block font-mono text-[12px]">
                      /orders/[id] &rarr; /orders/ORD-8492
                    </strong>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      Renders 5-stage live milestone tracking timeline and printable student invoice.
                    </p>
                  </div>
                </div>

                <div className="bg-stone-900 text-stone-200 p-3 rounded-2xl text-xs font-mono">
                  <p className="text-stone-400">// Next.js App Router unwrapping:</p>
                  <p className="text-amber-300">
                    const resolvedParams = use(params);<br />
                    const orderId = resolvedParams.id;
                  </p>
                </div>
              </div>

              {/* Feature 3: Server vs. Client Hybrid Architecture */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
                    03
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
                    &quot;use client&quot;
                  </span>
                </div>

                <h3 className="text-lg font-bold text-stone-900">
                  Server vs. Client Component Boundaries
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Next.js defaults to Server Components for performance, while interactive
                  islands (forms, chat, localStorage listeners) declare <code>&quot;use client&quot;</code>.
                </p>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <strong className="text-emerald-900 block font-bold">Server Scope</strong>
                    <p className="text-[11px] text-emerald-800 mt-0.5">
                      Fast initial HTML render, zero bundle weight, SEO crawlers receive full markup.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200">
                    <strong className="text-amber-900 block font-bold">Client Islands</strong>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      Handles interactivity: search filters, cart drawers, ISBN API fetching, and live messaging.
                    </p>
                  </div>
                </div>
              </div>

              {/* Feature 4: Suspense & Streaming */}
              <div className="bg-white rounded-3xl p-6 border border-stone-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-800 flex items-center justify-center font-bold">
                    04
                  </div>
                  <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
                    &lt;Suspense&gt;
                  </span>
                </div>

                <h3 className="text-lg font-bold text-stone-900">
                  Streaming &amp; Suspense Boundaries
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Pages utilizing URL search parameters (<code>/books</code>, <code>/messages</code>, <code>/login</code>)
                  are wrapped inside React Suspense boundaries with skeleton cards, preventing hydration blocks:
                </p>

                <div className="bg-stone-900 text-stone-200 p-3.5 rounded-2xl text-xs font-mono">
                  <p className="text-amber-300">
                    &lt;Suspense fallback=&#123;&lt;BookCardSkeleton /&gt;&#125;&gt;<br />
                    &nbsp;&nbsp;&lt;BooksContent /&gt;<br />
                    &lt;/Suspense&gt;
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* =========================================================================
            TAB 3: PRESENTATION & VIVA GUIDE
           ========================================================================= */}
        {activeTab === "viva" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Quick Pitch */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-amber-100 text-amber-900">
                  <Sparkles className="w-5 h-5 text-amber-700" />
                </span>
                <h3 className="text-xl font-bold text-stone-900">
                  30-Second Elevator Pitch For Any Evaluator
                </h3>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-stone-200 text-xs sm:text-sm text-stone-800 leading-relaxed italic">
                &ldquo;BookLoop is a student textbook exchange and peer-to-peer campus marketplace.
                Technically, it is built on <strong>React 19</strong> using functional components and the <strong>Context API</strong> for global state management.
                On top of React, we used <strong>Next.js 16 App Router</strong> to implement production-grade file-based routing, dynamic segments
                (<code>/books/[id]</code>, <code>/orders/[id]</code>), Suspense streaming, and external API integration with the Open Library database.
                It fulfills both React frontend requirements and modern full-stack Next.js architectural patterns.&rdquo;
              </div>
            </div>

            {/* React Questions */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <Atom className="w-5 h-5 text-cyan-600" />
                <span>Top 3 Questions Your React Teacher Will Ask</span>
              </h3>

              <div className="space-y-3">
                {[
                  {
                    q: "Q1: How did you manage global state in this React project? Did you use Redux?",
                    a: "We used the built-in React Context API via BookProvider in `src/context/BookContext.js`. It manages cart items, wishlist, order tracking, authentication state, and exchange requests without needing third-party Redux boilerplate. Any component simply calls `useBookContext()` to read or mutate state.",
                  },
                  {
                    q: "Q2: Where did you use useEffect and why is it important?",
                    a: "We used `useEffect` for synchronizing state with browser `localStorage` on client mount, and for auto-dismissing toast notifications. In Next.js, running localStorage access inside useEffect guarantees hydration safety because it only executes on the client after the initial HTML renders.",
                  },
                  {
                    q: "Q3: How did you optimize rendering performance in React?",
                    a: "We used `useMemo` in Explore Books (`/books`) to recalculate filtered and sorted textbooks only when search queries or category filters change. We also used `useRef` to maintain latest values without triggering unnecessary re-render cycles.",
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs space-y-2"
                  >
                    <h4 className="font-bold text-sm text-stone-900">{item.q}</h4>
                    <p className="text-xs text-stone-600 leading-relaxed bg-[#FAF8F4] p-3 rounded-xl border border-stone-100">
                      <strong>Answer:</strong> {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Next.js Questions */}
            <div className="space-y-4 pt-4">
              <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2">
                <Cpu className="w-5 h-5 text-emerald-600" />
                <span>Top 3 Questions Your Next.js Teacher Will Ask</span>
              </h3>

              <div className="space-y-3">
                {[
                  {
                    q: "Q1: Explain the difference between Next.js Pages Router and App Router in your project.",
                    a: "BookLoop uses the modern App Router (`src/app`), introduced in Next.js 13+. In App Router, every folder defines a route segment, and routing is determined by `page.js` files. Root layout (`layout.js`) persists across navigation without unmounting, which keeps our audio/toast/state persistent.",
                  },
                  {
                    q: "Q2: What is the purpose of 'use client' in Next.js?",
                    a: "By default, Next.js App Router components are Server Components. When a component requires browser APIs (like localStorage, window listeners, onClick handlers, or React hooks like useState), we place `'use client'` at the very top. This marks the boundary between server-rendered and client-hydrated code.",
                  },
                  {
                    q: "Q3: How do Dynamic Routes work in your Next.js application?",
                    a: "We implemented dynamic folder segments using square brackets: `src/app/books/[id]/page.js` and `src/app/orders/[id]/page.js`. In Next.js, the `[id]` parameter is dynamically extracted from the URL path, allowing one template to render infinite book records or order tracking timelines.",
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-white border border-stone-200/90 shadow-2xs space-y-2"
                  >
                    <h4 className="font-bold text-sm text-stone-900">{item.q}</h4>
                    <p className="text-xs text-stone-600 leading-relaxed bg-[#FAF8F4] p-3 rounded-xl border border-stone-100">
                      <strong>Answer:</strong> {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Bottom CTA to explore app */}
        <div className="bg-stone-900 rounded-3xl p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg font-bold text-white">
              Ready to demonstrate BookLoop live?
            </h3>
            <p className="text-xs text-stone-400">
              Explore catalog filtering, try the ISBN API search, or check out demo order tracking.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/books"
              className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs shadow transition-colors"
            >
              Explore Catalog &rarr;
            </Link>
            <Link
              href="/isbn-search"
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-colors"
            >
              Test ISBN Lookup &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
