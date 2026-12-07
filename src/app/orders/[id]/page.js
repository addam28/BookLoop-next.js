"use client";

import React, { useState, useEffect, useCallback, use } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Package,
  CheckCircle2,
  Clock,
  MapPin,
  XCircle,
  AlertCircle,
  Loader2,
  Star,
  User,
} from "lucide-react";
import { ordersAPI } from "@/lib/api";
import { useBookContext, normalizeOrderRecord } from "@/context/BookContext";
import { BOOK_FALLBACK_IMAGE } from "@/lib/bookImages";
import OrderChatSection from "@/components/OrderChatSection";
import PickupDetailsModal from "@/components/PickupDetailsModal";

const TRACKING_STEPS = [
  { key: "pending", label: "Order Placed", desc: "Order created and sent to student seller." },
  { key: "confirmed", label: "Seller Confirmed", desc: "Seller acknowledged the order." },
  {
    key: "ready_for_pickup",
    label: "Ready for Pickup",
    desc: "Book is ready at the campus handover point.",
  },
  { key: "completed", label: "Completed", desc: "Handover complete and book delivered." },
];

export default function OrderTrackingDetailPage({ params }) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;

  const { currentUser, updateOrderStatus, updateOrderPickupDetails, cancelOrder } = useBookContext();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("Found another copy locally");
  const [pickupModal, setPickupModal] = useState({ open: false, mode: "ready" });

  const loadOrder = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await ordersAPI.getById(orderId);
      const raw = res?.order || res?.data;
      setOrder(raw ? normalizeOrderRecord(raw) : null);
    } catch (err) {
      setError(err.message || "Could not load order details.");
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  const activeUserId = currentUser?._id || currentUser?.id || "";

  useEffect(() => {
    setOrder(null);
    loadOrder();
  }, [loadOrder, activeUserId]);

  const handleTransition = async (nextStatus, note = "") => {
    setBusy(true);
    try {
      const res = await updateOrderStatus(orderId, nextStatus, note);
      if (res?.success) {
        await loadOrder();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmCancel = async () => {
    setBusy(true);
    try {
      const res = await cancelOrder(orderId, cancelReason);
      if (res?.success) {
        setIsCancelModalOpen(false);
        await loadOrder();
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePickupSubmit = async (pickupDetails) => {
    setBusy(true);
    try {
      const res =
        pickupModal.mode === "edit"
          ? await updateOrderPickupDetails(orderId, pickupDetails)
          : await updateOrderStatus(orderId, "ready_for_pickup", { pickupDetails });
      if (res?.success) {
        setPickupModal({ open: false, mode: "ready" });
        await loadOrder();
      }
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-[#0F382C] animate-spin" />
        <p className="text-xs font-semibold text-stone-500">Loading order timeline...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-[65vh] bg-[#FAF8F4] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center border border-stone-200 shadow-md space-y-4">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto" />
          <h2 className="text-xl font-bold text-stone-900">Order Unavailable</h2>
          <p className="text-xs text-stone-500 leading-relaxed">
            {error || "This order could not be found or you do not have permission to view it."}
          </p>
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to My Orders</span>
          </Link>
        </div>
      </div>
    );
  }

  const currentUserId = currentUser?._id || currentUser?.id;
  const isSeller =
    currentUserId && String(order.seller?._id || order.seller) === String(currentUserId);
  const isBuyer =
    currentUserId && String(order.buyer?._id || order.buyer) === String(currentUserId);

  const status = order.status;
  const isStopped = status === "cancelled" || status === "rejected";
  const currentStageIndex = TRACKING_STEPS.findIndex((s) => s.key === status);

  const timelineByStatus = new Map();
  for (const entry of order.timeline || []) {
    timelineByStatus.set(entry.status, entry);
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#0F382C] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to My Orders</span>
          </Link>

          {order.status === "completed" && order.bookId && isBuyer && (
            <Link
              href={`/books/${order.bookId}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs shadow-xs"
            >
              <Star className="w-3.5 h-3.5" />
              <span>Write Verified Review</span>
            </Link>
          )}
        </div>

        {/* Main Order Summary Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-md space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-100">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                <span className="font-mono text-xs font-extrabold text-stone-600 bg-stone-100 px-2.5 py-0.5 rounded-lg">
                  ORD-{String(order.id).slice(-6).toUpperCase()}
                </span>
                <span
                  className={`text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full ${
                    isStopped
                      ? "bg-rose-100 text-rose-800 border border-rose-200"
                      : status === "completed"
                      ? "bg-emerald-100 text-emerald-900 border border-emerald-200"
                      : "bg-amber-100 text-amber-950 border border-amber-300"
                  }`}
                >
                  {order.statusLabel}
                </span>
                <span className="text-xs font-semibold text-stone-500">
                  Placed {order.orderDate}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-[#0F382C]">
                Order Tracking Timeline
              </h1>
            </div>

            {/* Authorized Role-Specific Status Controls */}
            <div className="flex flex-wrap items-center gap-2">
              {isSeller && status === "pending" && (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleTransition("confirmed")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    Confirm Order
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleTransition("rejected", "Rejected by seller")}
                    className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    Reject Order
                  </button>
                </>
              )}

              {isSeller && status === "confirmed" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setPickupModal({ open: true, mode: "ready" })}
                  className="px-4 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Mark Ready for Pickup
                </button>
              )}

              {isSeller && status === "ready_for_pickup" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleTransition("completed")}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  Mark Completed
                </button>
              )}

              {order.isCancelEligible &&
                !isStopped &&
                status !== "completed" &&
                (isBuyer || (isSeller && status !== "pending")) && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setIsCancelModalOpen(true)}
                    className="px-4 py-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold cursor-pointer disabled:opacity-50"
                  >
                    Cancel Order
                  </button>
                )}
            </div>
          </div>

          {/* Visual Progress Timeline */}
          {isStopped ? (
            <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-2">
              <div className="flex items-center gap-2 text-rose-900 font-extrabold text-sm">
                <XCircle className="w-5 h-5 text-rose-600" />
                <span>Order {order.statusLabel}</span>
              </div>
              {order.cancellationReason && (
                <p className="text-xs text-rose-800">Reason: {order.cancellationReason}</p>
              )}
              {timelineByStatus.get(status)?.timestamp && (
                <p className="text-[11px] text-rose-700 font-mono">
                  Updated on{" "}
                  {new Date(timelineByStatus.get(status).timestamp).toLocaleString("en-IN")}
                </p>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {TRACKING_STEPS.map((step, idx) => {
                const entry = timelineByStatus.get(step.key);
                const isDone = Boolean(entry) || (currentStageIndex >= idx && currentStageIndex !== -1);
                const isCurrent = status === step.key;

                return (
                  <div
                    key={step.key}
                    className={`p-4 rounded-2xl border transition-all ${
                      isDone
                        ? "bg-emerald-50/70 border-emerald-200"
                        : "bg-stone-50 border-stone-200 opacity-70"
                    } ${isCurrent ? "ring-2 ring-amber-400/70" : ""}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-stone-500">
                        Step {idx + 1}
                      </span>
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <Clock className="w-5 h-5 text-stone-400" />
                      )}
                    </div>
                    <h3 className="font-bold text-sm text-stone-900">{step.label}</h3>
                    <p className="text-[11px] text-stone-600 mt-1 leading-snug">{step.desc}</p>
                    {entry?.timestamp && (
                      <p className="text-[10px] font-mono text-emerald-800 mt-2 pt-2 border-t border-emerald-200/60">
                        {new Date(entry.timestamp).toLocaleString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Chronological History Log */}
          {Array.isArray(order.timeline) && order.timeline.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-stone-700">
                Order History Log
              </h2>
              <div className="space-y-2">
                {order.timeline.map((item, idx) => (
                  <div
                    key={`${item.status}-${idx}`}
                    className="p-3 rounded-xl bg-stone-50 border border-stone-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-stone-900">{item.label}</span>
                      {item.note && <span className="text-stone-600"> — {item.note}</span>}
                    </div>
                    <span className="text-[11px] font-mono text-stone-500 shrink-0">
                      {item.timestamp ? new Date(item.timestamp).toLocaleString("en-IN") : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Book, Buyer & Seller Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-stone-100">
            <div className="md:col-span-2 flex items-start gap-4">
              <img
                src={order.coverImage}
                alt={order.bookName}
                className="w-20 h-28 rounded-xl object-cover border border-stone-200 shrink-0"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = BOOK_FALLBACK_IMAGE;
                }}
              />
              <div className="space-y-1.5">
                <h3 className="font-bold text-stone-900 text-base">{order.bookName}</h3>
                <p className="text-xs text-stone-500">by {order.author}</p>
                <p className="text-xl font-black text-[#0F382C]">₹{order.totalPrice}</p>
                {order.bookId && (
                  <Link
                    href={`/books/${order.bookId}`}
                    className="inline-block text-xs font-bold text-amber-700 hover:underline"
                  >
                    View Book Listing →
                  </Link>
                )}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-stone-200/80 space-y-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-stone-700">
                <User className="w-3.5 h-3.5 text-[#0F382C]" />
                <span>Participants</span>
              </div>
              <p className="text-stone-600">
                Buyer: <strong className="text-stone-900">{order.buyerName}</strong>
              </p>
              <p className="text-stone-600">
                Seller: <strong className="text-stone-900">{order.sellerName}</strong>
              </p>
              <div className="pt-2 border-t border-stone-200/70 flex items-start gap-1.5 text-stone-700">
                <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Meetup: <strong>{order.meetupLocation}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Dedicated Two-Way Order Chat & Pickup Coordination */}
        <OrderChatSection
          order={order}
          currentUserId={currentUserId}
          isBuyer={Boolean(isBuyer)}
          isSeller={Boolean(isSeller)}
          onOpenEditPickup={() => setPickupModal({ open: true, mode: "edit" })}
        />
      </div>

      {/* Seller Pickup Details Modal */}
      <PickupDetailsModal
        isOpen={pickupModal.open}
        mode={pickupModal.mode}
        initialDetails={order.pickupDetails}
        fallbackLocation={order.meetupLocation}
        bookTitle={order.bookName}
        submitting={busy}
        onClose={() => setPickupModal({ open: false, mode: "ready" })}
        onSubmit={handlePickupSubmit}
      />

      {/* Cancel Confirmation Modal */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
          <div
            className="w-full max-w-md bg-white rounded-3xl p-6 border border-stone-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-stone-900">Confirm Cancellation</h3>
            <p className="text-xs text-stone-500">
              Cancelling restores the book listing to active status.
            </p>
            <input
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs bg-stone-50"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-bold text-stone-600 cursor-pointer"
              >
                Keep Order
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {busy ? "Cancelling..." : "Cancel Order"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
