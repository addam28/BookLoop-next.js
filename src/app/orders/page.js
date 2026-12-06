"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Package,
  MapPin,
  FileText,
  Printer,
  XCircle,
  Search,
  ShoppingBag,
  ArrowRight,
  Star,
  Repeat,
  LogIn,
  MessageSquare,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import { BOOK_FALLBACK_IMAGE } from "@/lib/bookImages";

const STATUS_BADGES = {
  pending: "bg-amber-100 text-amber-900 border-amber-200",
  confirmed: "bg-sky-100 text-sky-900 border-sky-200",
  ready_for_pickup: "bg-indigo-100 text-indigo-900 border-indigo-200",
  completed: "bg-emerald-100 text-emerald-900 border-emerald-200",
  cancelled: "bg-rose-100 text-rose-800 border-rose-200",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
};

export default function OrdersPage() {
  const { orders, exchangeRequests, cancelOrder, currentUser, authLoading } = useBookContext();

  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'in-progress' | 'completed' | 'cancelled' | 'swaps'
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState("Found another copy locally");
  const [cancelling, setCancelling] = useState(false);

  const filteredOrders = useMemo(() => {
    const list = Array.isArray(orders) ? orders : [];
    return list.filter((ord) => {
      if (activeTab === "in-progress") {
        if (!["pending", "confirmed", "ready_for_pickup"].includes(ord.status)) return false;
      } else if (activeTab === "completed") {
        if (ord.status !== "completed") return false;
      } else if (activeTab === "cancelled") {
        if (!["cancelled", "rejected"].includes(ord.status)) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          String(ord.id).toLowerCase().includes(q) ||
          ord.bookName?.toLowerCase().includes(q) ||
          ord.sellerName?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, activeTab, searchQuery]);

  const handleConfirmCancel = async () => {
    if (!cancelModalOrder) return;
    setCancelling(true);
    try {
      await cancelOrder(cancelModalOrder.id, cancelReason);
      setCancelModalOrder(null);
    } finally {
      setCancelling(false);
    }
  };

  if (!authLoading && !currentUser?.isLoggedIn) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center border border-stone-200 shadow-md space-y-4">
          <Package className="w-12 h-12 text-amber-600 mx-auto" />
          <h1 className="text-2xl font-extrabold text-stone-900">Sign In to Track Orders</h1>
          <p className="text-xs sm:text-sm text-stone-500">
            View live order status timelines, handover coordinates, and campus swaps.
          </p>
          <Link
            href="/login?redirect=/orders"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-stone-200/90 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md">
                Purchase &amp; Handover Hub
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C] mt-2">
                My Orders &amp; Campus Swaps
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 mt-1">
                Track textbook order progress in real time, download receipts, and review completed books.
              </p>
            </div>

            <Link
              href="/books"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] hover:bg-[#144838] text-amber-300 font-bold text-xs shadow-md transition-colors self-start sm:self-auto"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400" />
              <span>Explore More Books</span>
            </Link>
          </div>

          {/* Filter Tabs & Search */}
          <div className="mt-6 pt-6 border-t border-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: "all", label: "All Orders", count: orders?.length || 0 },
                {
                  id: "in-progress",
                  label: "In Progress",
                  count:
                    orders?.filter((o) =>
                      ["pending", "confirmed", "ready_for_pickup"].includes(o.status)
                    ).length || 0,
                },
                {
                  id: "completed",
                  label: "Completed",
                  count: orders?.filter((o) => o.status === "completed").length || 0,
                },
                {
                  id: "cancelled",
                  label: "Cancelled / Rejected",
                  count:
                    orders?.filter((o) => ["cancelled", "rejected"].includes(o.status)).length ||
                    0,
                },
                {
                  id: "swaps",
                  label: "Peer Exchanges",
                  count: exchangeRequests?.length || 0,
                },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-[#0F382C] text-amber-300 shadow-sm"
                      : "bg-stone-100 hover:bg-stone-200 text-stone-700"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                      activeTab === tab.id
                        ? "bg-amber-400/20 text-amber-200"
                        : "bg-stone-200 text-stone-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-64 shrink-0">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search order ID, book or seller..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-stone-200 text-xs bg-stone-50 focus:outline-none focus:border-[#0F382C]"
              />
            </div>
          </div>
        </div>

        {activeTab !== "swaps" ? (
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm space-y-3">
                <Package className="w-12 h-12 text-stone-300 mx-auto" />
                <h3 className="font-bold text-stone-800 text-base">
                  No orders found in this view
                </h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  Browse semester course books on BookLoop to place a campus handover order.
                </p>
                <Link
                  href="/books"
                  className="inline-block px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow mt-2"
                >
                  Browse Campus Catalog
                </Link>
              </div>
            ) : (
              filteredOrders.map((ord) => {
                const isTerminalStop = ord.status === "cancelled" || ord.status === "rejected";
                const isCompleted = ord.status === "completed";
                return (
                  <div
                    key={ord.id}
                    className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/90 shadow-sm hover:shadow-md transition-all flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
                  >
                    <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                      <div className="w-20 h-28 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0 relative">
                        <img
                          src={ord.coverImage}
                          alt={ord.bookName}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = BOOK_FALLBACK_IMAGE;
                          }}
                        />
                        {isTerminalStop && (
                          <div className="absolute inset-0 bg-stone-950/70 flex items-center justify-center text-[9px] font-black text-rose-300 uppercase">
                            {ord.status}
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-stone-500 bg-stone-100 px-2 py-0.5 rounded">
                            ORD-{String(ord.id).slice(-6).toUpperCase()}
                          </span>
                          <span
                            className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                              STATUS_BADGES[ord.status] || STATUS_BADGES.pending
                            }`}
                          >
                            {ord.statusLabel}
                          </span>
                          <span className="text-[11px] text-stone-400">{ord.orderDate}</span>
                        </div>

                        <h3 className="font-bold text-stone-900 text-sm sm:text-base truncate">
                          {ord.bookName}
                        </h3>
                        <p className="text-xs text-stone-500">
                          Seller: <strong className="text-stone-700">{ord.sellerName}</strong> • ₹
                          {ord.price}
                        </p>
                        <p className="text-[11px] text-stone-500 flex items-center gap-1 flex-wrap">
                          <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span>{ord.meetupLocation}</span>
                          {(ord.pickupDetails?.pickupDate || ord.pickupDetails?.pickupTime) && (
                            <span className="text-emerald-800 font-semibold">
                              •{" "}
                              {[ord.pickupDetails?.pickupDate, ord.pickupDetails?.pickupTime]
                                .filter(Boolean)
                                .join(" at ")}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link
                        href={`/orders/${ord.id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] text-amber-300 text-xs font-bold shadow-xs"
                      >
                        <span>Track Order</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>

                      <Link
                        href={`/orders/${ord.id}#order-chat`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-950 text-xs font-bold"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-amber-700" />
                        <span>Message Seller</span>
                        {ord.unreadMessageCount > 0 && (
                          <span className="ml-0.5 min-w-5 h-5 px-1.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold inline-flex items-center justify-center">
                            {ord.unreadMessageCount}
                          </span>
                        )}
                      </Link>

                      {isCompleted && ord.bookId && (
                        <Link
                          href={`/books/${ord.bookId}`}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-bold"
                        >
                          <Star className="w-3.5 h-3.5" />
                          <span>Write Review</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedInvoiceOrder(ord)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-bold cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-amber-600" />
                        <span>Receipt</span>
                      </button>

                      {ord.isCancelEligible && !isTerminalStop && !isCompleted && (
                        <button
                          type="button"
                          onClick={() => setCancelModalOrder(ord)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {!exchangeRequests || exchangeRequests.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 space-y-3">
                <Repeat className="w-12 h-12 text-stone-300 mx-auto" />
                <h3 className="font-bold text-stone-800 text-base">No peer exchanges yet</h3>
                <Link
                  href="/exchange"
                  className="inline-block px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs"
                >
                  Browse Exchange Portal
                </Link>
              </div>
            ) : (
              exchangeRequests.map((ex) => (
                <div
                  key={ex._id}
                  className="bg-white rounded-3xl p-5 border border-stone-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-600">
                        EXC-{String(ex._id).slice(-6).toUpperCase()}
                      </span>
                      <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                        {ex.status}
                      </span>
                    </div>
                    <p className="font-bold text-sm text-stone-900">
                      {ex.requestedBook?.title || "Requested Book"}
                      {ex.offeredBook ? ` ⇄ ${ex.offeredBook.title}` : ""}
                    </p>
                    <p className="text-xs text-stone-500">
                      Requester: {ex.requester?.name} • Owner: {ex.receiver?.name}
                    </p>
                  </div>
                  <Link
                    href={`/exchange/${ex._id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold self-start sm:self-auto"
                  >
                    <span>View Exchange Status</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Printable Invoice Modal */}
      {selectedInvoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-stone-900 text-white flex items-center justify-between print:hidden">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold">Printable Order Receipt</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => typeof window !== "undefined" && window.print()}
                  className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedInvoiceOrder(null)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-white cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-8 overflow-y-auto space-y-6 text-stone-900">
              <div className="flex items-start justify-between border-b pb-6 border-stone-200">
                <div>
                  <h2 className="text-2xl font-black text-[#0F382C]">BookLoop</h2>
                  <p className="text-xs text-stone-500">Campus Book Exchange &amp; Selling Portal</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black uppercase text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                    Receipt
                  </span>
                  <p className="font-mono text-xs font-bold text-stone-800 mt-1">
                    ORD-{String(selectedInvoiceOrder.id).slice(-6).toUpperCase()}
                  </p>
                  <p className="text-[11px] text-stone-500">{selectedInvoiceOrder.orderDate}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 text-xs">
                <div>
                  <span className="font-bold uppercase text-[10px] text-stone-400 block mb-1">
                    Seller
                  </span>
                  <p className="font-bold">{selectedInvoiceOrder.sellerName}</p>
                  <p className="text-stone-600">{selectedInvoiceOrder.sellerCollege}</p>
                </div>
                <div>
                  <span className="font-bold uppercase text-[10px] text-stone-400 block mb-1">
                    Buyer & Meetup
                  </span>
                  <p className="font-bold">{selectedInvoiceOrder.buyerName}</p>
                  <p className="text-stone-600">{selectedInvoiceOrder.meetupLocation}</p>
                </div>
              </div>

              <div className="border border-stone-200 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-stone-100 font-bold border-b border-stone-200">
                    <tr>
                      <th className="p-3">Book</th>
                      <th className="p-3 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-3 font-bold">{selectedInvoiceOrder.bookName}</td>
                      <td className="p-3 text-right font-bold">₹{selectedInvoiceOrder.totalPrice}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs">
          <div
            className="w-full max-w-md bg-white rounded-3xl p-6 border border-stone-200 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-extrabold text-stone-900">Cancel Order?</h3>
            <p className="text-xs text-stone-500">
              This cancels your order for <strong>{cancelModalOrder.bookName}</strong> and restores the listing to active status.
            </p>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Cancellation Reason
              </label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-200 text-xs bg-stone-50"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelModalOrder(null)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-bold text-stone-600 cursor-pointer"
              >
                Keep Order
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {cancelling ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
