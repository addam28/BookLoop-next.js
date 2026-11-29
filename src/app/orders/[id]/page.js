"use client";

import React, { useState, use, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  MapPin,
  FileText,
  Printer,
  XCircle,
  AlertCircle,
  Phone,
  ShieldCheck,
  ShoppingBag,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Info,
  Calendar,
  CreditCard,
  User,
  Building,
  RefreshCw,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import { STAGES } from "@/data/ordersData";

export default function OrderTrackingDetailPage({ params }) {
  // Unwrap dynamic route parameter
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;
  const router = useRouter();

  const { orders, updateOrderStatus, cancelOrder, showToast, currentUser } =
    useBookContext();

  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("Found another copy locally");

  // Find order by ID from context / localStorage
  const order = useMemo(() => {
    return orders?.find((o) => o.id === orderId) || null;
  }, [orders, orderId]);

  if (!order) {
    return (
      <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center border border-stone-200 shadow-md space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Package className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-stone-900">Order Not Found</h2>
          <p className="text-xs text-stone-500 leading-relaxed">
            No order with ID <span className="font-mono font-bold text-stone-800">{orderId}</span> exists in your account records.
          </p>
          <div className="pt-2">
            <Link
              href="/orders"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow hover:bg-[#144838] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to My Orders</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Calculate status progression index
  const stageNames = [
    "Order Placed",
    "Order Confirmed",
    "Shipped",
    "Out for Delivery",
    "Delivered",
  ];
  const currentStageIndex = stageNames.indexOf(order.status);
  const isCancelled = order.status === "Cancelled";

  // Handle Cancel
  const handleConfirmCancel = () => {
    cancelOrder(order.id, cancelReason);
    setIsCancelModalOpen(false);
  };

  // Handle Print Invoice
  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Navigation Breadcrumb & Back */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link
            href="/orders"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#0F382C] hover:text-[#144838] transition-colors group w-fit"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Back to All Orders</span>
          </Link>

          <div className="flex items-center gap-2">
            {/* Download/View Invoice Button */}
            <button
              type="button"
              onClick={() => setIsInvoiceOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 hover:text-stone-900 hover:border-stone-300 text-xs font-bold shadow-2xs transition-colors"
            >
              <FileText className="w-4 h-4 text-amber-600" />
              <span>Download Invoice</span>
            </button>

            {/* Cancel Order Button (if eligible) */}
            {order.isCancelEligible && !isCancelled && (
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold transition-colors"
              >
                <XCircle className="w-4 h-4" />
                <span>Cancel Order</span>
              </button>
            )}
          </div>
        </div>

        {/* Order Header Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-stone-100">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5 flex-wrap">
                <span className="font-mono text-sm font-extrabold text-stone-500 bg-stone-100 px-2.5 py-0.5 rounded-lg">
                  {order.id}
                </span>

                <span
                  className={`text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full ${
                    isCancelled
                      ? "bg-rose-100 text-rose-800 border border-rose-200"
                      : order.status === "Delivered"
                      ? "bg-emerald-100 text-emerald-900 border border-emerald-200"
                      : "bg-amber-100 text-amber-950 border border-amber-300 animate-pulse"
                  }`}
                >
                  {order.status}
                </span>

                <span className="text-xs font-semibold text-stone-500">
                  Placed on {order.orderDate}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-[#0F382C]">
                Order Tracking &amp; Delivery Timeline
              </h1>
              <p className="text-xs text-stone-500 mt-0.5">
                Real-time handover tracker for peer-to-peer campus book delivery
              </p>
            </div>

            {/* Fast Stage Simulator for Demonstration */}
            <div className="bg-stone-50 border border-stone-200 rounded-2xl p-3 flex flex-col gap-1.5 shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1">
                <RefreshCw className="w-3 h-3 text-amber-600" />
                Demo Status Controller:
              </span>
              <select
                value={order.status}
                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                className="text-xs font-bold px-3 py-1.5 rounded-xl border border-stone-300 bg-white text-stone-800 focus:outline-none focus:border-[#0F382C] cursor-pointer"
              >
                {stageNames.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          {/* Book & Seller Summary Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            {/* Book Info */}
            <div className="md:col-span-2 flex items-start gap-4">
              <div className="w-20 h-28 rounded-xl bg-stone-100 border border-stone-200 overflow-hidden shrink-0 shadow-2xs">
                <img
                  src={order.coverImage}
                  alt={order.bookName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-1.5 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60">
                  Prescribed Semester Book
                </span>
                <h3 className="font-bold text-stone-900 text-sm sm:text-base leading-snug">
                  {order.bookName}
                </h3>
                <p className="text-xs text-stone-500">by {order.author}</p>
                <div className="flex items-baseline gap-2 pt-1">
                  <span className="text-lg font-black text-[#0F382C]">
                    ₹{order.totalPrice}
                  </span>
                  {order.originalPrice && (
                    <span className="text-xs text-stone-400 line-through">
                      ₹{order.originalPrice}
                    </span>
                  )}
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">
                    Free Campus Handover
                  </span>
                </div>
              </div>
            </div>

            {/* Seller & Meetup Info */}
            <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-stone-200/80 space-y-2 text-xs">
              <span className="font-bold uppercase tracking-wider text-[10px] text-stone-500 block">
                Seller &amp; Handover Location
              </span>
              <div>
                <p className="font-bold text-stone-900">{order.sellerName}</p>
                <p className="text-stone-500 text-[11px]">
                  {order.sellerDept} • {order.sellerCollege}
                </p>
                <p className="text-stone-500 text-[11px] font-mono mt-0.5">
                  Phone: {order.sellerPhone}
                </p>
              </div>

              <div className="pt-2 border-t border-stone-200/80 flex items-start gap-1.5 text-stone-700">
                <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                <span className="text-[11px] leading-tight">
                  Meetup: <strong>{order.meetupLocation}</strong>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            ORDER TRACKING TIMELINE (Requirements 4 & 5)
            Horizontal on Desktop, Vertical on Mobile
           ========================================================================= */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-md space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-stone-900">
                Delivery Progression Timeline
              </h2>
              <p className="text-xs text-stone-500">
                Follow each milestone from seller confirmation to final campus handover
              </p>
            </div>

            {isCancelled && (
              <span className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
                Order Cancelled
              </span>
            )}
          </div>

          {/* 1. HORIZONTAL TIMELINE (DESKTOP) */}
          <div className="hidden lg:block pt-4 pb-6">
            <div className="relative flex items-center justify-between">
              {/* Background Connecting Bar */}
              <div className="absolute top-5 left-8 right-8 h-1 bg-stone-200 -z-0" />

              {/* Progress Colored Bar */}
              <div
                className={`absolute top-5 left-8 h-1 transition-all duration-500 -z-0 ${
                  isCancelled ? "bg-rose-500" : "bg-[#0F382C]"
                }`}
                style={{
                  width: isCancelled
                    ? "25%"
                    : `${Math.max(0, (currentStageIndex / (stageNames.length - 1)) * 90)}%`,
                }}
              />

              {/* 5 Stages */}
              {stageNames.map((stage, idx) => {
                const isCompleted = !isCancelled && idx <= currentStageIndex;
                const isCurrent = !isCancelled && idx === currentStageIndex;
                const stageHistory = order.trackingHistory?.find(
                  (h) => h.step === stage
                );

                return (
                  <div
                    key={stage}
                    className="flex flex-col items-center text-center relative z-10 max-w-[150px]"
                  >
                    {/* Circle Indicator */}
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-xs transition-all shadow-sm ${
                        isCancelled && idx === 0
                          ? "bg-rose-600 text-white"
                          : isCompleted
                          ? "bg-[#0F382C] text-amber-300 ring-4 ring-emerald-100"
                          : isCurrent
                          ? "bg-amber-500 text-stone-950 ring-4 ring-amber-100 animate-pulse"
                          : "bg-white border-2 border-stone-300 text-stone-400"
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-amber-300" />
                      ) : isCurrent ? (
                        <Truck className="w-5 h-5 text-stone-950" />
                      ) : (
                        <span>{idx + 1}</span>
                      )}
                    </div>

                    {/* Stage Label */}
                    <span
                      className={`text-xs font-bold mt-2.5 leading-tight ${
                        isCurrent
                          ? "text-amber-800"
                          : isCompleted
                          ? "text-[#0F382C]"
                          : "text-stone-400"
                      }`}
                    >
                      {stage}
                    </span>

                    {/* Timestamp */}
                    <span className="text-[10px] text-stone-500 font-medium mt-0.5">
                      {stageHistory?.time || (isCompleted ? "Completed" : "Pending")}
                    </span>

                    {/* Status Pill */}
                    <span
                      className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full mt-1 ${
                        isCurrent
                          ? "bg-amber-100 text-amber-900 border border-amber-300"
                          : isCompleted
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-100 text-stone-400"
                      }`}
                    >
                      {isCurrent
                        ? "In Progress"
                        : isCompleted
                        ? "Completed"
                        : "Pending"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. VERTICAL TIMELINE (MOBILE & TABLET) */}
          <div className="lg:hidden space-y-4 pt-2">
            {stageNames.map((stage, idx) => {
              const isCompleted = !isCancelled && idx <= currentStageIndex;
              const isCurrent = !isCancelled && idx === currentStageIndex;
              const stageHistory = order.trackingHistory?.find(
                (h) => h.step === stage
              );

              return (
                <div key={stage} className="flex items-start gap-3.5 relative">
                  {/* Connecting Line */}
                  {idx < stageNames.length - 1 && (
                    <div
                      className={`absolute left-4 top-8 bottom-0 w-0.5 -ml-[1px] ${
                        isCompleted ? "bg-[#0F382C]" : "bg-stone-200"
                      }`}
                    />
                  )}

                  {/* Indicator Icon */}
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 z-10 ${
                      isCompleted
                        ? "bg-[#0F382C] text-amber-300 shadow-xs"
                        : isCurrent
                        ? "bg-amber-500 text-stone-950 animate-pulse ring-2 ring-amber-200"
                        : "bg-white border-2 border-stone-300 text-stone-400"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-amber-300" />
                    ) : isCurrent ? (
                      <Truck className="w-4 h-4 text-stone-950" />
                    ) : (
                      <span className="text-[11px] font-bold">{idx + 1}</span>
                    )}
                  </div>

                  {/* Step Description */}
                  <div className="flex-1 min-w-0 pb-4">
                    <div className="flex items-center justify-between gap-2">
                      <h4
                        className={`text-xs font-bold ${
                          isCurrent
                            ? "text-amber-900"
                            : isCompleted
                            ? "text-stone-900"
                            : "text-stone-400"
                        }`}
                      >
                        {stage}
                      </h4>

                      <span
                        className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                          isCurrent
                            ? "bg-amber-100 text-amber-900 border border-amber-300"
                            : isCompleted
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-100 text-stone-400"
                        }`}
                      >
                        {isCurrent
                          ? "In Progress"
                          : isCompleted
                          ? "Completed"
                          : "Pending"}
                      </span>
                    </div>

                    <p className="text-[11px] text-stone-500 mt-0.5">
                      {stageHistory?.description || "Awaiting step progression."}
                    </p>

                    <p className="text-[10px] text-stone-400 font-mono mt-0.5">
                      {stageHistory?.time || (isCompleted ? "Done" : "Pending")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Cancellation Notice Banner if Cancelled */}
          {isCancelled && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-xs text-rose-900">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">This order was cancelled</p>
                <p className="text-rose-700 text-[11px] mt-0.5">
                  Reason: {order.cancelReason || "Cancelled by user request."} If any prepayment occurred, the seller is notified to initiate peer refund via UPI.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Delivery Details & Safety Advice */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-emerald-700" />
              Payment &amp; Delivery Summary
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-stone-100">
                <span className="text-stone-500">Textbook Retail Price</span>
                <span className="text-stone-400 line-through">₹{order.originalPrice || 999}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-stone-100">
                <span className="text-stone-500">Student Marketplace Price</span>
                <span className="font-bold text-stone-900">₹{order.price}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-stone-100">
                <span className="text-stone-500">Campus Handover Fee</span>
                <span className="text-emerald-700 font-bold">FREE (₹0)</span>
              </div>
              <div className="flex justify-between py-1 border-b border-stone-100">
                <span className="text-stone-500">Payment Mode</span>
                <span className="font-bold text-stone-800">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between pt-1 text-sm font-extrabold text-[#0F382C]">
                <span>Total Amount Paid</span>
                <span>₹{order.totalPrice}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              Campus Handover Security
            </h3>
            <ul className="text-xs text-stone-600 space-y-2">
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
                <span>Verify all pages, syllabus edition, and book condition before sharing payment or OTP.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
                <span>Need to reschedule? Message the seller directly via the <strong>Messages</strong> tab.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0 mt-1.5" />
                <span>Eligible orders can be cancelled anytime before dispatch.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* =========================================================================
          PRINTABLE INVOICE MODAL (Requirement 7)
         ========================================================================= */}
      {isInvoiceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Actions Bar */}
            <div className="p-4 bg-stone-900 text-white flex items-center justify-between print:hidden">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold">Tax &amp; Handover Invoice</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-950 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsInvoiceOpen(false)}
                  className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Printable Invoice Sheet */}
            <div className="p-8 overflow-y-auto space-y-6 text-stone-900 print:p-0">
              {/* Invoice Header */}
              <div className="flex items-start justify-between border-b pb-6 border-stone-200">
                <div>
                  <h2 className="text-2xl font-black text-[#0F382C]">BookLoop</h2>
                  <p className="text-xs text-stone-500">Book Exchange &amp; Selling Portal</p>
                  <p className="text-[11px] text-stone-400 mt-1">
                    Student-to-Student Campus Marketplace
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black uppercase text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                    Invoice
                  </span>
                  <p className="font-mono text-xs font-bold text-stone-800 mt-1">
                    INV-{order.id.replace("ORD-", "")}-2026
                  </p>
                  <p className="text-[11px] text-stone-500">Date: {order.orderDate}</p>
                </div>
              </div>

              {/* Bill To / Sold By Grid */}
              <div className="grid grid-cols-2 gap-6 text-xs border-b pb-6 border-stone-200">
                <div>
                  <span className="font-bold uppercase tracking-wider text-[10px] text-stone-400 block mb-1">
                    Sold By (Student Seller):
                  </span>
                  <p className="font-bold text-stone-900">{order.sellerName}</p>
                  <p className="text-stone-600">{order.sellerDept}</p>
                  <p className="text-stone-600">{order.sellerCollege}</p>
                  <p className="text-stone-500 font-mono mt-0.5">Phone: {order.sellerPhone}</p>
                </div>

                <div>
                  <span className="font-bold uppercase tracking-wider text-[10px] text-stone-400 block mb-1">
                    Billed To (Buyer):
                  </span>
                  <p className="font-bold text-stone-900">{order.buyer?.name || "Aarav Sharma"}</p>
                  <p className="text-stone-600">{order.buyer?.email || "aarav.sharma@dtu.ac.in"}</p>
                  <p className="text-stone-600">{order.meetupLocation}</p>
                  <p className="text-stone-500 font-mono mt-0.5">
                    Phone: {order.buyer?.phone || "+91 98765 12340"}
                  </p>
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-stone-200 rounded-xl overflow-x-auto text-xs">
                <table className="w-full text-left min-w-[360px]">
                  <thead className="bg-stone-100 text-stone-700 font-bold border-b border-stone-200">
                    <tr>
                      <th className="p-3">Item / Textbook Description</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Price</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    <tr>
                      <td className="p-3">
                        <p className="font-bold text-stone-900">{order.bookName}</p>
                        <p className="text-[11px] text-stone-500">Author: {order.author}</p>
                      </td>
                      <td className="p-3 text-center">1</td>
                      <td className="p-3 text-right">₹{order.price}</td>
                      <td className="p-3 text-right font-bold">₹{order.price}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Pricing Totals */}
              <div className="flex justify-end text-xs">
                <div className="w-64 space-y-1.5">
                  <div className="flex justify-between text-stone-600">
                    <span>Subtotal:</span>
                    <span>₹{order.price}</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Campus Peer Delivery:</span>
                    <span className="text-emerald-700 font-bold">FREE (₹0)</span>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <span>Platform Commission:</span>
                    <span className="text-emerald-700 font-bold">₹0 (Zero Fee)</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-stone-300 font-extrabold text-stone-950 text-sm">
                    <span>Total Amount Paid:</span>
                    <span className="text-[#0F382C]">₹{order.totalPrice}</span>
                  </div>
                </div>
              </div>

              {/* Payment Details & Verification Stamp */}
              <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200 text-[11px] text-stone-600 flex items-center justify-between">
                <div>
                  <p>
                    <strong>Payment Mode:</strong> {order.paymentMethod}
                  </p>
                  <p className="font-mono text-[10px] text-stone-500">
                    Txn ID: {order.transactionId || "TXN-984210"}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                    ✓ Verified Paid
                  </span>
                </div>
              </div>

              {/* Footer Note */}
              <p className="text-[10px] text-stone-400 text-center pt-4 border-t border-stone-100">
                This is a computer-generated receipt for student book exchange via BookLoop. No signature required.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          CANCEL ORDER CONFIRMATION MODAL (Requirement 6)
         ========================================================================= */}
      {isCancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-stone-200 p-6 space-y-4 animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <XCircle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-stone-900">Cancel Order {order.id}?</h3>
              <p className="text-xs text-stone-500 mt-1">
                Are you sure you want to cancel this textbook order? The seller will be notified immediately.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700">Select reason for cancellation:</label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-stone-200 bg-stone-50 text-stone-800 focus:outline-none focus:border-[#0F382C]"
              >
                <option value="Found another copy locally">Found another copy locally in college</option>
                <option value="Ordered by mistake">Ordered by mistake</option>
                <option value="Need a different edition/author">Need a different edition/author</option>
                <option value="Seller uncontactable">Seller uncontactable</option>
              </select>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCancelModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold hover:bg-stone-50"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow transition-colors"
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
