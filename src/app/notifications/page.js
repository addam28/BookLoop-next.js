"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Package,
  Repeat,
  Heart,
  Loader2,
  ArrowRight,
  LogIn,
  MessageSquare,
  MapPin,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

export default function NotificationsPage() {
  const router = useRouter();
  const {
    currentUser,
    authLoading,
    notifications = [],
    unreadNotificationCount = 0,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useBookContext();

  const [filter, setFilter] = useState("all"); // 'all' | 'unread'
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && currentUser?.isLoggedIn) {
      setLoading(true);
      Promise.resolve(fetchNotifications()).finally(() => setLoading(false));
    }
  }, [authLoading, currentUser?.isLoggedIn, fetchNotifications]);

  if (authLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-[#0F382C] animate-spin" />
        <p className="text-xs font-semibold text-stone-500">Loading notifications...</p>
      </div>
    );
  }

  if (!currentUser?.isLoggedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
          <Bell className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-extrabold text-stone-900">Sign In for Notifications</h1>
        <p className="text-xs sm:text-sm text-stone-500">
          View real-time order updates, exchange proposals, and wishlist price drops.
        </p>
        <Link
          href="/login?redirect=/notifications"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow"
        >
          <LogIn className="w-4 h-4" />
          <span>Sign In</span>
        </Link>
      </div>
    );
  }

  const displayed =
    filter === "unread" ? notifications.filter((n) => !n.isRead) : notifications;

  const getTypeIcon = (type) => {
    if (type === "order_message") return <MessageSquare className="w-4 h-4 text-emerald-700" />;
    if (type === "order_pickup_ready") return <MapPin className="w-4 h-4 text-amber-600" />;
    if (type?.startsWith("order_")) return <Package className="w-4 h-4 text-amber-600" />;
    if (type?.startsWith("exchange_")) return <Repeat className="w-4 h-4 text-emerald-600" />;
    if (type === "wishlist_price_updated") return <Heart className="w-4 h-4 text-rose-500" />;
    return <Bell className="w-4 h-4 text-[#0F382C]" />;
  };

  const handleOpenNotification = async (notif) => {
    if (!notif.isRead) {
      await markNotificationRead(notif._id);
    }
    if (notif.link) {
      router.push(notif.link);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/90 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100/70 px-2.5 py-1 rounded-md">
              Activity & Alerts
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C] mt-2">
              Notifications ({unreadNotificationCount} unread)
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
              Orders, exchange updates, and wishlist price drop alerts.
            </p>
          </div>

          {unreadNotificationCount > 0 && (
            <button
              type="button"
              onClick={() => markAllNotificationsRead()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] text-amber-300 font-bold text-xs shadow cursor-pointer self-start sm:self-auto"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Mark All as Read</span>
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              filter === "all"
                ? "bg-[#0F382C] text-amber-300"
                : "bg-white border border-stone-200 text-stone-700"
            }`}
          >
            All ({notifications.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("unread")}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              filter === "unread"
                ? "bg-[#0F382C] text-amber-300"
                : "bg-white border border-stone-200 text-stone-700"
            }`}
          >
            Unread ({unreadNotificationCount})
          </button>
        </div>

        {loading && notifications.length === 0 ? (
          <div className="py-12 text-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#0F382C] mx-auto" />
          </div>
        ) : displayed.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 shadow-xs space-y-3">
            <Bell className="w-12 h-12 text-stone-300 mx-auto" />
            <h2 className="text-lg font-bold text-stone-900">
              {filter === "unread" ? "You're all caught up!" : "No notifications yet"}
            </h2>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              When someone places an order, sends an exchange request, or lowers a wishlisted book&apos;s price, you&apos;ll see it here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayed.map((notif) => (
              <div
                key={notif._id}
                className={`bg-white rounded-2xl p-4 sm:p-5 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  !notif.isRead
                    ? "border-amber-300 bg-amber-50/40 shadow-sm"
                    : "border-stone-200/90"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleOpenNotification(notif)}
                  className="flex items-start gap-3.5 text-left flex-1 min-w-0 cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center shrink-0 mt-0.5">
                    {getTypeIcon(notif.type)}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                      )}
                      <h3 className="font-bold text-sm text-stone-900">{notif.title}</h3>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">{notif.message}</p>
                    <p className="text-[11px] text-stone-400">
                      {notif.createdAt
                        ? new Date(notif.createdAt).toLocaleString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {!notif.isRead && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(notif._id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-bold text-stone-700 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Mark Read</span>
                    </button>
                  )}
                  {notif.link && (
                    <button
                      type="button"
                      onClick={() => handleOpenNotification(notif)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold cursor-pointer"
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
