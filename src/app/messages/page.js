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
  Clock,
  Circle,
  MoreVertical,
  BookMarked,
  MapPin,
  Info,
  RotateCcw,
  Sparkles,
  Phone,
  ShieldCheck,
  Tag,
  User,
  ShoppingBag,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import { BOOK_FALLBACK_IMAGE } from "@/lib/bookImages";

// ─────────────────────────────────────────────────────────────────────────────
// SEED CONVERSATIONS
// ─────────────────────────────────────────────────────────────────────────────
const SEED_CONVERSATIONS = [
  {
    id: "conv-1",
    user: {
      name: "Sneha Patel",
      role: "Buyer", // Explicitly indicates whether this person is buyer or seller
      dept: "IT 3rd Year",
      college: "NIT Surat",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120",
      online: true,
      phone: "+91 98765 12340",
    },
    book: {
      title: "Introduction to Algorithms (CLRS)",
      price: 650,
      condition: "Like New",
      coverImage:
        "https://covers.openlibrary.org/b/isbn/9780262033848-L.jpg",
    },
    unread: 1,
    messages: [
      {
        id: "m1",
        senderRole: "Buyer",
        senderName: "Sneha Patel",
        text: "Hi Aarav! Is your CLRS Algorithms textbook still available for purchase?",
        time: "10:15 AM",
        date: "Today",
      },
      {
        id: "m2",
        senderRole: "Seller",
        senderName: "You",
        text: "Yes Sneha, it is available! Condition is Like New with zero pencil marks and all appendix pages intact.",
        time: "10:18 AM",
        date: "Today",
      },
      {
        id: "m3",
        senderRole: "Buyer",
        senderName: "Sneha Patel",
        text: "Awesome! Can we meet at the Central Library Lawn tomorrow around 3:00 PM for the handover?",
        time: "10:20 AM",
        date: "Today",
      },
    ],
  },
  {
    id: "conv-2",
    user: {
      name: "Rohan Verma",
      role: "Buyer",
      dept: "Mech 2nd Year",
      college: "IIT Roorkee",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120",
      online: false,
      phone: "+91 98111 23456",
    },
    book: {
      title: "Clean Code: Agile Software Craftsmanship",
      price: 499,
      condition: "Good",
      coverImage:
        "https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg",
    },
    unread: 0,
    messages: [
      {
        id: "m4",
        senderRole: "Seller",
        senderName: "You",
        text: "Hey Rohan, sent over the meetup location for Clean Code.",
        time: "Yesterday 4:45 PM",
        date: "Yesterday",
      },
      {
        id: "m5",
        senderRole: "Buyer",
        senderName: "Rohan Verma",
        text: "Thanks for the deal yesterday! The book was in excellent condition. Really helped for my campus placement prep 🙏",
        time: "Yesterday 5:05 PM",
        date: "Yesterday",
      },
      {
        id: "m6",
        senderRole: "Seller",
        senderName: "You",
        text: "Glad to help! Happy coding and best of luck with your interviews! 📚",
        time: "Yesterday 5:10 PM",
        date: "Yesterday",
      },
    ],
  },
  {
    id: "conv-3",
    user: {
      name: "Prof. Arvind Sen (Seller)",
      role: "Seller",
      dept: "CS Faculty & Research",
      college: "Delhi Technological University",
      avatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=120",
      online: true,
      phone: "+91 99000 88776",
    },
    book: {
      title: "Python Crash Course: Hands-on Project Guide",
      price: 340,
      condition: "Acceptable",
      coverImage:
        "https://covers.openlibrary.org/b/isbn/9781718502703-L.jpg",
    },
    unread: 2,
    messages: [
      {
        id: "m7",
        senderRole: "Seller",
        senderName: "Prof. Arvind Sen",
        text: "Hello Aarav! I saw your inquiry regarding the Python Crash Course reference copy.",
        time: "11:30 AM",
        date: "2 days ago",
      },
      {
        id: "m8",
        senderRole: "Seller",
        senderName: "Prof. Arvind Sen",
        text: "You can collect it from CS Lab 3 during office hours (2 PM - 4 PM). Price is ₹340 via UPI or cash.",
        time: "11:32 AM",
        date: "2 days ago",
      },
    ],
  },
  {
    id: "conv-4",
    user: {
      name: "Priya Nair",
      role: "Buyer",
      dept: "ECE Final Year",
      college: "BITS Pilani",
      avatar:
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120",
      online: false,
      phone: "+91 97777 55443",
    },
    book: {
      title: "Operating System Concepts (Silberschatz)",
      price: 520,
      condition: "Like New",
      coverImage:
        "https://images.unsplash.com/photo-1642952469120-eed4b65104be?auto=format&fit=crop&q=80&w=700",
    },
    unread: 0,
    messages: [
      {
        id: "m9",
        senderRole: "Buyer",
        senderName: "Priya Nair",
        text: "Hi! Would you be open to exchanging your OS Dinosaur book for Computer Networks (Tanenbaum)?",
        time: "3 days ago",
        date: "3 days ago",
      },
      {
        id: "m10",
        senderRole: "Seller",
        senderName: "You",
        text: "Yes, absolutely! Tanenbaum Networks is on my semester wishlist. Let's arrange a book swap meetup.",
        time: "3 days ago",
        date: "3 days ago",
      },
      {
        id: "m11",
        senderRole: "Buyer",
        senderName: "Priya Nair",
        text: "Great! Let's swap at the campus North Canteen table #2 this Thursday. 🤝",
        time: "3 days ago",
        date: "3 days ago",
      },
    ],
  },
];

const STORAGE_KEY = "bookloop_messages";

function getFormattedTime() {
  return new Date().toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENT: MessagesContent
// ─────────────────────────────────────────────────────────────────────────────
function MessagesContent() {
  const searchParams = useSearchParams();
  const convIdQuery = searchParams.get("convId");
  const { currentUser, conversations: contextConversations } = useBookContext();

  const [conversations, setConversations] = useState(SEED_CONVERSATIONS);
  const [selectedId, setSelectedId] = useState(convIdQuery || "conv-1");
  const [searchQuery, setSearchQuery] = useState("");
  const [inputText, setInputText] = useState("");
  const [showMobileChat, setShowMobileChat] = useState(Boolean(convIdQuery));
  const [isTypingSimulated, setIsTypingSimulated] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Sync with contextConversations or load from localStorage on mount
  useEffect(() => {
    if (contextConversations && contextConversations.length > 0) {
      setConversations(contextConversations);
      if (convIdQuery && contextConversations.some((c) => c.id === convIdQuery)) {
        setSelectedId(convIdQuery);
        setShowMobileChat(true);
      }
      return;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setConversations(parsed);
          if (convIdQuery && parsed.some((c) => c.id === convIdQuery)) {
            setSelectedId(convIdQuery);
            setShowMobileChat(true);
          } else {
            setSelectedId(parsed[0].id);
          }
        } else {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_CONVERSATIONS));
        }
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_CONVERSATIONS));
      }
    } catch (err) {
      console.warn("Could not load messages from localStorage:", err);
    }
  }, [contextConversations, convIdQuery]);

  // Save conversations to localStorage on update
  const saveConversations = (updated) => {
    setConversations(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.warn("Could not save messages to localStorage:", err);
    }
  };

  // Auto-scroll to bottom of message stream
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedId, conversations, isTypingSimulated]);

  // Selected conversation
  const selectedConv = conversations.find((c) => c.id === selectedId);

  // Filter conversations
  const filteredConvs = conversations.filter((c) => {
    const q = searchQuery.toLowerCase();
    return (
      c.user.name.toLowerCase().includes(q) ||
      c.book.title.toLowerCase().includes(q) ||
      c.user.role.toLowerCase().includes(q) ||
      c.user.college.toLowerCase().includes(q)
    );
  });

  // Open conversation & mark as read
  const handleSelectConv = (convId) => {
    setSelectedId(convId);
    setShowMobileChat(true);

    const updated = conversations.map((c) =>
      c.id === convId ? { ...c, unread: 0 } : c
    );
    saveConversations(updated);

    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  // Reset to demo conversations
  const handleResetDemo = () => {
    saveConversations(SEED_CONVERSATIONS);
    setSelectedId("conv-1");
  };

  // Send message
  const handleSendMessage = (e) => {
    e?.preventDefault();
    const text = inputText.trim();
    if (!text || !selectedConv) return;

    const myRole = selectedConv.user.role === "Buyer" ? "Seller" : "Buyer";

    const newMsg = {
      id: `m-${Date.now()}`,
      senderRole: myRole,
      senderName: "You",
      text,
      time: getFormattedTime(),
      date: "Today",
    };

    const updated = conversations.map((c) => {
      if (c.id === selectedId) {
        return {
          ...c,
          messages: [...c.messages, newMsg],
        };
      }
      return c;
    });

    saveConversations(updated);
    setInputText("");

    // Simulate smart automated response after 1.5 seconds for demo experience
    if (selectedConv) {
      setIsTypingSimulated(true);
      setTimeout(() => {
        setIsTypingSimulated(false);
        const autoReply = {
          id: `m-${Date.now() + 1}`,
          senderRole: selectedConv.user.role,
          senderName: selectedConv.user.name,
          text: `Got it! Looking forward to meeting you at campus for "${selectedConv.book.title}". I'll have the book ready!`,
          time: getFormattedTime(),
          date: "Today",
        };

        const withReply = updated.map((c) => {
          if (c.id === selectedId) {
            return {
              ...c,
              messages: [...c.messages, autoReply],
            };
          }
          return c;
        });

        saveConversations(withReply);
      }, 1600);
    }
  };

  // Quick reply chip helper
  const sendQuickReply = (text) => {
    setInputText(text);
  };

  // Total unread messages count
  const totalUnreadCount = conversations.reduce(
    (sum, c) => sum + (c.unread || 0),
    0
  );

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex flex-col">
      {/* ───────────────────────────────────────────────────────────────────
          Top Sub-Header Bar
         ─────────────────────────────────────────────────────────────────── */}
      <div className="bg-white border-b border-stone-200/90 py-3.5 px-4 sm:px-6 lg:px-8 sticky top-16 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0F382C] text-amber-300 flex items-center justify-center shadow-xs">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-[#0F382C] flex items-center gap-2 leading-tight">
                <span>Campus Messages &amp; Chat</span>
                {totalUnreadCount > 0 && (
                  <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-amber-500 text-white shadow-2xs animate-pulse">
                    {totalUnreadCount} Unread
                  </span>
                )}
              </h1>
              <p className="text-[11px] sm:text-xs text-stone-500">
                Direct buyer-to-seller communication for textbook sales &amp; handovers
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Reset Demo button for examiner / student demo */}
            <button
              type="button"
              onClick={handleResetDemo}
              title="Reset conversations to initial demo state"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-stone-200 text-stone-600 hover:text-stone-900 hover:bg-stone-100 text-xs font-semibold transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-stone-500" />
              <span>Reset Demo Chats</span>
            </button>

            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold">
              <Circle className="w-2.5 h-2.5 fill-emerald-600 text-emerald-600" />
              <span>{currentUser?.name || "Aarav Sharma"} (Logged in)</span>
            </div>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────────────
          MAIN TWO-COLUMN MESSAGING LAYOUT
         ─────────────────────────────────────────────────────────────────── */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="bg-white rounded-3xl border border-stone-200 shadow-md overflow-hidden flex h-[calc(100vh-200px)] min-h-[560px]">
          {/* ================================================================
              LEFT SIDEBAR: CONVERSATION LIST
             ================================================================ */}
          <aside
            className={`w-full md:w-80 lg:w-96 border-r border-stone-200 flex flex-col shrink-0 bg-stone-50/40 ${
              showMobileChat ? "hidden md:flex" : "flex"
            }`}
          >
            {/* Search Bar */}
            <div className="p-3.5 border-b border-stone-200 bg-white">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search buyer, seller, or book..."
                  className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white transition-all"
                />
              </div>
            </div>

            {/* Conversation Items List */}
            <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
              {filteredConvs.length === 0 ? (
                <div className="p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-stone-700 text-xs">
                    No matching conversations
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    Try searching for another student name or textbook title.
                  </p>
                </div>
              ) : (
                filteredConvs.map((conv) => {
                  const isSelected = conv.id === selectedId;
                  const lastMessage =
                    conv.messages[conv.messages.length - 1];
                  const isLastFromMe = lastMessage?.senderName === "You";

                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => handleSelectConv(conv.id)}
                      className={`w-full text-left p-3.5 flex items-start gap-3 transition-all duration-150 relative ${
                        isSelected
                          ? "bg-amber-50/80 border-l-4 border-l-amber-500 shadow-2xs"
                          : "hover:bg-stone-100/70 border-l-4 border-l-transparent bg-white"
                      }`}
                    >
                      {/* Avatar with Online Status */}
                      <div className="relative shrink-0 mt-0.5">
                        <img
                          src={conv.user.avatar}
                          alt={conv.user.name}
                          className="w-11 h-11 rounded-2xl object-cover ring-2 ring-stone-200"
                        />
                        {conv.user.online && (
                          <span
                            className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full ring-2 ring-white"
                            title="Online on campus"
                          />
                        )}
                      </div>

                      {/* Content Info */}
                      <div className="flex-1 min-w-0">
                        {/* Name + Timestamp */}
                        <div className="flex items-center justify-between gap-1 mb-0.5">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              className={`text-xs sm:text-sm font-bold truncate ${
                                isSelected ? "text-[#0F382C]" : "text-stone-900"
                              }`}
                            >
                              {conv.user.name}
                            </span>
                          </div>
                          <span className="text-[10px] text-stone-400 shrink-0 font-medium">
                            {lastMessage?.time || "Recently"}
                          </span>
                        </div>

                        {/* Role Badge (Buyer / Seller) + College */}
                        <div className="flex items-center gap-1.5 mb-1">
                          <span
                            className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded-md ${
                              conv.user.role === "Buyer"
                                ? "bg-blue-100 text-blue-900"
                                : "bg-emerald-100 text-emerald-900"
                            }`}
                          >
                            {conv.user.role}
                          </span>
                          <span className="text-[11px] text-stone-500 truncate">
                            {conv.user.dept}
                          </span>
                        </div>

                        {/* Last Message Preview + Unread Count */}
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`text-xs truncate ${
                              conv.unread > 0
                                ? "font-bold text-stone-900"
                                : "text-stone-500"
                            }`}
                          >
                            {isLastFromMe && (
                              <span className="text-emerald-700 font-semibold mr-1">
                                You:
                              </span>
                            )}
                            {lastMessage?.text || "No messages yet"}
                          </p>

                          {conv.unread > 0 && (
                            <span className="shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-amber-500 text-stone-950 font-black text-[10px] flex items-center justify-center shadow-xs">
                              {conv.unread}
                            </span>
                          )}
                        </div>

                        {/* Book Tag */}
                        <div className="flex items-center gap-1 mt-1.5 text-[10px] text-amber-900 bg-amber-50/70 border border-amber-200/60 px-2 py-0.5 rounded-lg w-fit max-w-full">
                          <BookOpen className="w-3 h-3 text-amber-700 shrink-0" />
                          <span className="truncate font-semibold">
                            {conv.book.title} (₹{conv.book.price})
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Bottom Counter Bar */}
            <div className="p-3 bg-stone-100/70 border-t border-stone-200 text-center">
              <span className="text-[11px] text-stone-500">
                {conversations.length} Active Conversations • Stored Locally
              </span>
            </div>
          </aside>

          {/* ================================================================
              RIGHT SECTION: CHAT WINDOW
             ================================================================ */}
          <main
            className={`flex-1 flex flex-col min-w-0 bg-[#FAF8F4] ${
              !showMobileChat && !selectedConv ? "hidden md:flex" : "flex"
            }`}
          >
            {selectedConv ? (
              <>
                {/* 1. CHAT HEADER */}
                <header className="px-4 sm:px-6 py-3.5 bg-white border-b border-stone-200 flex items-center justify-between gap-3 shadow-2xs shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    {/* Mobile Back Button */}
                    <button
                      type="button"
                      onClick={() => setShowMobileChat(false)}
                      className="md:hidden p-1.5 rounded-xl text-stone-600 hover:bg-stone-100 transition-colors shrink-0"
                      aria-label="Back to conversations list"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>

                    {/* Selected User Avatar */}
                    <div className="relative shrink-0">
                      <img
                        src={selectedConv.user.avatar}
                        alt={selectedConv.user.name}
                        className="w-10 h-10 rounded-2xl object-cover ring-2 ring-stone-200"
                      />
                      {selectedConv.user.online && (
                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full ring-2 ring-white" />
                      )}
                    </div>

                    {/* User Name & Details */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="font-extrabold text-stone-900 text-sm sm:text-base leading-none truncate">
                          {selectedConv.user.name}
                        </h2>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            selectedConv.user.role === "Buyer"
                              ? "bg-blue-100 text-blue-900"
                              : "bg-emerald-100 text-emerald-900"
                          }`}
                        >
                          {selectedConv.user.role}
                        </span>
                        {selectedConv.user.online ? (
                          <span className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
                            <Circle className="w-2 h-2 fill-emerald-500 text-emerald-500" />
                            Online
                          </span>
                        ) : (
                          <span className="text-[10px] text-stone-400">
                            Offline
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-stone-500 truncate mt-0.5">
                        {selectedConv.user.dept} • {selectedConv.user.college}
                      </p>
                    </div>
                  </div>

                  {/* Book Card Preview Chip in Header */}
                  <div className="flex items-center gap-2">
                    <div className="hidden sm:flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-amber-50 border border-amber-200/90 text-left shrink-0">
                      <div className="w-7 h-9 rounded bg-stone-200 overflow-hidden shrink-0">
                        <img
                          src={selectedConv.book.coverImage}
                          alt={selectedConv.book.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = BOOK_FALLBACK_IMAGE;
                          }}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-amber-950 truncate max-w-[160px]">
                          {selectedConv.book.title}
                        </p>
                        <p className="text-[10px] text-stone-600 font-semibold">
                          ₹{selectedConv.book.price} •{" "}
                          <span className="text-amber-800">
                            {selectedConv.book.condition}
                          </span>
                        </p>
                      </div>
                    </div>

                    <Link
                      href="/books"
                      className="p-2 rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors shrink-0"
                      title="View all books"
                    >
                      <ShoppingBag className="w-4 h-4" />
                    </Link>
                  </div>
                </header>

                {/* Handover Notice Banner */}
                <div className="px-4 sm:px-6 py-2 bg-amber-100/60 border-b border-amber-200/70 text-xs text-amber-950 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 truncate">
                    <MapPin className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span className="truncate">
                      <strong>Campus Handover Guideline:</strong> Agree on a safe, public campus landmark (e.g. Central Library or Canteen).
                    </span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded shrink-0">
                    P2P Deal
                  </span>
                </div>

                {/* 2. MESSAGE HISTORY (CHAT BUBBLES) */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                  {selectedConv.messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2">
                      <MessageSquare className="w-8 h-8 text-stone-300" />
                      <p className="text-xs text-stone-500 font-medium">
                        No messages yet in this conversation. Say hello!
                      </p>
                    </div>
                  ) : (
                    selectedConv.messages.map((msg, index) => {
                      const isMe = msg.senderName === "You";
                      const isSeller =
                        msg.senderRole?.toLowerCase() === "seller";

                      return (
                        <div
                          key={msg.id || index}
                          className={`flex items-end gap-2.5 ${
                            isMe ? "flex-row-reverse" : "flex-row"
                          }`}
                        >
                          {/* Sender Avatar */}
                          {!isMe && (
                            <img
                              src={selectedConv.user.avatar}
                              alt={selectedConv.user.name}
                              className="w-7 h-7 rounded-full object-cover shrink-0 mb-1 ring-1 ring-stone-200"
                            />
                          )}

                          <div
                            className={`max-w-[85%] sm:max-w-[70%] space-y-1 ${
                              isMe ? "items-end" : "items-start"
                            }`}
                          >
                            {/* Role & Sender Label */}
                            <div
                              className={`flex items-center gap-1.5 text-[10px] ${
                                isMe ? "justify-end" : "justify-start"
                              }`}
                            >
                              <span className="font-bold text-stone-700">
                                {isMe ? "You" : selectedConv.user.name}
                              </span>
                              <span
                                className={`px-1.5 py-0.2 rounded-full font-black text-[9px] uppercase ${
                                  isSeller
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-blue-100 text-blue-800"
                                }`}
                              >
                                {msg.senderRole || (isMe ? "Seller" : "Buyer")}
                              </span>
                            </div>

                            {/* Chat Bubble */}
                            <div
                              className={`px-4 py-3 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-xs ${
                                isMe
                                  ? "bg-[#0F382C] text-amber-200 rounded-br-xs"
                                  : "bg-white text-stone-900 border border-stone-200/90 rounded-bl-xs"
                              }`}
                            >
                              <p className="whitespace-pre-wrap">{msg.text}</p>
                            </div>

                            {/* Timestamp + Read Receipts */}
                            <div
                              className={`flex items-center gap-1 text-[10px] text-stone-400 ${
                                isMe ? "justify-end" : "justify-start"
                              }`}
                            >
                              <span>{msg.time}</span>
                              {isMe && (
                                <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}

                  {/* Typing Indicator for Simulated Response */}
                  {isTypingSimulated && (
                    <div className="flex items-center gap-2 text-stone-500 text-xs">
                      <img
                        src={selectedConv.user.avatar}
                        alt={selectedConv.user.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                      <div className="bg-white border border-stone-200 px-3 py-1.5 rounded-full flex items-center gap-1 shadow-2xs">
                        <span className="text-[11px] font-semibold text-stone-600">
                          {selectedConv.user.name} is typing
                        </span>
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce" />
                        <span
                          className="inline-block w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        />
                        <span
                          className="inline-block w-1.5 h-1.5 rounded-full bg-stone-400 animate-bounce"
                          style={{ animationDelay: "0.4s" }}
                        />
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* 3. QUICK SUGGESTIONS CHIPS */}
                <div className="px-4 sm:px-6 py-2 bg-stone-50 border-t border-stone-200 flex items-center gap-2 overflow-x-auto">
                  <span className="text-[10px] font-bold text-stone-500 uppercase shrink-0">
                    Quick Suggestions:
                  </span>
                  {[
                    "Is this book still available?",
                    "Can we meet at the Library tomorrow at 3 PM?",
                    "Is the price negotiable?",
                    "Let's confirm the book exchange swap!",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => sendQuickReply(preset)}
                      className="shrink-0 text-[11px] px-2.5 py-1 rounded-full bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                {/* 4. MESSAGE INPUT FIELD & SEND BUTTON */}
                <footer className="p-3 sm:p-4 bg-white border-t border-stone-200 shrink-0">
                  <form
                    onSubmit={handleSendMessage}
                    className="flex items-center gap-2"
                  >
                    <input
                      ref={inputRef}
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={`Type a message to ${selectedConv.user.name}...`}
                      className="flex-1 px-4 py-2.5 sm:py-3 text-xs sm:text-sm rounded-2xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white transition-all text-stone-900"
                    />

                    <button
                      type="submit"
                      disabled={!inputText.trim()}
                      className="px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-[#0F382C] hover:bg-[#144838] active:scale-[0.98] disabled:bg-stone-200 disabled:text-stone-400 text-amber-300 font-bold text-xs sm:text-sm transition-all shadow-md flex items-center gap-1.5 shrink-0"
                    >
                      <Send className="w-4 h-4" />
                      <span className="hidden sm:inline">Send</span>
                    </button>
                  </form>

                  <div className="flex items-center justify-between text-[10px] text-stone-400 mt-2 px-1">
                    <span>Press Enter to send message</span>
                    <span>Demo mode with simulated real-time replies</span>
                  </div>
                </footer>
              </>
            ) : (
              /* FRIENDLY EMPTY STATE IF NO CONVERSATION EXISTS / SELECTED */
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#FAF8F4] space-y-4">
                <div className="w-20 h-20 rounded-3xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#0F382C] shadow-sm">
                  <MessageSquare className="w-10 h-10 text-[#0F382C]" />
                </div>

                <div className="max-w-md space-y-1">
                  <h3 className="text-lg font-extrabold text-stone-900">
                    No Conversation Selected
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Select a conversation from the left sidebar to discuss textbook condition, agree on campus meetup locations, and negotiate book exchange swaps.
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="px-4 py-2 rounded-xl bg-[#0F382C] text-amber-300 text-xs font-bold shadow hover:bg-[#144838] transition-colors"
                  >
                    Load Demo Conversations
                  </button>

                  <Link
                    href="/books"
                    className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 text-xs font-bold hover:bg-stone-50 transition-colors"
                  >
                    Browse Campus Books
                  </Link>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* ───────────────────────────────────────────────────────────────────
            CAMPUS SAFETY & MESSAGING TIPS FOOTER
           ─────────────────────────────────────────────────────────────────── */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-stone-900">
                Safe Campus Meetup Points
              </h4>
              <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">
                Always exchange books in busy spots like Central Library entrance or campus cafeteria.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-stone-900">
                Physical Book Verification
              </h4>
              <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">
                Inspect edition, binding, and pages in-person before transferring cash or UPI.
              </p>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-stone-200 shadow-2xs flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-stone-900">
                Free Book Swaps
              </h4>
              <p className="text-[11px] text-stone-500 mt-0.5 leading-relaxed">
                Propose course-for-course textbook exchanges via chat for zero-cost semester swaps.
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
          Loading campus messages...
        </div>
      }
    >
      <MessagesContent />
    </Suspense>
  );
}
