"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Barcode,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  BookOpen,
  ArrowRight,
  Sparkles,
  Building2,
  Calendar,
  User,
  ExternalLink,
  RotateCcw,
  Tag,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

export default function IsbnSearch({ isStandalone = false }) {
  const [isbnInput, setIsbnInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchStatus, setSearchStatus] = useState("idle"); // 'idle' | 'found' | 'not_found' | 'error'
  const [validationError, setValidationError] = useState("");
  const [apiErrorMessage, setApiErrorMessage] = useState("");
  const [bookResult, setBookResult] = useState(null);

  const { showToast } = useBookContext();

  // Validate 10 or 13-digit ISBN
  const validateIsbn = (raw) => {
    const cleaned = raw.replace(/[-\s]/g, "");
    if (!cleaned) {
      return { valid: false, error: "Please enter an ISBN number." };
    }
    // Check 10-digit ISBN: 9 digits followed by a digit or X
    const isbn10Regex = /^[0-9]{9}[0-9Xx]$/;
    // Check 13-digit ISBN: 13 digits
    const isbn13Regex = /^[0-9]{13}$/;

    if (!isbn10Regex.test(cleaned) && !isbn13Regex.test(cleaned)) {
      return {
        valid: false,
        error:
          "Invalid ISBN format. Please enter a valid 10-digit or 13-digit ISBN (e.g., 9780132350884 or 0596517742).",
      };
    }

    return { valid: true, cleaned };
  };

  const handleSearch = async (e) => {
    if (e) e.preventDefault();

    setValidationError("");
    setApiErrorMessage("");
    setSearchStatus("idle");
    setBookResult(null);

    const validation = validateIsbn(isbnInput);
    if (!validation.valid) {
      setValidationError(validation.error);
      return;
    }

    const cleanIsbn = validation.cleaned;
    setLoading(true);

    try {
      const url = `https://openlibrary.org/api/books?bibkeys=ISBN:${cleanIsbn}&format=json&jscmd=data`;
      const response = await fetch(url, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          `Open Library service responded with status ${response.status}`
        );
      }

      const data = await response.json();
      const key = `ISBN:${cleanIsbn}`;
      const foundData = data[key];

      if (foundData && foundData.title) {
        // Parse Authors
        let authorName = "Unknown Author";
        if (Array.isArray(foundData.authors) && foundData.authors.length > 0) {
          authorName = foundData.authors.map((a) => a.name).join(", ");
        }

        // Parse Publishers
        let publisherName = "Publisher Not Specified";
        if (
          Array.isArray(foundData.publishers) &&
          foundData.publishers.length > 0
        ) {
          publisherName = foundData.publishers.map((p) => p.name).join(", ");
        }

        // Parse Publish Date / Year
        const publishYear = foundData.publish_date || "N/A";

        // Parse Book Cover
        let coverUrl =
          foundData.cover?.large ||
          foundData.cover?.medium ||
          foundData.cover?.small ||
          `https://covers.openlibrary.org/b/isbn/${cleanIsbn}-M.jpg`;

        const parsedBook = {
          title: foundData.title + (foundData.subtitle ? `: ${foundData.subtitle}` : ""),
          author: authorName,
          publisher: publisherName,
          publishYear: publishYear,
          isbn: cleanIsbn,
          coverUrl: coverUrl,
          pages: foundData.number_of_pages || "N/A",
          subjects: Array.isArray(foundData.subjects)
            ? foundData.subjects.slice(0, 3).map((s) => s.name).join(", ")
            : "",
          openLibraryUrl: foundData.url || "",
        };

        setBookResult(parsedBook);
        setSearchStatus("found");
        showToast("Book Found Successfully!", "success");
      } else {
        setSearchStatus("not_found");
        setApiErrorMessage("No book found. Please check the ISBN.");
      }
    } catch (err) {
      console.error("Open Library API Fetch Error:", err);
      setSearchStatus("error");
      setApiErrorMessage(
        "Unable to fetch book information from Open Library. Please verify your connection or try another ISBN."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectSample = (sampleIsbn) => {
    setIsbnInput(sampleIsbn);
    setValidationError("");
  };

  return (
    <div className={`w-full ${isStandalone ? "" : "max-w-4xl mx-auto"}`}>
      {/* Search Input Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-lg space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center shadow-xs">
              <Barcode className="w-4 h-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Open Library Live Lookup
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C] tracking-tight">
            Search by ISBN (10 or 13 Digits)
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 mt-1">
            Instantly fetch official book title, authors, publisher, publication
            year, and cover art directly from the international Open Library catalog.
          </p>
        </div>

        {/* Input Form (Requirements 2 & 3) */}
        <form onSubmit={handleSearch} className="space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Barcode className="w-5 h-5 text-stone-400 absolute left-4 top-3.5 pointer-events-none" />
              <input
                type="text"
                value={isbnInput}
                onChange={(e) => {
                  setIsbnInput(e.target.value);
                  if (validationError) setValidationError("");
                }}
                placeholder="Enter 10 or 13-digit ISBN (e.g. 9780132350884)..."
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-stone-900 placeholder-stone-400 text-sm sm:text-base font-mono focus:outline-none focus:ring-2 focus:ring-[#0F382C]/30 focus:border-[#0F382C] focus:bg-white shadow-inner transition-all"
              />
            </div>

            {/* Search Book Button (Requirement 3) */}
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-[#0F382C] hover:bg-[#154b3a] active:scale-[0.98] disabled:opacity-75 text-amber-300 font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-all shrink-0 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
                  <span>Searching...</span>
                </>
              ) : (
                <>
                  <Search className="w-5 h-5 text-amber-400" />
                  <span>Search Book</span>
                </>
              )}
            </button>
          </div>

          {/* Validation Error Message */}
          {validationError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Sample ISBN Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-stone-500">
            <span className="font-semibold text-stone-400">Try Sample ISBNs:</span>
            {[
              { label: "Clean Code", isbn: "9780132350884" },
              { label: "JavaScript: Good Parts", isbn: "9780596517748" },
              { label: "Design Patterns", isbn: "9780201633610" },
              { label: "Effective Java", isbn: "9780134685991" },
            ].map((sample) => (
              <button
                key={sample.isbn}
                type="button"
                onClick={() => handleSelectSample(sample.isbn)}
                className="px-2.5 py-1 rounded-full bg-stone-100 hover:bg-amber-100 hover:text-amber-900 text-stone-700 font-mono text-[11px] transition-colors"
              >
                {sample.label} ({sample.isbn})
              </button>
            ))}
          </div>
        </form>

        {/* Loading State (Requirement 8) */}
        {loading && (
          <div className="p-8 text-center bg-stone-50 rounded-2xl border border-stone-200 animate-pulse space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#0F382C] mx-auto" />
            <p className="text-sm font-semibold text-stone-700">
              Querying Open Library Database for ISBN: {isbnInput}...
            </p>
            <p className="text-xs text-stone-400">
              Fetching catalog title, author metadata and publisher details.
            </p>
          </div>
        )}

        {/* Requirement 7: Not Found Message */}
        {searchStatus === "not_found" && !loading && (
          <div className="p-6 rounded-2xl bg-amber-50/80 border border-amber-300 text-center space-y-2 animate-in fade-in duration-200">
            <AlertCircle className="w-8 h-8 text-amber-700 mx-auto" />
            <h3 className="text-base font-bold text-amber-950">
              No book found. Please check the ISBN.
            </h3>
            <p className="text-xs text-amber-800 max-w-md mx-auto">
              Please double check the 10-digit or 13-digit number printed on the back cover or copyright page.
            </p>
          </div>
        )}

        {/* Requirement 10: Graceful API Error Message */}
        {searchStatus === "error" && !loading && (
          <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-center space-y-2 animate-in fade-in duration-200">
            <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
            <h3 className="text-base font-bold text-rose-900">
              Connection or API Notice
            </h3>
            <p className="text-xs text-rose-700 max-w-md mx-auto">
              {apiErrorMessage}
            </p>
          </div>
        )}

        {/* Requirements 5 & 6 & 9: Book Found Display */}
        {searchStatus === "found" && bookResult && !loading && (
          <div className="space-y-4 animate-in zoom-in-95 duration-200">
            {/* Requirement 6: Success Banner */}
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 flex items-center justify-between gap-3 text-emerald-950 shadow-xs">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <span className="text-sm font-bold">
                  Book Found Successfully!
                </span>
              </div>
              <span className="text-xs font-mono font-bold bg-white px-2.5 py-0.5 rounded-full border border-emerald-200 text-emerald-800">
                ISBN: {bookResult.isbn}
              </span>
            </div>

            {/* Book Information Card (Requirement 5) */}
            <div className="bg-[#FAF8F4] rounded-2xl p-6 border border-stone-200/90 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              {/* Book Cover (Requirement 5) */}
              <div className="md:col-span-4 flex flex-col items-center">
                <div className="relative w-36 sm:w-44 aspect-[3/4] rounded-xl overflow-hidden shadow-xl border-2 border-stone-200 bg-stone-100 flex items-center justify-center">
                  <div className="absolute top-0 bottom-0 left-0 w-3 bg-gradient-to-r from-stone-900/40 via-stone-900/10 to-transparent z-10 pointer-events-none" />
                  <img
                    src={bookResult.coverUrl}
                    alt={bookResult.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // fallback to standard openlibrary placeholder
                      e.target.onerror = null;
                      e.target.src = "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=400";
                    }}
                  />
                </div>
                <span className="text-[11px] text-stone-500 mt-2 font-mono">
                  Verified ISBN: {bookResult.isbn}
                </span>
              </div>

              {/* Book Details (Requirement 5) */}
              <div className="md:col-span-8 space-y-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                    Open Library Record
                  </span>
                  {/* Book Title */}
                  <h3 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1 leading-snug">
                    {bookResult.title}
                  </h3>
                  {/* Author */}
                  <p className="text-sm text-stone-700 mt-1 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>
                      by <strong className="text-stone-900">{bookResult.author}</strong>
                    </span>
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-stone-200/70 text-xs text-stone-600">
                  {/* Publisher */}
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-stone-200/70">
                    <Building2 className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-stone-400 block">
                        Publisher
                      </span>
                      <strong className="text-stone-800 truncate block">
                        {bookResult.publisher}
                      </strong>
                    </div>
                  </div>

                  {/* Publication Year */}
                  <div className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-stone-200/70">
                    <Calendar className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <span className="text-[10px] text-stone-400 block">
                        Publication Year / Date
                      </span>
                      <strong className="text-stone-800 block">
                        {bookResult.publishYear}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Requirement 9: "Sell This Book" Button */}
                <div className="pt-3 border-t border-stone-200/70 flex flex-col sm:flex-row items-center gap-3">
                  <Link
                    href={`/sell?title=${encodeURIComponent(
                      bookResult.title
                    )}&author=${encodeURIComponent(
                      bookResult.author
                    )}&isbn=${encodeURIComponent(
                      bookResult.isbn
                    )}&publisher=${encodeURIComponent(
                      bookResult.publisher
                    )}&year=${encodeURIComponent(bookResult.publishYear)}`}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#0F382C] hover:bg-[#144838] active:scale-[0.98] text-amber-300 font-bold text-xs sm:text-sm shadow-md transition-all group"
                  >
                    <Tag className="w-4 h-4 text-amber-400" />
                    <span>Sell This Book on Campus</span>
                    <ArrowRight className="w-4 h-4 text-amber-400 transition-transform group-hover:translate-x-1" />
                  </Link>

                  {bookResult.openLibraryUrl && (
                    <a
                      href={bookResult.openLibraryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl border border-stone-300 text-stone-700 hover:text-stone-900 hover:bg-white text-xs font-semibold transition-colors"
                    >
                      <span>View on Open Library</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
