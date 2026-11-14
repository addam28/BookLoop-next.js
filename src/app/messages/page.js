"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  MessageSquare,
  Send,
  Search,
  ArrowLeft,
  CheckCheck,
  BookOpen,
  Clock,
  Smile,
  Paperclip,
  Phone,
  MoreVertical,
  Circle,
  ChevronRight,
  BookMarked,
  Star,
  MapPin,
  Info,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

// ─────────────────────────────────────────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────────────────────────────────────────
const SEED_CONVERSATIONS = [
  {
    id: "conv-1",
    user: {
      name: "Sneha Patel",
      dept: "IT 3rd Year",
      college: "NIT Surat",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120",
      online: true,
    },
    book: {
      title: "Introduction to Algorithms (CLRS)",
      price: 650,
      condition: "Like New",
    },
    unread: 1,
    messages: [
      {
        id: "m1",
        from: "Sneha Patel",
        text: "Hi! Is the CLRS book still available?",
        time: "10:15 AM",
        date: "Today",
      },
      {
        id: "m2",
        from: "me",
        text: "Yes it is! Condition is Like New — barely used, all pages intact.",
        time: "10:18 AM",
        date: "Today",
      },
      {
        id: "m3",
        from: "Sneha Patel",
        text: "Great! Can we meet at the central library tomorrow at 3 PM?",
        time: "10:20 AM",
        date: "Today",
      },
    ],
  },
  {
    id: "conv-2",
    user: {
      name: "Rohan Verma",
      dept: "Mech 2nd Year",
      college: "IIT Roorkee",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120",
      online: false,
    },
    book: {
      title: "Clean Code: Agile Craftsmanship",
      price: 499,
      condition: "Good",
    },
    unread: 0,
    messages: [
      {
        id: "m4",
        from: "me",
        text: "Hey Rohan, I have Clean Code by Robert C. Martin. Interested?",
        time: "5:00 PM",
        date: "Yesterday",
      },
      {
        id: "m5",
        from: "Rohan Verma",
        text: "Thanks for the book! It was in excellent condition. Really appreciate it 🙏",
        time: "5:05 PM",
        date: "Yesterday",
      },
      {
        id: "m6",
        from: "me",
        text: "Glad you liked it! Happy reading and all the best for exams! 📚",
        time: "5:08 PM",
        date: "Yesterday",
      },
    ],
  },
  {
    id: "conv-3",
    user: {
      name: "Kartik Joshi",
      dept: "ECE 2nd Year",
      college: "BITS Pilani",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120",
      online: true,
    },
    book: {
      title: "Python Crash Course",
      price: 320,
      condition: "Acceptable",
    },
    unread: 2,
    messages: [
      {
        id: "m7",
        from: "Kartik Joshi",
        text: "Hey! What's your best price for Python Crash Course?",
        time: "2:30 PM",
        date: "2 days ago",
      },
      {
        id: "m8",
        from: "Kartik Joshi",
        text: "Also, is it the 2nd edition or 3rd?",
        time: "2:31 PM",
        date: "2 days ago",
      },
    ],
  },
  {
    id: "conv-4",
    user: {
      name: "Priya Nair",
      dept: "CSE Final Year",
      college: "VIT Vellore",
      avatar:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120",
      online: false,
    },
    book: {
      title: "Design Patterns: GoF",
      price: 580,
      condition: "Like New",
    },
    unread: 0,
    messages: [
      {
        id: "m9",
        from: "Priya Nair",
        text: "Hi, I saw your listing for Design Patterns. Can you share more photos?",
        time: "11:00 AM",
        date: "3 days ago",
      },
      {
        id: "m10",
        from: "me",
        text: "Sure Priya! All pages are clean, no highlights or dog-ears. I'll share photos on WhatsApp.",
        time: "11:15 AM",
        date: "3 days ago",
      },
      {
        id: "m11",
        from: "Priya Nair",
        text: "Perfect! Let's meet at the food court on Saturday. Deal at ₹580?",
        time: "11:30 AM",
        date: "3 days ago",
      },
      {
        id: "m12",
        from: "me",
        text: "Done! See you Saturday at the food court 🤝",
        time: "11:32 AM",
        date: "3 days ago",
      },
    ],
  },
];

const STORAGE_KEY = "bookloop_messages";

// ─────────────────────────────────────────────────────────────────────────────
// HELPER: format time nicely
// ─────────────────────────────────────────────────────────────────────────────
function getNow() {
  return new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function MessagesPage() {
  const { currentUser } = useBookContext();

  // Conversations state
  const [conversations, setConversations] = useState(SEED_CONVERSATIONS);
  const [selectedId, setSelectedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [inputText, setInputText] = useState("");
  const [showMobileChat, setShowMobileChat] = useState(false); // mobile: list vs chat toggle

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setConversations(parsed);
        }
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_CONVERSATIONS));
      }
    } catch {
      // fall back to seed data
    }
  }, []);

  // Persist to localStorage whenever conversations change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {}
  }, [conversations]);

  // Scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedId, conversations]);

  // Selected conversation object
  const selectedConv = conversations.find((c) => c.id === selectedId);

  // Filtered conversations
  const filteredConvs = conversations.filter((c) => {
    const q = searchQuery.toLowerCase();
    return (
      c.user.name.toLowerCase().includes(q) ||
      c.book.title.toLowerCase().includes(q) ||
      c.user.college.toLowerCase().includes(q)
    );
  });

  // Open a conversation (mark as read)
  const openConversation = useCallback((convId) => {
    setSelectedId(convId);
    setShowMobileChat(true);
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, unread: 0 } : c))
    );
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  // Send a message
  const sendMessage = (e) => {
    e.preventDefault();
    const text = inputText.trim();
    if (!text || !selectedId) return;

    const newMsg = {
      id: `m-${Date.now()}`,
      from: "me",
      text,
      time: getNow(),
      date: "Today",
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === selectedId
          ? { ...c, messages: [...c.messages, newMsg] }
          : c
      )
    );
    setInputText("");
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  // Total unread count
  const totalUnread = conversations.reduce((sum, c) => sum + (c.unread || 0), 0);

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER: Conversation List Item
  // ─────────────────────────────────────────────────────────────────────────
  const ConvItem = ({ conv }) => {
    const isSelected = conv.id === selectedId;
    const lastMsg = conv.messages[conv.messages.length - 1];
    const isLastFromMe = lastMsg?.from === "me";

    return (
      <button
        type="button"
        onClick={() => openConversation(conv.id)}
        className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-all duration-150 border-b border-stone-100 last:border-0 hover:bg-stone-50 ${
          isSelected ? "bg-amber-50/80 border-l-4 border-l-amber-500" : "border-l-4 border-l-transparent"
        }`}
      >
        {/* Avatar with online dot */}
        <div className="relative shrink-0 mt-0.5">
          <img
            src={conv.user.avatar}
            alt={conv.user.name}
            className="w-11 h-11 rounded-full object-cover ring-2 ring-stone-200"
          />
          {conv.user.online && (
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-white" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1 mb-0.5">
            <span
              className={`text-sm font-bold truncate ${
                isSelected ? "text-[#0F382C]" : "text-stone-900"
              }`}
            >
              {conv.user.name}
            </span>
            <span className="text-[10px] text-stone-400 shrink-0">{lastMsg?.date}</span>
          </div>

          <p className="text-[11px] text-stone-500 truncate mb-1">{conv.user.dept} • {conv.user.college}</p>

          <div className="flex items-center justify-between gap-2">
            <p className={`text-xs truncate ${conv.unread > 0 ? "font-semibold text-stone-800" : "text-stone-500"}`}>
              {isLastFromMe && (
                <span className="inline text-[#0F382C] mr-1">
                  <CheckCheck className="w-3 h-3 inline" />
                </span>
              )}
              {lastMsg?.text}
            </p>
            {conv.unread > 0 && (
              <span className="shrink-0 w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-black flex items-center justify-center shadow-sm">
                {conv.unread}
              </span>
            )}
          </div>

          {/* Book chip */}
          <div className="flex items-center gap-1 mt-1.5">
            <BookOpen className="w-3 h-3 text-stone-400 shrink-0" />
            <span className="text-[10px] text-stone-400 truncate">{conv.book.title}</span>
          </div>
        </div>
      </button>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER: Chat Bubble
  // ─────────────────────────────────────────────────────────────────────────
  const ChatBubble = ({ msg, isMe }) => (
    <div className={`flex items-end gap-2 ${isMe ? "flex-row-reverse" : "flex-row"}`}>
      {!isMe && selectedConv && (
        <img
          src={selectedConv.user.avatar}
          alt={selectedConv.user.name}
          className="w-7 h-7 rounded-full object-cover shrink-0 mb-1"
        />
      )}
      <div className={`max-w-[75%] sm:max-w-[65%] space-y-1`}>
        <div
          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-xs ${
            isMe
              ? "bg-[#0F382C] text-amber-100 rounded-br-sm"
              : "bg-white border border-stone-200 text-stone-800 rounded-bl-sm"
          }`}
        >
          {msg.text}
        </div>
        <div className={`flex items-center gap-1 ${isMe ? "justify-end" : "justify-start"}`}>
          <span className="text-[10px] text-stone-400">{msg.time}</span>
          {isMe && <CheckCheck className="w-3 h-3 text-emerald-600" />}
        </div>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER: Empty / No Conversation Selected state
  // ─────────────────────────────────────────────────────────────────────────
  const EmptyState = () => (
    <div className="flex-1 flex flex-col items-center justify-center gap-5 px-8 text-center">
      <div className="w-20 h-20 rounded-3xl bg-stone-100 border border-stone-200 flex items-center justify-center">
        <MessageSquare className="w-9 h-9 text-stone-300" />
      </div>
      <div>
        <h3 className="text-base font-bold text-stone-800 mb-1">No conversation selected</h3>
        <p className="text-xs text-stone-500 max-w-xs leading-relaxed">
          Choose a conversation from the left panel to start chatting about a book deal.
        </p>
      </div>
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 max-w-xs text-left space-y-1.5">
        <p className="font-bold text-amber-800 flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5" /> Campus Meetup Tip
        </p>
        <p className="text-stone-600 leading-relaxed">
          Always confirm the meetup location via chat before heading out. Popular spots: Library entrance, Main canteen, or department notice board area.
        </p>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────
  // MAIN RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#FAF8F4]">
      {/* Page Header */}
      <div className="bg-white border-b border-stone-200 px-4 sm:px-6 lg:px-8 py-4 sticky top-16 z-20 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#0F382C] flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-amber-500" />
              Messages
              {totalUnread > 0 && (
                <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-amber-500 text-white animate-pulse">
                  {totalUnread} new
                </span>
              )}
            </h1>
            <p className="text-xs text-stone-500 mt-0.5">
              Chat with buyers &amp; sellers to arrange campus book handovers
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold">
              <Circle className="w-2.5 h-2.5 fill-emerald-500 text-emerald-500" />
              {currentUser?.name || "Aarav Sharma"}
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white rounded-3xl border border-stone-200 shadow-md overflow-hidden flex h-[calc(100vh-220px)] min-h-[500px]">

          {/* ================================================================
              LEFT SIDEBAR: Conversation List
             ================================================================ */}
          <div
            className={`w-full md:w-80 lg:w-96 border-r border-stone-200 flex flex-col shrink-0 ${
              showMobileChat ? "hidden md:flex" : "flex"
            }`}
          >
            {/* Search bar */}
            <div className="p-4 border-b border-stone-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, book or college..."
                  className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Conversations list */}
            <div className="flex-1 overflow-y-auto">
              {filteredConvs.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <MessageSquare className="w-10 h-10 text-stone-200 mx-auto" />
                  <p className="text-xs text-stone-500">No conversations found</p>
                </div>
              ) : (
                filteredConvs.map((conv) => <ConvItem key={conv.id} conv={conv} />)
              )}
            </div>

            {/* Footer hint */}
            <div className="p-3 border-t border-stone-100 bg-stone-50/60">
              <p className="text-[10px] text-stone-400 text-center">
                {conversations.length} conversations • Messages stored locally
              </p>
            </div>
          </div>

          {/* ================================================================
              RIGHT PANEL: Chat Window
             ================================================================ */}
          <div
            className={`flex-1 flex flex-col min-w-0 ${
              !showMobileChat && !selectedId ? "hidden md:flex" : "flex"
            }`}
          >
            {selectedConv ? (
              <>
                {/* Chat Header */}
                <div className="px-4 sm:px-6 py-4 border-b border-stone-200 flex items-center gap-3 bg-white shadow-xs">
                  {/* Mobile back button */}
                  <button
                    type="button"
                    onClick={() => { setShowMobileChat(false); setSelectedId(null); }}
                    className="md:hidden p-1.5 rounded-xl text-stone-600 hover:bg-stone-100 transition-colors shrink-0"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>

                  {/* Avatar */}
                  <div className="relative shrink-0">
                    <img
                      src={selectedConv.user.avatar}
                      alt={selectedConv.user.name}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-stone-200"
                    />
                    {selectedConv.user.online && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white" />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-bold text-stone-900 text-sm">{selectedConv.user.name}</h2>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                          selectedConv.user.online
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-100 text-stone-600"
                        }`}
                      >
                        {selectedConv.user.online ? "Online" : "Offline"}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 truncate">
                      {selectedConv.user.dept} • {selectedConv.user.college}
                    </p>
                  </div>

                  {/* Book being discussed */}
                  <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 shrink-0">
                    <BookMarked className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <div className="text-left">
                      <p className="text-[10px] font-bold text-amber-900 leading-tight max-w-[140px] truncate">
                        {selectedConv.book.title}
                      </p>
                      <p className="text-[10px] text-stone-500">
                        ₹{selectedConv.book.price} • {selectedConv.book.condition}
                      </p>
                    </div>
                  </div>

                  {/* Action icons */}
                  <div className="hidden sm:flex items-center gap-1 ml-2">
                    <button
                      type="button"
                      title="More options"
                      className="p-2 rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Book deal info banner */}
                <div className="px-4 sm:px-6 py-2.5 border-b border-stone-100 bg-stone-50/60 flex items-center gap-2 text-xs text-stone-600">
                  <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>
                    Agree on a campus meetup spot in chat. Preferred: Library, Canteen, or your dept corridor.
                  </span>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4 bg-[#FAF8F4]">
                  {/* Group messages by date */}
                  {(() => {
                    let lastDate = null;
                    return selectedConv.messages.map((msg) => {
                      const isMe = msg.from === "me";
                      const showDateBadge = msg.date !== lastDate;
                      lastDate = msg.date;
                      return (
                        <React.Fragment key={msg.id}>
                          {showDateBadge && (
                            <div className="flex items-center justify-center">
                              <span className="text-[10px] font-semibold text-stone-500 bg-stone-200/70 px-3 py-1 rounded-full">
                                {msg.date}
                              </span>
                            </div>
                          )}
                          <ChatBubble msg={msg} isMe={isMe} />
                        </React.Fragment>
                      );
                    });
                  })()}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input Area */}
                <div className="px-4 sm:px-6 py-4 border-t border-stone-200 bg-white">
                  <form onSubmit={sendMessage} className="flex items-center gap-2">
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={`Message ${selectedConv.user.name}...`}
                      className="flex-1 px-4 py-3 text-sm rounded-2xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white transition-all"
                    />
                    <button
                      type="submit"
                      disabled={!inputText.trim()}
                      className="p-3 rounded-2xl bg-[#0F382C] hover:bg-[#154b3a] disabled:bg-stone-300 disabled:cursor-not-allowed text-amber-300 disabled:text-stone-400 transition-all shadow flex items-center justify-center shrink-0"
                      title="Send message"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                  <p className="text-[10px] text-stone-400 text-center mt-2">
                    Messages are saved locally on your device. For real-time chat, exchange WhatsApp/phone numbers directly.
                  </p>
                </div>
              </>
            ) : (
              <EmptyState />
            )}
          </div>
        </div>

        {/* Bottom Tips */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: MapPin,
              color: "amber",
              title: "Safe Campus Meetups",
              desc: "Always meet in well-lit public campus areas — library, canteen, or administrative block.",
            },
            {
              icon: Star,
              color: "emerald",
              title: "Inspect Before Paying",
              desc: "Check the book's condition against the listing before handing over cash or UPI.",
            },
            {
              icon: BookOpen,
              color: "blue",
              title: "Exchange Deals",
              desc: "Agree on the exchange books first via chat and confirm condition before the swap meetup.",
            },
          ].map(({ icon: Icon, color, title, desc }) => (
            <div
              key={title}
              className={`flex items-start gap-3 p-4 rounded-2xl border bg-white shadow-xs text-xs ${
                color === "amber"
                  ? "border-amber-200 bg-amber-50/40"
                  : color === "emerald"
                  ? "border-emerald-200 bg-emerald-50/40"
                  : "border-blue-200 bg-blue-50/40"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  color === "amber"
                    ? "bg-amber-100 text-amber-700"
                    : color === "emerald"
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-stone-800 mb-0.5">{title}</p>
                <p className="text-stone-500 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
