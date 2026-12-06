"use client";

import React, { useState, useEffect } from "react";
import { MapPin, Calendar, Clock, FileText, MessageSquare, X, Loader2, CheckCircle2 } from "lucide-react";

const QUICK_LOCATIONS = [
  "University Library Gate No. 2",
  "Central Library Reading Room",
  "Main Campus Canteen",
  "Student Activity Center",
];

export default function PickupDetailsModal({
  isOpen,
  onClose,
  onSubmit,
  initialDetails = null,
  fallbackLocation = "",
  bookTitle = "Book Order",
  mode = "ready", // 'ready' | 'edit'
  submitting = false,
}) {
  const [location, setLocation] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [instructions, setInstructions] = useState("");
  const [additionalMessage, setAdditionalMessage] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setLocation(initialDetails?.location || fallbackLocation || "");
      setPickupDate(initialDetails?.pickupDate || "");
      setPickupTime(initialDetails?.pickupTime || "");
      setInstructions(initialDetails?.instructions || "");
      setAdditionalMessage(initialDetails?.additionalMessage || "");
      setFormError("");
    }
  }, [isOpen, initialDetails, fallbackLocation]);

  if (!isOpen) return null;

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const cleanLocation = location.trim();
    if (!cleanLocation) {
      setFormError("Please enter a pickup location / campus meeting point.");
      return;
    }

    setFormError("");
    await onSubmit({
      location: cleanLocation,
      pickupDate: pickupDate.trim(),
      pickupTime: pickupTime.trim(),
      instructions: instructions.trim(),
      additionalMessage: additionalMessage.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white dark:bg-[#17202B] rounded-3xl border border-stone-200 dark:border-slate-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#0F382C] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-stone-950 flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-extrabold truncate">
                {mode === "edit" ? "Update Pickup Details" : "Share Pickup Details"}
              </h3>
              <p className="text-[11px] text-amber-200/90 truncate">{bookTitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close pickup details dialog"
            className="p-1.5 rounded-lg text-stone-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          <p className="text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
            {mode === "edit"
              ? "Updated pickup details will be saved to the order and posted automatically in the order chat for the buyer."
              : "Provide where and when the buyer can collect the book before marking this order as Ready for Pickup."}
          </p>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
              {formError}
            </div>
          )}

          {/* Pickup Location (Required) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-800 dark:text-slate-200">
              Pickup Location / Meeting Point <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-amber-600 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g., University Library, Gate No. 2"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-[#0E141B] text-xs sm:text-sm text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_LOCATIONS.map((spot) => (
                <button
                  key={spot}
                  type="button"
                  onClick={() => setLocation(spot)}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 border border-stone-200 transition-colors cursor-pointer"
                >
                  {spot}
                </button>
              ))}
            </div>
          </div>

          {/* Date & Time Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="block text-xs font-bold text-stone-800 dark:text-slate-200">
                Pickup Date
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-[#0E141B] text-xs sm:text-sm text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-stone-800 dark:text-slate-200">
                Preferred Pickup Time
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  placeholder="e.g., 11:00 AM"
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-[#0E141B] text-xs sm:text-sm text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Detailed Instructions */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-stone-800 dark:text-slate-200">
              Detailed Instructions (Optional)
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g., Stand near the notice board beside Gate No. 2"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-[#0E141B] text-xs sm:text-sm text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Additional Message */}
          <div className="space-y-1">
            <label className="block text-xs font-bold text-stone-800 dark:text-slate-200">
              Additional Message for Buyer (Optional)
            </label>
            <div className="relative">
              <MessageSquare className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
              <textarea
                rows={3}
                value={additionalMessage}
                onChange={(e) => setAdditionalMessage(e.target.value)}
                placeholder="e.g., Please message me when you arrive at the gate."
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-[#0E141B] text-xs sm:text-sm text-stone-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-stone-100 dark:border-slate-800">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-stone-200 dark:border-slate-700 text-xs font-bold text-stone-600 dark:text-slate-300 hover:bg-stone-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F382C] hover:bg-[#144b3a] text-amber-300 text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  <span>
                    {mode === "edit"
                      ? "Save & Notify Buyer"
                      : "Confirm Ready for Pickup"}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
