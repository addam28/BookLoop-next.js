"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Package,
  Repeat,
  MapPin,
  Clock,
  CheckCircle2,
  Truck,
  ArrowRight,
  BookOpen,
  FileText,
  Printer,
  XCircle,
  AlertCircle,
  ExternalLink,
  Search,
  Filter,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

export default function OrdersPage() {
  const { orders, cancelOrder, showToast, currentUser } = useBookContext();

  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'in-progress' | 'delivered' | 'cancelled' | 'swaps'
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelReason, setCancelReason] = useState("Found another copy locally");

  // Filter orders based on status & search
  const filteredOrders = useMemo(() => {
    if (!orders || !Array.isArray(orders)) return [];
    return orders.filter((ord) => {
      // Tab filter
      if (activeTab === "in-progress") {
        if (ord.status === "Delivered" || ord.status === "Cancelled") return false;
      } else if (activeTab === "delivered") {
        if (ord.status !== "Delivered") return false;
      } else if (activeTab === "cancelled") {
        if (ord.status !== "Cancelled") return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          ord.id.toLowerCase().includes(q) ||
          ord.bookName?.toLowerCase().includes(q) ||
          ord.title?.toLowerCase().includes(q) ||
          ord.sellerName?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, activeTab, searchQuery]);

  // Handle Cancel
  const handleConfirmCancel = () => {
    if (!cancelModalOrder) return;
    cancelOrder(cancelModalOrder.id, cancelReason);
    setCancelModalOrder(null);
  };

  // Peer Book-for-Book Swaps sample
  const sampleSwaps = [
    {
      id: "SWP-3021",
      offeredBook: "Operating System Concepts (10th Ed)",
      receivedBook: "Database System Concepts (7th Ed)",
      partner: "Sneha Patel (IT 3rd Year)",
      date: "10 Nov 2026",
      status: "Swap Completed",
      meetupLocation: "Department Courtyard Lawn, NIT",
      coverImage:
        "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&q=80&w=600",
    },
  ];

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
                Track textbook delivery stages, download invoices, and manage campus handovers.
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

          {/* Search & Tabs Controls */}
          <div className="mt-6 pt-6 border-t border-stone-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {[
                { id: "all", label: "All Orders", count: orders?.length || 0 },
                {
                  id: "in-progress",
                  label: "In Progress",
                  count: orders?.filter(
                    (o) => o.status !== "Delivered" && o.status !== "Cancelled"
                  ).length || 0,
                },
                {
                  id: "delivered",
                  label: "Delivered",
                  count: orders?.filter((o) => o.status === "Delivered").length || 0,
                },
                {
                  id: "cancelled",
                  label: "Cancelled",
                  count: orders?.filter((o) => o.status === "Cancelled").length || 0,
                },
                { id: "swaps", label: "Peer Swaps", count: sampleSwaps.length },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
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

            {/* Search Input */}
            <div className="relative w-full md:w-64 shrink-0">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by order ID, title or seller..."
                className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-stone-200 text-xs bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* =========================================================================
            TAB CONTENT: BOOK PURCHASES & ORDERS (Requirement 1 & 2)
           ========================================================================= */}
        {activeTab !== "swaps" ? (
          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-sm space-y-3">
                <Package className="w-12 h-12 text-stone-300 mx-auto" />
                <h3 className="font-bold text-stone-800 text-base">
                  No orders found in this view
                </h3>
                <p className="text-xs text-stone-500 max-w-sm mx-auto">
                  Browse semester course books on BookLoop to place your first campus delivery order.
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
                const isCancelled = ord.status === "Cancelled";
                const isDelivered = ord.status === "Delivered";
                const isEligibleForCancel = ord.isCancelEligible && !isCancelled && !isDelivered;

                return (
                  <div
                    key={ord.id}
                    className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/90 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
                  >
                    {/* Left: Book Cover & Details (Requirement 2) */}
                    <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                      {/* Book Cover Image */}
                      <div className="w-20 h-28 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0 relative shadow-2xs">
                        <img
                          src={ord.coverImage}
                          alt={ord.bookName || ord.title}
                          className="w-full h-full object-cover"
                        />
                        {isCancelled && (
                          <div className="absolute inset-0 bg-stone-950/70 flex items-center justify-center text-[9px] font-black text-rose-300 uppercase">
                            Cancelled
                          </div>
                        )}
                      </div>

                      {/* Info Metadata */}
                      <div className="space-y-1 min-w-0">
                        {/* Order ID & Status Badge */}
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-mono text-xs font-bold text-stone-500 bg-stone-100 px-2.5 py-0.5 rounded-md">
                            {ord.id}
                          </span>

                          <span
                            className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                              isCancelled
                                ? "bg-rose-100 text-rose-800 border border-rose-200"
                                : isDelivered
                                ? "bg-emerald-100 text-emerald-900 border border-emerald-200"
                                : "bg-amber-100 text-amber-950 border border-amber-300 animate-pulse"
                            }`}
                          >
                            {ord.status}
                          </span>

                          <span className="text-[11px] text-stone-400">
                            {ord.orderDate}
                          </span>
                        </div>

                        {/* Book Name */}
                        <h3 className="font-bold text-stone-900 text-sm sm:text-base leading-snug line-clamp-1">
                          {ord.bookName || ord.title}
                        </h3>

                        {/* Author & Seller Name (Requirement 2) */}
                        <p className="text-xs text-stone-500">
                          by {ord.author} • Seller:{" "}
                          <strong className="text-stone-800">{ord.sellerName}</strong>
                        </p>

                        {/* Campus Meetup Point */}
                        <p className="text-[11px] text-stone-500 flex items-center gap-1 pt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          <span className="truncate">Meetup: {ord.meetupLocation}</span>
                        </p>
                      </div>
                    </div>

                    {/* Middle: Total Price (Requirement 2) */}
                    <div className="flex lg:flex-col items-center lg:items-end justify-between w-full lg:w-auto gap-1 border-t lg:border-t-0 pt-3 lg:pt-0 border-stone-100">
                      <span className="text-[11px] text-stone-400 block">Total Price:</span>
                      <span className="text-xl sm:text-2xl font-black text-[#0F382C]">
                        ₹{ord.totalPrice || ord.price}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        Free Handover
                      </span>
                    </div>

                    {/* Right: Actions - Track Order, Invoice, Cancel (Requirement 2, 6, 7) */}
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto pt-2 lg:pt-0 border-t lg:border-t-0 border-stone-100">
                      {/* Track Order Button -> /orders/[id] */}
                      <Link
                        href={`/orders/${ord.id}`}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F382C] hover:bg-[#144838] text-amber-300 font-bold text-xs shadow-md transition-all active:scale-[0.98]"
                      >
                        <Truck className="w-4 h-4 text-amber-400" />
                        <span>Track Order</span>
                      </Link>

                      {/* Download Invoice Button */}
                      <button
                        type="button"
                        onClick={() => setSelectedInvoiceOrder(ord)}
                        className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-stone-200 text-stone-700 hover:bg-stone-50 hover:text-stone-900 text-xs font-bold transition-colors"
                        title="View & Download Invoice"
                      >
                        <FileText className="w-4 h-4 text-amber-600" />
                        <span>Invoice</span>
                      </button>

                      {/* Cancel Order Button */}
                      {isEligibleForCancel && (
                        <button
                          type="button"
                          onClick={() => setCancelModalOrder(ord)}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold transition-colors"
                          title="Cancel this order"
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
          /* TAB 2: PEER BOOK SWAPS */
          <div className="space-y-4">
            {sampleSwaps.map((swp) => (
              <div
                key={swp.id}
                className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-5"
              >
                <div className="flex items-center gap-4">
                  <div className="w-16 h-20 rounded-xl overflow-hidden bg-stone-100 border border-stone-200 shrink-0">
                    <img
                      src={swp.coverImage}
                      alt={swp.offeredBook}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs font-bold text-stone-400">
                        {swp.id}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {swp.status}
                      </span>
                    </div>
                    <h3 className="font-bold text-stone-900 text-sm">
                      Exchanged: {swp.offeredBook}
                    </h3>
                    <p className="text-xs text-stone-500">
                      Received in swap: <strong>{swp.receivedBook}</strong>
                    </p>
                    <p className="text-xs text-stone-500 mt-1">
                      Swap Partner: {swp.partner} • Meetup: {swp.meetupLocation}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                    ₹0 Free Book Swap
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Campus Safety Banner */}
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-stone-900">
                100% Student-Verified Campus Delivery
              </h4>
              <p className="text-xs text-stone-500">
                Need help coordinating meetup times? Open the dedicated{" "}
                <Link href="/messages" className="text-emerald-800 font-bold hover:underline">
                  Campus Messages
                </Link>{" "}
                portal to chat directly with fellow students.
              </p>
            </div>
          </div>

          <Link
            href="/messages"
            className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors shrink-0"
          >
            Open Messages →
          </Link>
        </div>
      </div>

      {/* =========================================================================
          INVOICE MODAL (Requirement 7)
         ========================================================================= */}
      {selectedInvoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200"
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
                  className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedInvoiceOrder(null)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="p-8 overflow-y-auto space-y-6 text-stone-900">
              <div className="flex items-start justify-between border-b pb-6 border-stone-200">
                <div>
                  <h2 className="text-2xl font-black text-[#0F382C]">BookLoop</h2>
                  <p className="text-xs text-stone-500">Book Exchange &amp; Selling Portal</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black uppercase text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                    Invoice
                  </span>
                  <p className="font-mono text-xs font-bold text-stone-800 mt-1">
                    INV-{selectedInvoiceOrder.id.replace("ORD-", "")}-2026
                  </p>
                  <p className="text-[11px] text-stone-500">{selectedInvoiceOrder.orderDate}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 text-xs border-b pb-6 border-stone-200">
                <div>
                  <span className="font-bold uppercase tracking-wider text-[10px] text-stone-400 block mb-1">
                    Sold By (Student Seller):
                  </span>
                  <p className="font-bold text-stone-900">{selectedInvoiceOrder.sellerName}</p>
                  <p className="text-stone-600">{selectedInvoiceOrder.sellerDept}</p>
                  <p className="text-stone-600">{selectedInvoiceOrder.sellerCollege}</p>
                  <p className="text-stone-500 font-mono">Phone: {selectedInvoiceOrder.sellerPhone}</p>
                </div>

                <div>
                  <span className="font-bold uppercase tracking-wider text-[10px] text-stone-400 block mb-1">
                    Billed To (Buyer):
                  </span>
                  <p className="font-bold text-stone-900">{currentUser?.name || "Aarav Sharma"}</p>
                  <p className="text-stone-600">{currentUser?.email || "aarav.sharma@dtu.ac.in"}</p>
                  <p className="text-stone-600">{selectedInvoiceOrder.meetupLocation}</p>
                </div>
              </div>

              <div className="border border-stone-200 rounded-xl overflow-x-auto text-xs">
                <table className="w-full text-left min-w-[340px]">
                  <thead className="bg-stone-100 font-bold border-b border-stone-200">
                    <tr>
                      <th className="p-3">Book Title</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Price</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-3">
                        <p className="font-bold text-stone-900">{selectedInvoiceOrder.bookName || selectedInvoiceOrder.title}</p>
                        <p className="text-[11px] text-stone-500">by {selectedInvoiceOrder.author}</p>
                      </td>
                      <td className="p-3 text-center">1</td>
                      <td className="p-3 text-right">₹{selectedInvoiceOrder.totalPrice || selectedInvoiceOrder.price}</td>
                      <td className="p-3 text-right font-bold">₹{selectedInvoiceOrder.totalPrice || selectedInvoiceOrder.price}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end text-xs">
                <div className="w-60 space-y-1">
                  <div className="flex justify-between text-stone-600">
                    <span>Campus Peer Delivery:</span>
                    <span className="text-emerald-700 font-bold">FREE (₹0)</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-stone-300 font-bold text-stone-950 text-sm">
                    <span>Total Amount:</span>
                    <span className="text-[#0F382C]">₹{selectedInvoiceOrder.totalPrice || selectedInvoiceOrder.price}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CANCEL ORDER CONFIRMATION MODAL (Requirement 6)
         ========================================================================= */}
      {cancelModalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-stone-200 p-6 space-y-4 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <XCircle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-stone-900">
                Cancel Order {cancelModalOrder.id}?
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                Are you sure you want to cancel this order? The seller will be notified to halt dispatch.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700">Reason for cancellation:</label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-800"
              >
                <option value="Found another copy locally">Found another copy locally</option>
                <option value="Ordered by mistake">Ordered by mistake</option>
                <option value="Need different semester edition">Need different semester edition</option>
              </select>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setCancelModalOrder(null)}
                className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow"
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
