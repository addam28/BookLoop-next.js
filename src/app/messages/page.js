"use client";

import React, { useState, useEffect, useRef, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  MessageSquare,
  Send,
  Search,
  ArrowLeft,
  CheckCheck,
  BookOpen,
  MapPin,
  ShieldCheck,
  Loader2,
  LogIn,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import { chatsAPI } from "@/lib/api";
import { useBookContext } from "@/context/BookContext";
import { BOOK_FALLBACK_IMAGE, resolveBookGallery } from "@/lib/bookImages";

function formatMsgTime(dateValue) {
  if (!dateValue) return "";
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getOtherParticipant(conv, myUserId) {
  const buyerId = String(conv?.buyer?._id || conv?.buyer || "");
  const amIBuyer = buyerId === String(myUserId || "");
  const other = amIBuyer ? conv?.seller : conv?.buyer;
  const roleLabel = amIBuyer ? "Seller" : "Buyer";
  const myRoleLabel = amIBuyer ? "Buyer" : "Seller";
  return { other, roleLabel, myRoleLabel, amIBuyer };
}

function MessagesContent() {
  const searchParams = useSearchParams();
  const convIdParam = searchParams.get("convId");
  const bookIdParam = searchParams.get("bookId");
  const orderIdParam = searchParams.get("orderId");

  const { currentUser, authLoading, refreshChatUnread } = useBookContext();
  const myUserId = currentUser?._id || currentUser?.id;

  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [draftTarget, setDraftTarget] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(null);
  const [showMobileChat, setShowMobileChat] = useState(
    Boolean(convIdParam || bookIdParam)
  );

  const listContainerRef = useRef(null);
  const inputRef = useRef(null);
  const previousUserIdRef = useRef(myUserId);

  // Immediately wipe any selected thread/draft when authenticated user changes
  useEffect(() => {
    if (previousUserIdRef.current !== myUserId) {
      previousUserIdRef.current = myUserId;
      setConversations([]);
      setSelectedId(null);
      setDraftTarget(null);
      setInputText("");
      setError(null);
      setSendError(null);
    }
  }, [myUserId]);

  const scrollChatBottom = useCallback(() => {
    const el = listContainerRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, []);

  const markAsRead = useCallback(
    async (conversationId) => {
      if (!conversationId) return;
      try {
        await chatsAPI.markRead(conversationId);
        setConversations((prev) =>
          prev.map((c) =>
            String(c._id) === String(conversationId) ? { ...c, unreadCount: 0 } : c
          )
        );
        if (refreshChatUnread) refreshChatUnread();
      } catch {
        // non-blocking read sync
      }
    },
    [refreshChatUnread]
  );

  const loadConversations = useCallback(
    async ({ silent = false } = {}) => {
      if (!currentUser?.isLoggedIn) {
        setConversations([]);
        setLoading(false);
        return;
      }
      if (!silent) {
        setLoading(true);
        setError(null);
      }
      try {
        const res = await chatsAPI.getAll();
        const list = Array.isArray(res?.conversations) ? res.conversations : [];
        setConversations(list);

        if (convIdParam && list.some((c) => String(c._id) === String(convIdParam))) {
          setSelectedId(convIdParam);
          setDraftTarget(null);
          setShowMobileChat(true);
        } else if (!selectedId && !bookIdParam && list.length > 0 && !silent) {
          setSelectedId(list[0]._id);
        } else if (
          selectedId &&
          !list.some((c) => String(c._id) === String(selectedId))
        ) {
          setSelectedId(list.length > 0 ? list[0]._id : null);
        }
      } catch (err) {
        if (!silent) setError(err.message || "Unable to load your conversations.");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [currentUser?.isLoggedIn, convIdParam, bookIdParam, selectedId]
  );

  // Resolve ?bookId=<id> target: if an existing thread has messages, select it;
  // otherwise prepare a draftTarget WITHOUT saving anything empty in MongoDB.
  useEffect(() => {
    if (authLoading || !currentUser?.isLoggedIn || !bookIdParam) return;
    let active = true;

    const resolveBookChat = async () => {
      try {
        const res = await chatsAPI.startOrGet({
          bookId: bookIdParam,
          orderId: orderIdParam || undefined,
        });
        if (!active) return;

        if (res?.conversation) {
          const existing = res.conversation;
          setConversations((prev) => {
            const existsInList = prev.some(
              (c) => String(c._id) === String(existing._id)
            );
            if (existsInList) {
              return prev.map((c) =>
                String(c._id) === String(existing._id) ? existing : c
              );
            }
            return (existing.messages || []).length > 0 ? [existing, ...prev] : prev;
          });
          setSelectedId(existing._id);
          setDraftTarget(null);
          setShowMobileChat(true);
        } else if (res?.draftTarget) {
          setDraftTarget(res.draftTarget);
          setSelectedId(null);
          setShowMobileChat(true);
        }
      } catch (err) {
        if (active) setError(err.message || "Could not open book conversation.");
      }
    };

    resolveBookChat();
    return () => {
      active = false;
    };
  }, [authLoading, currentUser?.isLoggedIn, bookIdParam, orderIdParam]);

  // Initial load on auth ready
  useEffect(() => {
    if (!authLoading) {
      loadConversations();
    }
  }, [authLoading, loadConversations]);

  // Real-time background polling (4s) while tab is visible
  useEffect(() => {
    if (authLoading || !currentUser?.isLoggedIn) return undefined;
    const poll = async () => {
      if (typeof document !== "undefined" && document.hidden) return;
      try {
        const res = await chatsAPI.getAll();
        const list = Array.isArray(res?.conversations) ? res.conversations : [];
        setConversations(list);

        if (selectedId) {
          const activeConv = list.find((c) => String(c._id) === String(selectedId));
          if (activeConv && (activeConv.unreadCount || 0) > 0) {
            markAsRead(activeConv._id);
          }
        }
      } catch {
        // silent background retry
      }
    };

    const interval = setInterval(poll, 4000);
    const onVisChange = () => {
      if (!document.hidden) poll();
    };
    document.addEventListener("visibilitychange", onVisChange);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisChange);
    };
  }, [authLoading, currentUser?.isLoggedIn, selectedId, markAsRead]);

  const selectedConv =
    conversations.find((c) => String(c._id) === String(selectedId)) || null;

  // Mark incoming messages read when opening/viewing a conversation
  useEffect(() => {
    if (selectedConv && (selectedConv.unreadCount || 0) > 0) {
      markAsRead(selectedConv._id);
    }
    if (selectedConv) {
      setTimeout(scrollChatBottom, 50);
    }
  }, [selectedConv?._id, selectedConv?.messages?.length, selectedConv?.unreadCount, markAsRead, scrollChatBottom]);

  const handleSelectConv = (convId) => {
    setDraftTarget(null);
    setSelectedId(convId);
    setShowMobileChat(true);
    setSendError(null);
    markAsRead(convId);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    const text = inputText.trim();
    if (!text || sending) return;

    setSending(true);
    setSendError(null);
    try {
      if (draftTarget && !selectedConv) {
        // First real message creates the MongoDB conversation and persists the message
        const res = await chatsAPI.startOrGet({
          bookId: draftTarget.book?._id,
          orderId: orderIdParam || undefined,
          initialMessage: text,
        });
        if (res?.conversation) {
          const created = res.conversation;
          setConversations((prev) => [
            created,
            ...prev.filter((c) => String(c._id) !== String(created._id)),
          ]);
          setDraftTarget(null);
          setSelectedId(created._id);
          setInputText("");
          setTimeout(scrollChatBottom, 50);
        }
      } else if (selectedConv) {
        const res = await chatsAPI.sendMessage(selectedConv._id, { text });
        if (res?.conversation) {
          const updated = res.conversation;
          setConversations((prev) => {
            const others = prev.filter((c) => String(c._id) !== String(updated._id));
            return [updated, ...others];
          });
          setInputText("");
          setTimeout(scrollChatBottom, 50);
        }
      }
      if (refreshChatUnread) refreshChatUnread();
    } catch (err) {
      setSendError(err.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-[#0F382C] animate-spin" />
        <p className="text-xs font-semibold text-stone-500">Loading messages...</p>
      </div>
    );
  }

  if (!currentUser?.isLoggedIn) {
    return (
      <div className="min-h-[70vh] bg-[#FAF8F4] dark:bg-[#0E141B] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-[#17202B] rounded-3xl p-8 text-center border border-stone-200 dark:border-slate-700 shadow-md space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#0F382C]/10 text-[#0F382C] flex items-center justify-center mx-auto">
            <MessageSquare className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-extrabold text-stone-900">
            Sign In to View Messages
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 leading-relaxed">
            Private buyer-to-seller conversations are strictly protected. Sign in to
            view your real messages or contact a book seller.
          </p>
          <Link
            href="/login?redirect=/messages"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs shadow"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In</span>
          </Link>
        </div>
      </div>
    );
  }

  const filteredConvs = conversations.filter((conv) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const { other } = getOtherParticipant(conv, myUserId);
    return (
      (other?.name || "").toLowerCase().includes(q) ||
      (conv.book?.title || "").toLowerCase().includes(q) ||
      (other?.university || "").toLowerCase().includes(q)
    );
  });

  const totalUnreadCount = conversations.reduce(
    (sum, c) => sum + (Number(c.unreadCount) || 0),
    0
  );

  // Resolve header display object whether inspecting a persisted conversation or composing the first message
  const activeHeader = selectedConv
    ? (() => {
        const { other, roleLabel } = getOtherParticipant(selectedConv, myUserId);
        return {
          participant: other,
          roleLabel,
          book: selectedConv.book,
          meetupPlace: selectedConv.meetupPlace,
          meetupTime: selectedConv.meetupTime,
        };
      })()
    : draftTarget
    ? {
        participant: draftTarget.seller,
        roleLabel: "Seller",
        book: draftTarget.book,
        meetupPlace: "",
        meetupTime: "",
      }
    : null;

  return (
    <div className="min-h-screen bg-[#FAF8F4] dark:bg-[#0E141B] flex flex-col">
      {/* Top Sub-Header */}
      <div className="bg-white dark:bg-[#111821] border-b border-stone-200/90 dark:border-slate-800 py-3.5 px-4 sm:px-6 lg:px-8 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0F382C] text-amber-300 flex items-center justify-center shadow-xs shrink-0">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-[#0F382C] flex items-center gap-2 leading-tight">
                <span>Messages</span>
                {totalUnreadCount > 0 && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-stone-950">
                    {totalUnreadCount} Unread
                  </span>
                )}
              </h1>
              <p className="text-[11px] sm:text-xs text-stone-500">
                Private conversations between you and verified BookLoop students
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 text-stone-800 dark:text-slate-200 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>{currentUser.name}</span>
          </div>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5">
        {error ? (
          <div className="bg-white dark:bg-[#17202B] rounded-3xl p-10 text-center border border-rose-200 space-y-3">
            <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
            <p className="text-sm font-bold text-stone-900">{error}</p>
            <button
              type="button"
              onClick={() => loadConversations()}
              className="px-5 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : !loading && conversations.length === 0 && !draftTarget ? (
          /* Clean Real Empty State when the user has never exchanged messages */
          <div className="bg-white dark:bg-[#17202B] rounded-3xl p-12 sm:p-16 border border-stone-200 dark:border-slate-700 shadow-sm text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-stone-100 dark:bg-slate-800 text-[#0F382C] flex items-center justify-center mx-auto">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-extrabold text-stone-900">
              No conversations yet.
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto leading-relaxed">
              Start a conversation with a book seller to discuss a book or arrange a
              campus handover.
            </p>
            <div className="pt-2">
              <Link
                href="/books"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] text-amber-300 text-xs sm:text-sm font-bold shadow-xs"
              >
                <BookOpen className="w-4 h-4" />
                <span>Browse Books</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#17202B] rounded-3xl border border-stone-200 dark:border-slate-700 shadow-md overflow-hidden flex h-[calc(100vh-210px)] min-h-[540px]">
            {/* Left Sidebar: Real Conversation List */}
            <aside
              className={`w-full md:w-80 lg:w-96 border-r border-stone-200 dark:border-slate-700 flex flex-col shrink-0 bg-stone-50/40 dark:bg-[#121923] ${
                showMobileChat ? "hidden md:flex" : "flex"
              }`}
            >
              <div className="p-3.5 border-b border-stone-200 dark:border-slate-700 bg-white dark:bg-[#17202B]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search conversations..."
                    className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-[#0E141B] text-stone-900 dark:text-slate-100 focus:outline-none focus:border-[#0F382C]"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-stone-100 dark:divide-slate-800">
                {loading ? (
                  <div className="p-10 text-center space-y-2">
                    <Loader2 className="w-6 h-6 text-[#0F382C] animate-spin mx-auto" />
                    <p className="text-xs text-stone-500">Loading conversations...</p>
                  </div>
                ) : filteredConvs.length === 0 ? (
                  <div className="p-8 text-center space-y-2">
                    <MessageSquare className="w-7 h-7 text-stone-300 mx-auto" />
                    <p className="text-xs font-bold text-stone-700">
                      {conversations.length === 0
                        ? "No conversations yet."
                        : "No matching conversations"}
                    </p>
                  </div>
                ) : (
                  filteredConvs.map((conv) => {
                    const isSelected = String(conv._id) === String(selectedId);
                    const { other, roleLabel } = getOtherParticipant(conv, myUserId);
                    const msgs = Array.isArray(conv.messages) ? conv.messages : [];
                    const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : null;
                    const isLastMine =
                      String(lastMsg?.sender?._id || lastMsg?.sender || "") ===
                      String(myUserId);
                    const unread = Number(conv.unreadCount) || 0;

                    return (
                      <button
                        key={conv._id}
                        type="button"
                        onClick={() => handleSelectConv(conv._id)}
                        className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-amber-50/80 dark:bg-amber-500/10 border-l-4 border-l-amber-500"
                            : "hover:bg-stone-100/70 dark:hover:bg-slate-800/50 border-l-4 border-l-transparent bg-white dark:bg-[#17202B]"
                        }`}
                      >
                        {other?.avatar ? (
                          <img
                            src={other.avatar}
                            alt={other.name || "User"}
                            className="w-11 h-11 rounded-2xl object-cover border border-stone-200 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-2xl bg-[#0F382C]/10 text-[#0F382C] font-bold text-sm flex items-center justify-center shrink-0">
                            {(other?.name || "U").charAt(0).toUpperCase()}
                          </div>
                        )}

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-1 mb-0.5">
                            <span className="text-xs sm:text-sm font-bold text-stone-900 truncate">
                              {other?.name || "BookLoop Student"}
                            </span>
                            <span className="text-[10px] text-stone-400 shrink-0">
                              {formatMsgTime(lastMsg?.createdAt || conv.lastMessageAt)}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 mb-1">
                            <span
                              className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                                roleLabel === "Buyer"
                                  ? "bg-blue-100 text-blue-900"
                                  : "bg-emerald-100 text-emerald-900"
                              }`}
                            >
                              {roleLabel}
                            </span>
                            {(other?.department || other?.university) && (
                              <span className="text-[11px] text-stone-500 truncate">
                                {[other.department, other.university].filter(Boolean).join(" • ")}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center justify-between gap-2">
                            <p
                              className={`text-xs truncate ${
                                unread > 0
                                  ? "font-bold text-stone-900"
                                  : "text-stone-500"
                              }`}
                            >
                              {isLastMine && (
                                <span className="text-emerald-700 font-semibold mr-1">
                                  You:
                                </span>
                              )}
                              {lastMsg?.text || ""}
                            </p>

                            {unread > 0 && (
                              <span className="shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-amber-500 text-stone-950 font-black text-[10px] flex items-center justify-center">
                                {unread}
                              </span>
                            )}
                          </div>

                          {conv.book?.title && (
                            <div className="flex items-center gap-1 mt-1.5 text-[10px] text-amber-900 bg-amber-50/70 border border-amber-200/60 px-2 py-0.5 rounded-lg w-fit max-w-full">
                              <BookOpen className="w-3 h-3 text-amber-700 shrink-0" />
                              <span className="truncate font-semibold">
                                {conv.book.title}
                              </span>
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Right Pane: Active Real Conversation */}
            <main
              className={`flex-1 flex flex-col min-w-0 bg-[#FAF8F4] dark:bg-[#0E141B] ${
                !showMobileChat && !activeHeader ? "hidden md:flex" : "flex"
              }`}
            >
              {activeHeader ? (
                <>
                  {/* Chat Header */}
                  <header className="px-4 sm:px-6 py-3.5 bg-white dark:bg-[#17202B] border-b border-stone-200 dark:border-slate-700 flex items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => setShowMobileChat(false)}
                        className="md:hidden p-1.5 rounded-xl text-stone-600 hover:bg-stone-100 shrink-0 cursor-pointer"
                        aria-label="Back to conversations list"
                      >
                        <ArrowLeft className="w-5 h-5" />
                      </button>

                      {activeHeader.participant?.avatar ? (
                        <img
                          src={activeHeader.participant.avatar}
                          alt={activeHeader.participant.name || "Participant"}
                          className="w-10 h-10 rounded-2xl object-cover border border-stone-200 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-2xl bg-[#0F382C]/10 text-[#0F382C] font-bold text-sm flex items-center justify-center shrink-0">
                          {(activeHeader.participant?.name || "U").charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="font-extrabold text-stone-900 text-sm sm:text-base leading-none truncate">
                            {activeHeader.participant?.name || "BookLoop Student"}
                          </h2>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              activeHeader.roleLabel === "Buyer"
                                ? "bg-blue-100 text-blue-900"
                                : "bg-emerald-100 text-emerald-900"
                            }`}
                          >
                            {activeHeader.roleLabel}
                          </span>
                        </div>
                        {(activeHeader.participant?.department ||
                          activeHeader.participant?.university) && (
                          <p className="text-[11px] text-stone-500 truncate mt-0.5">
                            {[
                              activeHeader.participant.department,
                              activeHeader.participant.university,
                            ]
                              .filter(Boolean)
                              .join(" • ")}
                          </p>
                        )}
                      </div>
                    </div>

                    {activeHeader.book && (
                      <Link
                        href={`/books/${activeHeader.book._id || activeHeader.book.id}`}
                        className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-amber-50/90 border border-amber-200/90 shrink-0 hover:bg-amber-100/80 transition-colors"
                      >
                        <div className="w-7 h-9 rounded bg-stone-200 overflow-hidden shrink-0">
                          <img
                            src={resolveBookGallery(activeHeader.book).primary}
                            alt={activeHeader.book.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = BOOK_FALLBACK_IMAGE;
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-amber-950 truncate max-w-[160px]">
                            {activeHeader.book.title}
                          </p>
                          <p className="text-[10px] text-stone-600 font-semibold flex items-center gap-1">
                            <span>₹{activeHeader.book.price}</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </p>
                        </div>
                      </Link>
                    )}
                  </header>

                  {/* Messages Feed */}
                  <div
                    ref={listContainerRef}
                    className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4"
                  >
                    {!selectedConv || (selectedConv.messages || []).length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-2">
                        <MessageSquare className="w-8 h-8 text-stone-300" />
                        <p className="text-sm font-bold text-stone-800">
                          Message {activeHeader.participant?.name || "Seller"}
                        </p>
                        <p className="text-xs text-stone-500 max-w-sm">
                          Send your first message about{" "}
                          <strong>{activeHeader.book?.title}</strong> to begin a private
                          conversation.
                        </p>
                      </div>
                    ) : (
                      selectedConv.messages.map((msg) => {
                        const senderId = String(msg.sender?._id || msg.sender || "");
                        const isMe = senderId === String(myUserId);
                        const senderName = isMe
                          ? "You"
                          : activeHeader.participant?.name || "Student";

                        return (
                          <div
                            key={msg._id}
                            className={`flex flex-col ${
                              isMe ? "items-end" : "items-start"
                            }`}
                          >
                            <span className="text-[10px] font-bold text-stone-600 dark:text-slate-300 mb-1 px-1">
                              {senderName}
                            </span>
                            <div
                              className={`max-w-[85%] sm:max-w-[70%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-2xs ${
                                isMe
                                  ? "bg-[#0F382C] text-amber-50 rounded-br-xs"
                                  : "bg-white dark:bg-[#17202B] text-stone-900 dark:text-slate-100 border border-stone-200/90 dark:border-slate-700 rounded-bl-xs"
                              }`}
                            >
                              <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-stone-400 mt-1 px-1">
                              <span>{formatMsgTime(msg.createdAt)}</span>
                              {isMe && (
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
                  <footer className="p-3 sm:p-4 bg-white dark:bg-[#17202B] border-t border-stone-200 dark:border-slate-700 shrink-0 space-y-2">
                    {sendError && (
                      <p className="text-xs font-semibold text-rose-600 px-1">
                        {sendError}
                      </p>
                    )}

                    <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                      <input
                        ref={inputRef}
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder={`Write a message to ${
                          activeHeader.participant?.name || "participant"
                        }...`}
                        className="flex-1 px-4 py-2.5 sm:py-3 text-xs sm:text-sm rounded-2xl border border-stone-200 dark:border-slate-700 bg-stone-50 dark:bg-[#0E141B] text-stone-900 dark:text-slate-100 focus:outline-none focus:border-[#0F382C]"
                      />
                      <button
                        type="submit"
                        disabled={!inputText.trim() || sending}
                        className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-[#0F382C] hover:bg-[#144838] disabled:bg-stone-200 disabled:text-stone-400 text-amber-300 font-bold text-xs sm:text-sm transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        {sending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        <span className="hidden sm:inline">
                          {sending ? "Sending..." : "Send"}
                        </span>
                      </button>
                    </form>
                  </footer>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-3">
                  <MessageSquare className="w-10 h-10 text-stone-300" />
                  <h3 className="text-base font-bold text-stone-900">
                    Select a conversation
                  </h3>
                  <p className="text-xs text-stone-500 max-w-sm">
                    Choose an active conversation on the left to view your message
                    history.
                  </p>
                </div>
              )}
            </main>
          </div>
        )}

        {/* Campus Handover Reminder */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#17202B] border border-stone-200 dark:border-slate-700 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-stone-900">
                Safe Campus Meetup Points
              </h4>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Meet in public campus locations such as library entrances or main cafeterias.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#17202B] border border-stone-200 dark:border-slate-700 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-stone-900">
                Private Participant-Only Messaging
              </h4>
              <p className="text-[11px] text-stone-500 mt-0.5">
                Messages are stored securely in MongoDB and visible only to participants.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-8 text-stone-500 font-semibold text-sm">
          Loading messages...
        </div>
      }
    >
      <MessagesContent />
    </Suspense>
  );
}
