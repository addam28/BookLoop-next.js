"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Repeat,
  CheckCircle2,
  MapPin,
  Star,
  User,
  Barcode,
  ShieldCheck,
  MessageSquare,
  Sparkles,
  Share2,
  Calendar,
  BookOpen,
  Send,
  X,
  CreditCard,
  Building2,
  Award,
} from "lucide-react";
import { getBookById, featuredBooksData } from "@/data/booksData";
import { useBookContext } from "@/context/BookContext";
import BookCard from "@/components/BookCard";

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params?.id;

  const {
    books,
    addToCart,
    toggleWishlist,
    isWishlisted,
    setIsCartOpen,
    showToast,
    addOrder,
    sendMessageToSeller,
    currentUser,
  } = useBookContext();

  const book = books.find((b) => b.id === bookId) || getBookById(bookId);

  // Contact Seller Chat Modal State
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState(
    `Hi ${book?.seller?.name || "Seller"}, I'm interested in buying "${book?.title}". Is it still available for campus pickup?`
  );
  const [messageSent, setMessageSent] = useState(false);
  const [createdConvId, setCreatedConvId] = useState(null);

  if (!book) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
          <BookOpen className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-stone-900">Book Not Found</h1>
        <p className="text-sm text-stone-500 max-w-md mx-auto">
          The requested book listing might have been exchanged or removed by the student seller.
        </p>
        <Link
          href="/books"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Books</span>
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(book.id);

  // Condition styling
  const conditionStyles = {
    "Like New": {
      bg: "bg-emerald-50 text-emerald-800 border-emerald-300",
      dot: "bg-emerald-500",
      description: "Pristine cover, clean crisp pages without pen/pencil marks or moisture damage.",
    },
    Good: {
      bg: "bg-amber-50 text-amber-900 border-amber-300",
      dot: "bg-amber-500",
      description: "Intact spine and complete chapters. May contain light study highlights or marginal notes.",
    },
    Acceptable: {
      bg: "bg-sky-50 text-sky-800 border-sky-300",
      dot: "bg-sky-500",
      description: "Readable condition with spine creasing, all syllabus problem sets and text fully readable.",
    },
  };

  const conditionInfo = conditionStyles[book.condition] || conditionStyles["Good"];

  // Related books from same category
  const relatedBooks = featuredBooksData
    .filter((b) => b.id !== book.id && b.category === book.category)
    .slice(0, 3);

  const handleBuyNow = () => {
    if (addOrder) {
      const newOrd = addOrder({
        bookId: book.id,
        title: book.title,
        author: book.author,
        coverImage: book.coverImage,
        sellerName: book.seller?.name || "Campus Seller",
        sellerCollege: book.seller?.college || "Delhi Technological University (DTU)",
        sellerDept: book.seller?.department || "CSE",
        sellerPhone: "+91 98765 43210",
        price: book.price,
        originalPrice: book.originalPrice,
        meetupLocation: book.seller?.meetupLocation || "Central Library Fountain",
      });
      router.push(`/orders/${newOrd.id}`);
    } else {
      addToCart(book);
      router.push("/cart");
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (chatMessage.trim()) {
      let convId = null;
      if (sendMessageToSeller) {
        convId = sendMessageToSeller({
          seller: book.seller,
          book: {
            id: book.id,
            title: book.title,
            price: book.price,
            condition: book.condition,
            coverImage: book.coverImage,
          },
          message: chatMessage.trim(),
          buyer: currentUser,
        });
        setCreatedConvId(convId);
      }
      setMessageSent(true);
    }
  };

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast("Book listing link copied to clipboard!", "success");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      {/* A. Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs text-stone-500 flex-wrap">
        <Link href="/" className="hover:text-stone-900 transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link href="/books" className="hover:text-stone-900 transition-colors">
          Books
        </Link>
        <span>/</span>
        <span className="text-amber-800 font-semibold">{book.category}</span>
        <span>/</span>
        <span className="text-stone-900 font-semibold truncate max-w-[200px] sm:max-w-xs">
          {book.title}
        </span>
      </nav>

      {/* Main Container: Two-column balanced layout on desktop, clean single-column on mobile */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-stone-200/90 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        
        {/* =========================================================================
            B. LEFT COLUMN: BOOK IMAGE & CONDITION SPECIFICATIONS
           ========================================================================= */}
        <div className="lg:col-span-5 flex flex-col items-center w-full">
          {/* Main Book Cover with spine effect and responsive aspect ratio */}
          <div className="relative w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden shadow-xl border-4 border-stone-100 bg-stone-100 group">
            {/* Spine Effect */}
            <div className="absolute top-0 bottom-0 left-0 w-4 bg-gradient-to-r from-stone-900/40 via-stone-900/10 to-transparent z-10 pointer-events-none" />

            <img
              src={book.coverImage}
              alt={book.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />

            {/* Badges on cover */}
            <div className="absolute top-4 left-4 z-20 flex flex-col gap-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-md shadow-xs ${conditionInfo.bg}`}
              >
                <span className={`w-2 h-2 rounded-full ${conditionInfo.dot}`} />
                {book.condition}
              </span>

              {book.availableForExchange && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#0F382C] text-amber-300 shadow-xs">
                  <Repeat className="w-3.5 h-3.5" /> Open for Barter Swap
                </span>
              )}
            </div>

            {/* Wishlist Button on Cover */}
            <button
              type="button"
              onClick={() => toggleWishlist(book)}
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              className={`absolute top-4 right-4 z-20 p-2.5 rounded-full backdrop-blur-md shadow-md transition-all ${
                wishlisted
                  ? "bg-rose-50 text-rose-600 scale-110"
                  : "bg-white/90 text-stone-400 hover:text-rose-500 hover:bg-white"
              }`}
            >
              <Heart
                className={`w-5 h-5 ${
                  wishlisted ? "fill-rose-500 stroke-rose-500" : ""
                }`}
              />
            </button>
          </div>

          {/* Condition Inspection Box */}
          <div className="w-full max-w-sm mt-6 p-4 rounded-2xl bg-stone-50 border border-stone-200/80 text-xs space-y-2">
            <div className="flex items-center gap-2 font-bold text-stone-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Campus Handover Guarantee</span>
            </div>
            <p className="text-stone-600 leading-relaxed">
              {conditionInfo.description}
            </p>
            <p className="text-[11px] text-stone-500 pt-2 border-t border-stone-200/70">
              Inspect physical pages at your campus meetup spot before completing payment.
            </p>
          </div>
        </div>

        {/* =========================================================================
            B & C & D. RIGHT COLUMN: DETAILS, SELLER INFO & ACTIONS
           ========================================================================= */}
        <div className="lg:col-span-7 flex flex-col space-y-6 w-full">
          
          {/* Header Strip: Category & Share/Rating */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-stone-100">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-3 py-1 rounded-lg">
              {book.category}
            </span>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 hover:text-stone-900 transition-colors p-1 rounded-md"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
              <div className="flex items-center gap-1 text-xs font-bold text-stone-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                <span>{book.rating}</span>
                <span className="text-stone-400 font-normal">
                  ({book.reviewCount} reviews)
                </span>
              </div>
            </div>
          </div>

          {/* Title & Author */}
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-stone-900 tracking-tight leading-tight">
              {book.title}
            </h1>
            <p className="text-sm sm:text-base text-stone-600">
              by <strong className="text-stone-900 font-semibold">{book.author}</strong>{" "}
              {book.edition && (
                <>
                  <span className="text-stone-300 mx-1.5">•</span>
                  <span className="text-stone-500">{book.edition}</span>
                </>
              )}
            </p>
          </div>

          {/* ISBN & Edition Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-50 border border-stone-200/80 text-xs text-stone-700 font-mono">
              <Barcode className="w-4 h-4 text-stone-500 shrink-0" />
              <span>
                ISBN: <strong>{book.isbn}</strong>
              </span>
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200/80 text-xs text-emerald-800 font-semibold">
              Verified Syllabus Edition
            </div>
          </div>

          {/* Price Section */}
          <div className="p-5 rounded-2xl bg-[#FAF8F4] border border-stone-200/90 space-y-1">
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl sm:text-4xl font-black text-[#0F382C]">
                ₹{book.price}
              </span>
              <span className="text-base text-stone-400 line-through">
                ₹{book.originalPrice}
              </span>
              <span className="text-xs font-extrabold text-amber-900 bg-amber-200/90 px-2.5 py-0.5 rounded-full">
                {book.discount}
              </span>
            </div>
            <p className="text-xs text-stone-500">
              Direct student price. You save ₹{book.originalPrice - book.price} vs. brand new bookshop retail.
            </p>
          </div>

          {/* Description and Seller Notes */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Book Description & Notes
            </h3>
            <p className="text-sm text-stone-700 leading-relaxed">
              {book.description}
            </p>
          </div>

          {/* Exchange Wishlist Banner if available */}
          {book.availableForExchange && (
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-amber-900">
                <Repeat className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Student is Open for Free Book-for-Book Exchange</span>
              </div>
              <p className="text-stone-700">
                Wanted in return:{" "}
                <strong className="text-stone-900">{book.exchangeWishlist}</strong>
              </p>
            </div>
          )}

          {/* C. SELLER INFORMATION SECTION */}
          <div className="p-5 rounded-2xl bg-stone-50/70 border border-stone-200 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Seller Profile & Campus Location
            </h3>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#0F382C] text-amber-300 font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                  {book?.seller?.name ? book.seller.name.charAt(0) : "S"}
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-stone-900 text-sm truncate">
                    {book?.seller?.name || "Campus Seller"}
                  </h4>
                  <p className="text-xs text-stone-500 truncate">
                    {book?.seller?.department || book?.seller?.university || "Campus Department"}
                    {book?.seller?.college ? ` • ${book.seller.college}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  ★ {book?.seller?.rating || "4.8"} Rating
                </span>
                <span className="text-[11px] text-stone-400">
                  {book?.seller?.dealsCompleted || "12"} completed transactions
                </span>
              </div>
            </div>

            {/* Meetup Spot */}
            <div className="pt-2.5 border-t border-stone-200/70 flex items-center gap-2 text-xs text-stone-700">
              <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Meetup Location: <strong className="text-stone-900">{book?.seller?.meetupLocation || "Central Library Entrance"}</strong>
              </span>
            </div>
          </div>

          {/* D. ACTION SECTION */}
          <div className="pt-4 border-t border-stone-100 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Buy Now Button */}
              <button
                type="button"
                onClick={handleBuyNow}
                className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-stone-950 font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>Buy Now (₹{book.price})</span>
              </button>

              {/* Add to Cart Button */}
              <button
                type="button"
                onClick={() => {
                  addToCart(book);
                  setIsCartOpen(true);
                }}
                className="flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] active:scale-[0.98] text-amber-300 font-bold text-sm shadow-md transition-all cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4 text-amber-400" />
                <span>Add to Cart</span>
              </button>
            </div>

            {/* Contact Seller Button */}
            <button
              type="button"
              onClick={() => setIsContactModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-[#0F382C] text-[#0F382C] hover:bg-[#0F382C] hover:text-amber-300 font-bold text-xs sm:text-sm transition-colors shadow-xs cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Contact Seller / Propose Exchange</span>
            </button>
          </div>

        </div>
      </div>

      {/* Related Books Section */}
      {relatedBooks.length > 0 && (
        <div className="space-y-4 pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#0F382C]">
                Other Books in {book.category}
              </h2>
              <p className="text-xs text-stone-500">
                Explore related reference books and notes from other students
              </p>
            </div>
            <Link
              href="/books"
              className="text-xs font-bold text-amber-800 hover:underline"
            >
              View Full Catalog →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {relatedBooks.map((relBook) => (
              <BookCard key={relBook.id} book={relBook} />
            ))}
          </div>
        </div>
      )}

      {/* Contact Seller Interactive Modal */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 bg-gradient-to-r from-[#0F382C] to-[#154b3b] text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-400 text-stone-950 font-bold flex items-center justify-center text-xs">
                  {book.seller.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-sm">
                    Message {book.seller.name}
                  </h3>
                  <p className="text-[11px] text-stone-200">
                    Regarding: {book.title.slice(0, 32)}...
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsContactModalOpen(false)}
                className="p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            {messageSent ? (
              <div className="p-8 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-stone-900 text-lg">
                  Message Delivered to {book.seller.name}!
                </h4>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  Your inquiry has been placed into the campus messaging thread. You can view replies and coordinate the handover in Messages.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
                  <Link
                    href={`/messages${createdConvId ? `?convId=${createdConvId}` : ""}`}
                    className="px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow-md hover:bg-[#144838] transition-all"
                  >
                    Open Messages Section
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setIsContactModalOpen(false);
                      setMessageSent(false);
                      setChatMessage("");
                    }}
                    className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 text-xs font-semibold hover:bg-stone-50 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSendMessage} className="p-6 space-y-4">
                <div className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-600 space-y-1">
                  <p>
                    📍 Suggested Handover Location:{" "}
                    <strong className="text-stone-900">
                      {book.seller.meetupLocation}
                    </strong>
                  </p>
                  <p>
                    💰 Price:{" "}
                    <strong className="text-[#0F382C]">₹{book.price}</strong>
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Your Message / Exchange Proposal
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    className="w-full p-3 rounded-xl border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-[#0F382C]"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsContactModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 font-semibold text-xs hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] text-amber-300 font-bold text-xs shadow flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Message to Seller</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
