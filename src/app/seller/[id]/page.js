"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  GraduationCap,
  BookOpen,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Calendar,
} from "lucide-react";
import BookCard from "@/components/BookCard";
import { sellerAPI } from "@/lib/api";
import { normalizeBookRecord } from "@/context/BookContext";

export default function PublicSellerProfilePage() {
  const params = useParams();
  const sellerId = params?.id;

  const [seller, setSeller] = useState(null);
  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState({ activeListingsCount: 0, completedSalesCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!sellerId) return;
    let active = true;
    setLoading(true);
    setError(null);

    sellerAPI
      .getPublicProfile(sellerId)
      .then((res) => {
        if (!active) return;
        setSeller(res?.seller || null);
        setListings((res?.listings || []).map(normalizeBookRecord).filter(Boolean));
        setStats(res?.stats || { activeListingsCount: 0, completedSalesCount: 0 });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Could not load seller profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sellerId]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-[#0F382C] animate-spin" />
        <p className="text-xs font-semibold text-stone-500">Loading seller profile...</p>
      </div>
    );
  }

  if (error || !seller) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h1 className="text-2xl font-bold text-stone-900">Seller Profile Unavailable</h1>
        <p className="text-sm text-stone-500">{error || "Seller account not found."}</p>
        <Link
          href="/books"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Books</span>
        </Link>
      </div>
    );
  }

  const joinedDate = seller.createdAt
    ? new Date(seller.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })
    : "Campus Member";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <Link
        href="/books"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F382C] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Explore Books</span>
      </Link>

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={
              seller.avatar ||
              "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150"
            }
            alt={seller.name}
            className="w-20 h-20 rounded-2xl object-cover ring-2 ring-[#0F382C]/30 shrink-0"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-extrabold text-stone-900">{seller.name}</h1>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="w-3 h-3" /> Verified Student Seller
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
              {seller.university && (
                <span className="inline-flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> {seller.university}
                </span>
              )}
              {seller.department && (
                <span className="inline-flex items-center gap-1">
                  <GraduationCap className="w-3.5 h-3.5" /> {seller.department}
                  {seller.semester ? ` (${seller.semester})` : ""}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Joined {joinedDate}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 shrink-0">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-center">
            <span className="block text-xl font-black text-[#0F382C]">
              {stats.activeListingsCount}
            </span>
            <span className="text-[11px] font-semibold text-stone-500">Active Books</span>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-center">
            <span className="block text-xl font-black text-amber-800">
              {stats.completedSalesCount}
            </span>
            <span className="text-[11px] font-semibold text-amber-900">Completed Sales</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#0F382C] flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-amber-600" />
          <span>Active Listings by {seller.name}</span>
        </h2>

        {listings.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 border border-stone-200 text-center space-y-2">
            <BookOpen className="w-10 h-10 text-stone-300 mx-auto" />
            <p className="text-sm font-bold text-stone-800">No active listings right now</p>
            <p className="text-xs text-stone-500">Check back later or explore books from other campus sellers.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {listings.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
