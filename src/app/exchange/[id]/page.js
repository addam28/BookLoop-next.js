"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Repeat,
  CheckCircle2,
  XCircle,
  Clock,
  User,
  BookOpen,
  AlertCircle,
  Loader2,
  MessageSquare,
} from "lucide-react";
import { exchangesAPI } from "@/lib/api";
import { useBookContext } from "@/context/BookContext";
import { BOOK_FALLBACK_IMAGE, resolveBookGallery } from "@/lib/bookImages";

const PROGRESS_STEPS = [
  { key: "pending", label: "Request Sent", desc: "Waiting for the book owner to review." },
  { key: "accepted", label: "Owner Accepted", desc: "Meet on campus to inspect and swap copies." },
  { key: "completed", label: "Exchange Completed", desc: "Both books have been swapped." },
];

export default function ExchangeDetailPage() {
  const params = useParams();
  const exchangeId = params?.id;

  const { currentUser, updateExchangeRequestStatus } = useBookContext();

  const [exchange, setExchange] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadExchange = useCallback(async () => {
    if (!exchangeId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await exchangesAPI.getById(exchangeId);
      setExchange(res?.exchange || res?.data || null);
    } catch (err) {
      setError(err.message || "Unable to load exchange details.");
      setExchange(null);
    } finally {
      setLoading(false);
    }
  }, [exchangeId]);

  useEffect(() => {
    loadExchange();
  }, [loadExchange]);

  const handleAction = async (nextStatus) => {
    setBusy(true);
    try {
      const res = await updateExchangeRequestStatus(exchangeId, nextStatus);
      if (res?.success) {
        await loadExchange();
      }
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-[#0F382C] animate-spin" />
        <p className="text-xs font-semibold text-stone-500">Loading exchange status...</p>
      </div>
    );
  }

  if (error || !exchange) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
        <h1 className="text-2xl font-bold text-stone-900">Exchange Unavailable</h1>
        <p className="text-sm text-stone-500">{error || "Exchange request not found."}</p>
        <Link
          href="/exchange"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Exchange Portal</span>
        </Link>
      </div>
    );
  }

  const currentUserId = currentUser?._id || currentUser?.id;
  const isReceiver =
    currentUserId && String(exchange.receiver?._id || exchange.receiver) === String(currentUserId);
  const isRequester =
    currentUserId && String(exchange.requester?._id || exchange.requester) === String(currentUserId);

  const status = (exchange.status || "pending").toLowerCase();
  const isTerminalNegative = status === "rejected" || status === "cancelled";
  const currentStepIndex = PROGRESS_STEPS.findIndex((s) => s.key === status);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        href="/exchange"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F382C] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Book Exchange Portal</span>
      </Link>

      {/* Header & Status Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-stone-100 text-stone-600">
                EXC-{String(exchange._id).slice(-6).toUpperCase()}
              </span>
              <span
                className={`text-xs font-black uppercase px-3 py-0.5 rounded-full ${
                  status === "completed"
                    ? "bg-emerald-100 text-emerald-900"
                    : status === "accepted"
                    ? "bg-sky-100 text-sky-900"
                    : status === "pending"
                    ? "bg-amber-100 text-amber-900"
                    : "bg-rose-100 text-rose-800"
                }`}
              >
                {status}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-[#0F382C]">
              Book Exchange Status &amp; Details
            </h1>
            <p className="text-xs text-stone-500">
              Created on {new Date(exchange.createdAt).toLocaleString("en-IN")}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {isReceiver && status === "pending" && (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleAction("accepted")}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Accept Request</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleAction("rejected")}
                  className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reject</span>
                </button>
              </>
            )}

            {isRequester && status === "pending" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAction("cancelled")}
                className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-100 text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                Cancel Exchange Request
              </button>
            )}

            {status === "accepted" && (isReceiver || isRequester) && (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleAction("completed")}
                  className="px-4 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Mark Swap Completed
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleAction("cancelled")}
                  className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Cancel Swap
                </button>
              </>
            )}
          </div>
        </div>

        {/* Status Progression */}
        {isTerminalNegative ? (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs text-rose-800">
            <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
            <div>
              <strong className="uppercase">{status}</strong> — This exchange proposal was{" "}
              {status} on{" "}
              {new Date(
                exchange.cancelledAt || exchange.respondedAt || exchange.updatedAt
              ).toLocaleString("en-IN")}
              .
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PROGRESS_STEPS.map((step, idx) => {
              const reached = currentStepIndex >= idx;
              const timestamp =
                step.key === "pending"
                  ? exchange.createdAt
                  : step.key === "accepted"
                  ? exchange.respondedAt
                  : exchange.completedAt;
              return (
                <div
                  key={step.key}
                  className={`p-4 rounded-2xl border ${
                    reached
                      ? "bg-emerald-50/70 border-emerald-200"
                      : "bg-stone-50 border-stone-200 opacity-70"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {reached ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Clock className="w-4 h-4 text-stone-400" />
                    )}
                    <span className="text-xs font-extrabold text-stone-900">
                      {idx + 1}. {step.label}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-600">{step.desc}</p>
                  {reached && timestamp && (
                    <p className="text-[10px] text-stone-500 mt-1.5 font-mono">
                      {new Date(timestamp).toLocaleString("en-IN")}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Side-by-Side Books */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Requested Book */}
          <div className="p-5 rounded-2xl bg-[#FAF8F4] border border-stone-200 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
              Requested Book (Owner: {exchange.receiver?.name})
            </span>
            {exchange.requestedBook ? (
              <div className="flex items-start gap-4">
                <img
                  src={resolveBookGallery(exchange.requestedBook).primary}
                  alt={exchange.requestedBook.title}
                  className="w-16 h-22 rounded-lg object-cover border border-stone-200 shrink-0"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = BOOK_FALLBACK_IMAGE;
                  }}
                />
                <div className="min-w-0 space-y-1">
                  <Link
                    href={`/books/${exchange.requestedBook._id}`}
                    className="font-bold text-sm text-stone-900 hover:underline block"
                  >
                    {exchange.requestedBook.title}
                  </Link>
                  <p className="text-xs text-stone-500">by {exchange.requestedBook.author}</p>
                  <p className="text-xs font-bold text-[#0F382C]">
                    ₹{exchange.requestedBook.price} • {exchange.requestedBook.condition}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-stone-500">Listing unavailable</p>
            )}
          </div>

          {/* Offered Book */}
          <div className="p-5 rounded-2xl bg-[#FAF8F4] border border-stone-200 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
              Offered Book (From: {exchange.requester?.name})
            </span>
            {exchange.offeredBook ? (
              <div className="flex items-start gap-4">
                <img
                  src={resolveBookGallery(exchange.offeredBook).primary}
                  alt={exchange.offeredBook.title}
                  className="w-16 h-22 rounded-lg object-cover border border-stone-200 shrink-0"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = BOOK_FALLBACK_IMAGE;
                  }}
                />
                <div className="min-w-0 space-y-1">
                  <Link
                    href={`/books/${exchange.offeredBook._id}`}
                    className="font-bold text-sm text-stone-900 hover:underline block"
                  >
                    {exchange.offeredBook.title}
                  </Link>
                  <p className="text-xs text-stone-500">by {exchange.offeredBook.author}</p>
                  <p className="text-xs font-bold text-[#0F382C]">
                    ₹{exchange.offeredBook.price} • {exchange.offeredBook.condition}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-stone-500 py-3">
                <BookOpen className="w-4 h-4 text-stone-400" />
                <span>No specific book attached; proposed via message.</span>
              </div>
            )}
          </div>
        </div>

        {/* Message & Participants */}
        {exchange.message && (
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-1">
            <span className="text-[11px] font-bold text-stone-500 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-amber-600" />
              Exchange Proposal Message:
            </span>
            <p className="text-xs sm:text-sm text-stone-800">{exchange.message}</p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl border border-stone-200 flex items-center gap-3">
            <User className="w-5 h-5 text-[#0F382C] shrink-0" />
            <div>
              <span className="text-stone-400 block">Requester</span>
              <strong className="text-stone-900">{exchange.requester?.name}</strong>
              <span className="block text-stone-500">
                {exchange.requester?.university || "Campus Student"}
              </span>
            </div>
          </div>
          <div className="p-4 rounded-2xl border border-stone-200 flex items-center gap-3">
            <User className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <span className="text-stone-400 block">Book Owner (Receiver)</span>
              <strong className="text-stone-900">{exchange.receiver?.name}</strong>
              <span className="block text-stone-500">
                {exchange.receiver?.university || "Campus Student"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
