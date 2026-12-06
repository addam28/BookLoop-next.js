"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  MessageSquare,
  Send,
  MapPin,
  Calendar,
  Clock,
  CheckCheck,
  Loader2,
  User,
  Edit3,
  AlertCircle,
} from "lucide-react";
import { ordersAPI } from "@/lib/api";

function formatMsgDateTime(dateInput) {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getParticipantLabel(userObj, fallback) {
  if (!userObj || typeof userObj !== "object") return fallback;
  const parts = [userObj.department, userObj.university].filter(Boolean);
  return parts.length > 0 ? parts.join(" • ") : fallback;
}

export default function OrderChatSection({
  order,
  currentUserId,
  isBuyer,
  isSeller,
  onOpenEditPickup,
  onUnreadCleared,
}) {
  const orderId = order?._id || order?.id;
  const buyerId = String(order?.buyer?._id || order?.buyer || "");
  const sellerId = String(order?.seller?._id || order?.seller || "");

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState(null);

  const listRef = useRef(null);
  const lastTimestampRef = useRef("");
  const seenIdsRef = useRef(new Set());

  const scrollToBottom = useCallback(() => {
    const el = listRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, []);

  const syncReadState = useCallback(
    async (incomingCount) => {
      if (!orderId || incomingCount <= 0) return;
      try {
        await ordersAPI.markMessagesRead(orderId);
        if (onUnreadCleared) onUnreadCleared();
      } catch {
        // non-critical read sync error
      }
    },
    [orderId, onUnreadCleared]
  );

  const fetchInitialMessages = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await ordersAPI.getMessages(orderId);
      const list = Array.isArray(res?.messages) ? res.messages : [];
      seenIdsRef.current = new Set(list.map((m) => String(m._id)));
      if (list.length > 0) {
        lastTimestampRef.current = list[list.length - 1].createdAt;
      }
      setMessages(list);
      if ((res?.unreadCount || 0) > 0) {
        syncReadState(res.unreadCount);
      }
      setTimeout(scrollToBottom, 50);
    } catch (err) {
      setError(err.message || "Could not load order messages.");
    } finally {
      setLoading(false);
    }
  }, [orderId, scrollToBottom, syncReadState]);

  const pollNewMessages = useCallback(async () => {
    if (!orderId || (typeof document !== "undefined" && document.hidden)) return;
    try {
      const res = await ordersAPI.getMessages(orderId, lastTimestampRef.current || "");
      const incoming = Array.isArray(res?.messages) ? res.messages : [];
      if (incoming.length === 0) return;

      const fresh = incoming.filter((m) => !seenIdsRef.current.has(String(m._id)));
      if (fresh.length === 0) return;

      fresh.forEach((m) => seenIdsRef.current.add(String(m._id)));
      lastTimestampRef.current = fresh[fresh.length - 1].createdAt;
      setMessages((prev) => [...prev, ...fresh]);

      const incomingForMe = fresh.filter(
        (m) => String(m.receiverId?._id || m.receiverId) === String(currentUserId)
      ).length;
      if (incomingForMe > 0) {
        syncReadState(incomingForMe);
      }
      setTimeout(scrollToBottom, 50);
    } catch {
      // silent background polling retry
    }
  }, [orderId, currentUserId, scrollToBottom, syncReadState]);

  useEffect(() => {
    fetchInitialMessages();
  }, [fetchInitialMessages]);

  useEffect(() => {
    if (!orderId) return undefined;
    const interval = setInterval(pollNewMessages, 3500);
    const handleVisibility = () => {
      if (!document.hidden) pollNewMessages();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [orderId, pollNewMessages]);

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    const cleanText = draft.trim();
    if (!cleanText || sending || !orderId) return;

    setSending(true);
    setError(null);
    try {
      const res = await ordersAPI.sendMessage(orderId, cleanText);
      const sent = res?.message || res?.data;
      if (sent && !seenIdsRef.current.has(String(sent._id))) {
        seenIdsRef.current.add(String(sent._id));
        lastTimestampRef.current = sent.createdAt;
        setMessages((prev) => [...prev, sent]);
      }
      setDraft("");
      setTimeout(scrollToBottom, 40);
    } catch (err) {
      setError(err.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent?.isComposing) {
      e.preventDefault();
      handleSend();
    }
  };

  const pickup = order?.pickupDetails;
  const hasPickupBanner = Boolean(pickup?.location) || order?.status === "ready_for_pickup";

  return (
    <section
      id="order-chat"
      className="bg-white dark:bg-[#17202B] rounded-3xl border border-stone-200/90 dark:border-slate-700/80 shadow-md overflow-hidden"
    >
      {/* Conversation Header with Buyer & Seller Profiles */}
      <div className="p-5 sm:p-6 bg-[#FAF8F4] dark:bg-[#121923] border-b border-stone-200/80 dark:border-slate-700/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F382C] text-amber-300 flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#0F382C]">
                Order Conversation
              </h2>
              <p className="text-xs text-stone-500">
                Private chat for order ORD-{String(orderId || "").slice(-6).toUpperCase()} •{" "}
                {order?.bookName}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 self-start sm:self-auto">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>Auto-updating live</span>
          </span>
        </div>

        {/* Participant Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 rounded-2xl bg-white dark:bg-[#17202B] border border-stone-200/80 dark:border-slate-700 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-stone-100 dark:bg-slate-800 text-[#0F382C] flex items-center justify-center font-bold text-xs shrink-0">
              {(order?.sellerName || "S").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-stone-900 truncate">
                  {order?.sellerName || "Seller"}
                </span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">
                  Seller {isSeller ? "(You)" : ""}
                </span>
              </div>
              <p className="text-[11px] text-stone-500 truncate">
                {getParticipantLabel(order?.seller, order?.sellerCollege || "Campus Seller")}
              </p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-white dark:bg-[#17202B] border border-stone-200/80 dark:border-slate-700 flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#0F382C]/10 text-[#0F382C] flex items-center justify-center font-bold text-xs shrink-0">
              {(order?.buyerName || "B").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-stone-900 truncate">
                  {order?.buyerName || "Buyer"}
                </span>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-900">
                  Buyer {isBuyer ? "(You)" : ""}
                </span>
              </div>
              <p className="text-[11px] text-stone-500 truncate">
                {getParticipantLabel(order?.buyer, "Student Buyer")}
              </p>
            </div>
          </div>
        </div>

        {/* Prominent Pickup Details Card */}
        {hasPickupBanner && (
          <div className="p-4 rounded-2xl bg-amber-50/90 dark:bg-amber-950/20 border border-amber-300/80 dark:border-amber-600/40 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-950 dark:text-amber-300">
                <MapPin className="w-4 h-4 text-amber-600" />
                <span>Confirmed Pickup Arrangement</span>
              </div>

              {isSeller && ["confirmed", "ready_for_pickup"].includes(order?.status) && onOpenEditPickup && (
                <button
                  type="button"
                  onClick={onOpenEditPickup}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-white dark:bg-slate-800 border border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-200 text-[11px] font-bold hover:bg-amber-100/70 cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  <span>Edit Pickup Details</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="flex items-start gap-2 text-stone-800 dark:text-slate-200">
                <MapPin className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] uppercase font-bold text-stone-500">
                    Location
                  </span>
                  <strong>{pickup?.location || order?.meetupLocation}</strong>
                </div>
              </div>

              {pickup?.pickupDate && (
                <div className="flex items-start gap-2 text-stone-800 dark:text-slate-200">
                  <Calendar className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-stone-500">
                      Date
                    </span>
                    <strong>{pickup.pickupDate}</strong>
                  </div>
                </div>
              )}

              {pickup?.pickupTime && (
                <div className="flex items-start gap-2 text-stone-800 dark:text-slate-200">
                  <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[10px] uppercase font-bold text-stone-500">
                      Preferred Time
                    </span>
                    <strong>{pickup.pickupTime}</strong>
                  </div>
                </div>
              )}
            </div>

            {pickup?.instructions && (
              <p className="text-xs text-stone-700 dark:text-slate-300 pt-1 border-t border-amber-200/70 dark:border-amber-600/20">
                <strong>Instructions:</strong> {pickup.instructions}
              </p>
            )}
            {pickup?.additionalMessage && (
              <p className="text-xs text-stone-700 dark:text-slate-300 italic">
                &ldquo;{pickup.additionalMessage}&rdquo;
              </p>
            )}
          </div>
        )}
      </div>

      {/* Messages Stream */}
      <div
        ref={listRef}
        className="p-5 sm:p-6 space-y-4 max-h-[440px] min-h-[260px] overflow-y-auto bg-[#FAF8F4]/50 dark:bg-[#0E141B]/60"
      >
        {loading ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2">
            <Loader2 className="w-6 h-6 text-[#0F382C] animate-spin" />
            <p className="text-xs text-stone-500">Loading order conversation...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <User className="w-9 h-9 text-stone-300 mx-auto" />
            <p className="text-sm font-bold text-stone-700">No messages yet</p>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              Coordinate pickup location, timing, or questions about this book directly here.
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const msgSenderId = String(msg.senderId?._id || msg.senderId || "");
            const sentByBuyer = msgSenderId === buyerId;
            const sentBySeller = msgSenderId === sellerId;
            const isMine = msgSenderId === String(currentUserId);
            const senderName =
              msg.senderId?.name || (sentByBuyer ? order?.buyerName : order?.sellerName) || "User";
            const roleLabel = sentByBuyer ? "Buyer" : sentBySeller ? "Seller" : "Participant";
            const isPickupMsg = msg.messageType === "pickup_details";

            return (
              <div
                key={msg._id}
                className={`flex flex-col ${sentByBuyer ? "items-end" : "items-start"}`}
              >
                {/* Sender & Role Header */}
                <div
                  className={`flex items-center gap-1.5 text-[11px] mb-1 px-1 ${
                    sentByBuyer ? "justify-end" : "justify-start"
                  }`}
                >
                  <span className="font-bold text-stone-700 dark:text-slate-200">
                    {senderName}
                  </span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-extrabold uppercase ${
                      sentByBuyer
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {roleLabel}
                  </span>
                </div>

                {/* Message Bubble */}
                {isPickupMsg && msg.pickupDetails ? (
                  <div className="max-w-[90%] sm:max-w-[78%] rounded-2xl p-4 bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-600/40 text-stone-900 dark:text-slate-100 shadow-xs space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900 dark:text-amber-300">
                      <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>Pickup Schedule Shared</span>
                    </div>
                    <p className="text-xs sm:text-sm font-semibold">
                      Location: {msg.pickupDetails.location}
                    </p>
                    {(msg.pickupDetails.pickupDate || msg.pickupDetails.pickupTime) && (
                      <p className="text-xs text-stone-700 dark:text-slate-300">
                        {msg.pickupDetails.pickupDate ? `Date: ${msg.pickupDetails.pickupDate}` : ""}
                        {msg.pickupDetails.pickupDate && msg.pickupDetails.pickupTime ? " • " : ""}
                        {msg.pickupDetails.pickupTime ? `Time: ${msg.pickupDetails.pickupTime}` : ""}
                      </p>
                    )}
                    {msg.pickupDetails.instructions && (
                      <p className="text-xs text-stone-600 dark:text-slate-300">
                        Instructions: {msg.pickupDetails.instructions}
                      </p>
                    )}
                    {msg.pickupDetails.additionalMessage && (
                      <p className="text-xs text-stone-800 dark:text-slate-200 pt-1 border-t border-amber-200/80 dark:border-amber-600/20">
                        {msg.pickupDetails.additionalMessage}
                      </p>
                    )}
                  </div>
                ) : (
                  <div
                    className={`max-w-[85%] sm:max-w-[72%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-2xs ${
                      sentByBuyer
                        ? "bg-[#0F382C] text-amber-50 rounded-br-xs"
                        : "bg-white dark:bg-[#1C2633] text-stone-900 dark:text-slate-100 border border-stone-200/90 dark:border-slate-700 rounded-bl-xs"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{msg.message}</p>
                  </div>
                )}

                {/* Timestamp + Read status */}
                <div className="flex items-center gap-1.5 mt-1 px-1 text-[10px] text-stone-400">
                  <span>{formatMsgDateTime(msg.createdAt)}</span>
                  {isMine && (
                    <CheckCheck
                      className={`w-3.5 h-3.5 ${
                        msg.isRead ? "text-emerald-600" : "text-stone-400"
                      }`}
                    />
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSend}
        className="p-4 sm:p-5 bg-white dark:bg-[#17202B] border-t border-stone-200/80 dark:border-slate-700/80 space-y-2.5"
      >
        {error && (
          <div className="flex items-center gap-2 text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="flex items-end gap-2.5">
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a message about this order..."
            className="flex-1 px-4 py-2.5 rounded-2xl border border-stone-200 dark:border-slate-700 bg-[#FAF8F4] dark:bg-[#0E141B] text-xs sm:text-sm text-stone-900 dark:text-slate-100 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
          />
          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#0F382C] hover:bg-[#154d3d] text-amber-300 font-bold text-xs sm:text-sm shadow-xs transition-colors cursor-pointer disabled:opacity-50 shrink-0"
          >
            {sending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4 text-amber-400" />
            )}
            <span>{sending ? "Sending..." : "Send"}</span>
          </button>
        </div>

        <p className="text-[11px] text-stone-400">
          Press <strong className="font-semibold">Enter</strong> to send •{" "}
          <strong className="font-semibold">Shift + Enter</strong> for a new line
        </p>
      </form>
    </section>
  );
}
