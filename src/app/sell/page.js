"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  BookOpen,
  Repeat,
  Upload,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  MapPin,
  IndianRupee,
  ShieldCheck,
  Eye,
  Barcode,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

function SellContent() {
  const searchParams = useSearchParams();
  const { showToast, addBook } = useBookContext();

  const queryTitle = searchParams.get("title") || "";
  const queryAuthor = searchParams.get("author") || "";
  const queryIsbn = searchParams.get("isbn") || "";
  const queryYear = searchParams.get("year") || "";
  const queryPublisher = searchParams.get("publisher") || "";

  const [formData, setFormData] = useState({
    title: queryTitle,
    author: queryAuthor,
    isbn: queryIsbn,
    category: "Computer Science",
    condition: "Like New",
    sellingPrice: "",
    originalPrice: "",
    edition: queryYear ? `Published ${queryYear}` : "Latest Edition",
    semester: "Semester 3 / 4",
    allowExchange: true,
    exchangeWishlist: "",
    meetupLocation: "Central Library Fountain or Main Canteen",
    description: queryPublisher ? `Publisher: ${queryPublisher}` : "",
    coverImage: "",
    extraImages: "",
  });

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [createdBook, setCreatedBook] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Update if query parameters change
  useEffect(() => {
    if (queryTitle || queryAuthor || queryIsbn) {
      setFormData((prev) => ({
        ...prev,
        title: queryTitle || prev.title,
        author: queryAuthor || prev.author,
        isbn: queryIsbn || prev.isbn,
        edition: queryYear ? `Published ${queryYear}` : prev.edition,
        description: queryPublisher ? `Publisher: ${queryPublisher}` : prev.description,
      }));
      showToast("Prefilled book details from ISBN Search!", "success");
    }
  }, [queryTitle, queryAuthor, queryIsbn, queryYear, queryPublisher]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.author || formData.sellingPrice === "") {
      showToast("Please fill in required book fields", "info");
      return;
    }

    const extraUrls = (formData.extraImages || "")
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      if (addBook) {
        const res = await addBook({
          title: formData.title,
          author: formData.author,
          ISBN: formData.isbn || "",
          category: formData.category || "Computer Science",
          condition: formData.condition || "Like New",
          price: Number(formData.sellingPrice),
          originalPrice: formData.originalPrice
            ? Number(formData.originalPrice)
            : Math.round(Number(formData.sellingPrice) * 1.5),
          edition: formData.edition || "Latest Edition",
          availableForExchange: Boolean(formData.allowExchange),
          exchangeWishlist: formData.exchangeWishlist || "",
          meetupLocation: formData.meetupLocation || "Central Library Lawn",
          description: formData.description || "Student verified copy.",
          image: formData.coverImage.trim() || undefined,
          images: extraUrls,
        });
        if (!res?.success) return;
        setCreatedBook(res.book || null);
      }

      setIsSubmitted(true);
      showToast(`"${formData.title}" published! Live on Explore Books & Dashboard.`, "success");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-[#FAF8F4] p-6 sm:p-8 rounded-3xl border border-stone-200/80 shadow-xs">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md">
          Student Seller Hub
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F382C] mt-2">
          List a Book for Sale or Exchange
        </h1>
        <p className="text-sm text-stone-600 mt-1 max-w-xl">
          Give your finished semester textbooks to juniors or classmates.
          Zero listing fees, 100% peer-to-peer payout on campus handover.
        </p>

        {queryIsbn && (
          <div className="mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-900 font-semibold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Prefilled details for ISBN: <strong className="font-mono">{queryIsbn}</strong>. Please enter your desired selling price and condition below!
            </span>
          </div>
        )}
      </div>

      {isSubmitted ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-emerald-200 text-center shadow-lg space-y-4 animate-in zoom-in-95 duration-200">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-stone-900">
            Book Listed Successfully!
          </h2>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Your listing for <strong className="text-stone-900">"{formData.title}"</strong> by {formData.author} is now live in the campus catalog for ₹{formData.sellingPrice}.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/books"
              className="px-6 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow hover:bg-[#144838] transition-colors"
            >
              View on Explore Books
            </Link>
            <Link
              href="/seller/dashboard"
              className="px-6 py-2.5 rounded-xl bg-amber-100 text-amber-950 font-bold text-xs border border-amber-300 shadow-2xs hover:bg-amber-200 transition-colors"
            >
              View in Seller Dashboard
            </Link>
            <button
              type="button"
              onClick={() => {
                setIsSubmitted(false);
                setFormData({
                  title: "",
                  author: "",
                  isbn: "",
                  category: "Computer Science",
                  condition: "Like New",
                  sellingPrice: "",
                  originalPrice: "",
                  edition: "Latest Edition",
                  semester: "Semester 3 / 4",
                  allowExchange: true,
                  exchangeWishlist: "",
                  meetupLocation: "Central Library Fountain or Main Canteen",
                  description: "",
                });
              }}
              className="px-6 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-bold text-xs hover:bg-stone-50"
            >
              List Another Book
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/90 shadow-sm space-y-8"
        >
          {/* Section 1: Book Essentials */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#0F382C] pb-2 border-b border-stone-100 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-600" />
              <span>1. Book Information</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Book Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Introduction to Algorithms (CLRS)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Author(s) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  name="author"
                  value={formData.author}
                  onChange={handleChange}
                  placeholder="e.g. Cormen, Leiserson, Rivest"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Category / Branch <span className="text-rose-500">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C] bg-white cursor-pointer"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Engineering">Engineering</option>
                  <option value="Programming">Programming</option>
                  <option value="Fiction">Fiction</option>
                  <option value="Competitive Exams">Competitive Exams</option>
                  <option value="School Books">School Books</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  ISBN or Course Code
                </label>
                <input
                  type="text"
                  name="isbn"
                  value={formData.isbn}
                  onChange={handleChange}
                  placeholder="e.g. 9780132350884"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm font-mono focus:outline-none focus:border-[#0F382C]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Edition / Year
                </label>
                <input
                  type="text"
                  name="edition"
                  value={formData.edition}
                  onChange={handleChange}
                  placeholder="e.g. 4th Edition (2022)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Book Condition */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#0F382C] pb-2 border-b border-stone-100 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-600" />
              <span>2. Physical Condition</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  id: "New",
                  title: "New",
                  desc: "Brand new, unread or sealed copy.",
                },
                {
                  id: "Like New",
                  title: "Like New",
                  desc: "Pristine, no torn pages, minimal or zero markings.",
                },
                {
                  id: "Good",
                  title: "Good",
                  desc: "Minor highlight/pencil marks, intact spine.",
                },
                {
                  id: "Acceptable",
                  title: "Acceptable",
                  desc: "Visible wear, readable, all study chapters complete.",
                },
              ].map((cond) => (
                <label
                  key={cond.id}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    formData.condition === cond.id
                      ? "border-[#0F382C] bg-emerald-50/50 shadow-xs"
                      : "border-stone-200 hover:bg-stone-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="condition"
                    value={cond.id}
                    checked={formData.condition === cond.id}
                    onChange={handleChange}
                    className="sr-only"
                  />
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs sm:text-sm text-stone-900">
                      {cond.title}
                    </span>
                    {formData.condition === cond.id && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    )}
                  </div>
                  <p className="text-[11px] text-stone-500 leading-relaxed">
                    {cond.desc}
                  </p>
                </label>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Condition Notes & Details
              </label>
              <textarea
                rows={2}
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Mention any annotations, bookmarks, CD/companion materials included..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
              />
            </div>
          </div>

          {/* Section 3: Pricing & Barter Exchange */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-[#0F382C] pb-2 border-b border-stone-100 flex items-center gap-2">
              <Repeat className="w-5 h-5 text-amber-600" />
              <span>3. Pricing & Exchange Settings</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Your Selling Price (₹) <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 font-bold text-stone-400 text-sm">
                    ₹
                  </span>
                  <input
                    type="number"
                    required
                    name="sellingPrice"
                    value={formData.sellingPrice}
                    onChange={handleChange}
                    placeholder="450"
                    className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm font-bold text-stone-900 focus:outline-none focus:border-[#0F382C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Original Retail Price (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 font-bold text-stone-400 text-sm">
                    ₹
                  </span>
                  <input
                    type="number"
                    name="originalPrice"
                    value={formData.originalPrice}
                    onChange={handleChange}
                    placeholder="999"
                    className="w-full pl-8 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm text-stone-600 focus:outline-none focus:border-[#0F382C]"
                  />
                </div>
              </div>
            </div>

            {/* Exchange Toggle */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  name="allowExchange"
                  checked={formData.allowExchange}
                  onChange={handleChange}
                  className="w-4 h-4 rounded text-[#0F382C] focus:ring-amber-400"
                />
                <span className="font-bold text-xs sm:text-sm text-amber-950">
                  Allow Direct Book Exchange (Barter Swap for ₹0)
                </span>
              </label>

              {formData.allowExchange && (
                <div className="pl-6 pt-1">
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    What book would you like in exchange?
                  </label>
                  <input
                    type="text"
                    name="exchangeWishlist"
                    value={formData.exchangeWishlist}
                    onChange={handleChange}
                    placeholder="e.g. Operating System Concepts by Galvin or Database Systems"
                    className="w-full px-3.5 py-2 rounded-xl border border-amber-300/80 bg-white text-xs focus:outline-none focus:border-[#0F382C]"
                  />
                </div>
              )}
            </div>

            {/* Gallery Image URLs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Primary Cover Image URL (Optional)
                </label>
                <input
                  type="url"
                  name="coverImage"
                  value={formData.coverImage}
                  onChange={handleChange}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Additional Gallery Photos (Comma-separated URLs)
                </label>
                <input
                  type="text"
                  name="extraImages"
                  value={formData.extraImages}
                  onChange={handleChange}
                  placeholder="https://...back-cover.jpg, https://...pages.jpg"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                />
              </div>
            </div>

            {/* Meetup Location */}
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Preferred Campus Meetup Spot
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  name="meetupLocation"
                  value={formData.meetupLocation}
                  onChange={handleChange}
                  placeholder="e.g. Main Library Lawn or Mech Dept Canteen"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>You receive 100% of the sale price directly from the buyer.</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] disabled:opacity-60 text-amber-300 font-bold text-sm shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              {submitting ? "Publishing..." : "Publish Book Listing"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default function SellPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-stone-500">Loading Seller Portal...</div>}>
      <SellContent />
    </Suspense>
  );
}
