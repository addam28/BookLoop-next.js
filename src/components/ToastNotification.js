"use client";

import React from "react";
import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";
import { useBookContext } from "@/context/BookContext";

export default function ToastNotification() {
  const { toastMessage } = useBookContext();

  if (!toastMessage) return null;

  const isSuccess = toastMessage.type === "success";

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-300">
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border backdrop-blur-md ${
          isSuccess
            ? "bg-[#0F382C] text-amber-300 border-amber-500/40"
            : "bg-stone-900 text-stone-200 border-stone-700"
        }`}
      >
        {isSuccess ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
        ) : (
          <Info className="w-5 h-5 text-amber-400 shrink-0" />
        )}
        <p className="text-xs sm:text-sm font-semibold">{toastMessage.message}</p>
      </div>
    </div>
  );
}

