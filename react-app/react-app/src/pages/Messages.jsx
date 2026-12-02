// src/pages/Messages.jsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  MessageSquare,
  Send,
  Lock,
  MapPin,
  Clock,
  BookOpen,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  ShoppingCart,
  CalendarClock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { chatsAPI } from '../api/apiClient';

const MEETUP_SPOTS = [
  'Central Library',
  'Main Canteen',
  'Academic Block Gate',
  'Hostel Reception',
];

const QUICK_PROMPTS_BUYER = [
  'Hi! Mujhe ye book chahiye. Hum campus me kaha aur kab mil sakte hain?',
  'Main aaj shaam 4:30 PM Central Library pe mil sakta hu.',
  'Kya aap kal subah 11 AM Main Canteen pe handover kar payenge?',
];

const QUICK_PROMPTS_SELLER = [
  'Haan, book available hai! Aap Central Library pe pickup kar sakte hain.',
  'Main aaj 5:00 PM campus me free hu, waha milte hain.',
];

export default function Messages() {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeUserId = currentUser?._id || currentUser?.id || null;
  const bookIdParam = searchParams.get('bookId');
  const chatIdParam = searchParams.get('chatId');

  const [conversations, setConversations] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(chatIdParam || null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [savingMeetup, setSavingMeetup] = useState(false);
  const [mobileShowChat, setMobileShowChat] = useState(Boolean(bookIdParam || chatIdParam));

  const [messageText, setMessageText] = useState('');
  const [meetupPlace, setMeetupPlace] = useState('');
  const [meetupTime, setMeetupTime] = useState('');

  const messagesContainerRef = useRef(null);
  const selectedChatIdRef = useRef(selectedChatId);
  selectedChatIdRef.current = selectedChatId;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const loadConversations = useCallback(
    async ({ silent = false } = {}) => {
      if (!activeUserId) {
        setConversations([]);
        setLoading(false);
        return;
      }

      if (!silent) setLoading(true);
      try {
        const res = await chatsAPI.getMyChats();
        const list = Array.isArray(res?.conversations) ? res.conversations : [];
        setConversations(list);

        if (list.length > 0 && !selectedChatIdRef.current && !bookIdParam) {
          setSelectedChatId(chatIdParam || list[0]._id);
        }
      } catch (err) {
        if (!silent) {
          showToast(err.message || 'Could not load private messages', 'error');
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [activeUserId, bookIdParam, chatIdParam, showToast]
  );

  // Open or create a private chat when arriving from Cart / BookDetail (?bookId=...)
  useEffect(() => {
    if (!activeUserId || !bookIdParam) return;

    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await chatsAPI.startChat({ bookId: bookIdParam });
        if (!cancelled && res?.conversation?._id) {
          const created = res.conversation;
          setConversations((prev) => {
            const exists = prev.some((c) => c._id === created._id);
            return exists
              ? prev.map((c) => (c._id === created._id ? created : c))
              : [created, ...prev];
          });
          setSelectedChatId(created._id);
          setMobileShowChat(true);
          setSearchParams({ chatId: created._id }, { replace: true });
        }
      } catch (err) {
        if (!cancelled) {
          showToast(err.message || 'Unable to open chat with seller', 'error');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeUserId, bookIdParam, setSearchParams, showToast]);

  // Reset conversations strictly when activeUserId changes (user switch / logout)
  useEffect(() => {
    setConversations([]);
    setSelectedChatId(null);
  }, [activeUserId]);

  useEffect(() => {
    if (chatIdParam) {
      setSelectedChatId(chatIdParam);
    }
  }, [chatIdParam]);

  useEffect(() => {
    if (!bookIdParam) {
      loadConversations();
    }
  }, [bookIdParam, loadConversations]);

  // Periodic refresh every 5 seconds so buyer & seller see replies without manual refresh
  useEffect(() => {
    if (!activeUserId) return;
    const timer = setInterval(() => {
      loadConversations({ silent: true });
    }, 5000);
    return () => clearInterval(timer);
  }, [activeUserId, loadConversations]);

  const activeChat = conversations.find((c) => c._id === selectedChatId) || null;

  // Sync meetup inputs when active conversation changes
  useEffect(() => {
    if (activeChat) {
      setMeetupPlace(activeChat.meetupPlace || '');
      setMeetupTime(activeChat.meetupTime || '');
    } else {
      setMeetupPlace('');
      setMeetupTime('');
    }
  }, [activeChat?._id, activeChat?.meetupPlace, activeChat?.meetupTime]);

  // Scroll ONLY inside the chat messages container (never scroll the outer page/footer)
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [activeChat?.messages?.length, selectedChatId]);

  // Mark the currently open conversation as read when unread messages exist
  useEffect(() => {
    if (!activeUserId || !activeChat?._id) return;
    if ((activeChat.unreadCount || 0) <= 0) return;

    let cancelled = false;
    chatsAPI
      .markAsRead(activeChat._id)
      .then(() => {
        if (!cancelled) {
          setConversations((prev) =>
            prev.map((c) => (c._id === activeChat._id ? { ...c, unreadCount: 0 } : c))
          );
          window.dispatchEvent(new Event('bookloop-chats-updated'));
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [activeUserId, activeChat?._id, activeChat?.unreadCount]);

  const getOtherParticipant = (conv) => {
    if (!conv || !activeUserId) return { name: 'Student', roleLabel: 'Peer' };
    const buyerId = (conv.buyer?._id || conv.buyer || '').toString();
    const isBuyer = buyerId === activeUserId.toString();
    const other = isBuyer ? conv.seller : conv.buyer;
    return {
      user: other,
      name: other?.name || (isBuyer ? 'Book Seller' : 'Student Buyer'),
      campus: other?.university || other?.department || 'Campus Student',
      isBuyer,
      roleLabel: isBuyer ? 'Seller' : 'Buyer',
      myRoleLabel: isBuyer ? 'Buying' : 'Selling',
    };
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!activeChat) return;
    const trimmed = messageText.trim();
    if (!trimmed) return;

    setSending(true);
    try {
      const res = await chatsAPI.sendMessage(activeChat._id, {
        text: trimmed,
        meetupPlace: meetupPlace.trim(),
        meetupTime: meetupTime.trim(),
      });
      if (res?.conversation) {
        setConversations((prev) => {
          const updated = prev.map((c) =>
            c._id === res.conversation._id ? res.conversation : c
          );
          return updated.sort(
            (a, b) => new Date(b.lastMessageAt) - new Date(a.lastMessageAt)
          );
        });
      }
      setMessageText('');
    } catch (err) {
      showToast(err.message || 'Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleSaveMeetupDetails = async () => {
    if (!activeChat) return;
    if (!meetupPlace.trim() && !meetupTime.trim()) {
      showToast('Please enter where or when you want to meet.', 'info');
      return;
    }

    setSavingMeetup(true);
    try {
      const summaryText = `📍 Meetup Update: ${meetupPlace.trim() || 'Campus'} • 🕒 ${
        meetupTime.trim() || 'Time TBD'
      }`;
      const res = await chatsAPI.sendMessage(activeChat._id, {
        text: summaryText,
        meetupPlace: meetupPlace.trim(),
        meetupTime: meetupTime.trim(),
      });
      if (res?.conversation) {
        setConversations((prev) =>
          prev.map((c) => (c._id === res.conversation._id ? res.conversation : c))
        );
      }
      showToast('Pickup place & time shared in private chat!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to save meetup schedule', 'error');
    } finally {
      setSavingMeetup(false);
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return '';
    }
  };

  const activeInfo = getOtherParticipant(activeChat);

  return (
    <div className="min-h-screen bg-[#FAF8F4] py-8 md:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold uppercase tracking-wider mb-2">
              <Lock className="w-3.5 h-3.5 text-emerald-700" />
              <span>Private 1-on-1 Campus Chat</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900">
              Buyer & Seller Messages
            </h1>
            <p className="text-stone-500 text-xs sm:text-sm mt-1">
              Coordinate book pickup location and timing privately. Only you and the other student can see each conversation.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <Link
              to="/cart"
              className="px-4 py-2 rounded-xl bg-white border border-stone-200 hover:bg-stone-50 text-xs font-bold text-stone-700 flex items-center gap-1.5 shadow-2xs"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-emerald-700" />
              <span>My Cart</span>
            </Link>
            <Link
              to="/explore"
              className="px-4 py-2 rounded-xl bg-[#0F382C] hover:bg-emerald-950 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
              <span>Explore Books</span>
            </Link>
          </div>
        </div>

        {/* Main Chat Container */}
        {loading ? (
          <div className="bg-white rounded-3xl p-16 border border-stone-200 text-center space-y-3 shadow-sm">
            <Loader2 className="w-9 h-9 text-[#0F382C] animate-spin mx-auto" />
            <p className="text-sm font-semibold text-stone-600">
              Loading your private chats...
            </p>
          </div>
        ) : conversations.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 sm:p-16 border-2 border-dashed border-stone-200 text-center space-y-4 max-w-xl mx-auto shadow-sm">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center mx-auto">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-slate-900">
              No private conversations yet
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto leading-relaxed">
              Add any textbook to your Cart or open a book page and click{' '}
              <strong className="text-slate-800">Chat with Seller</strong> to decide where and when to meet on campus.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                to="/cart"
                className="px-5 py-2.5 rounded-xl bg-white border border-stone-300 text-stone-800 text-xs font-bold hover:bg-stone-50"
              >
                Open Cart
              </Link>
              <Link
                to="/explore"
                className="px-5 py-2.5 rounded-xl bg-[#0F382C] text-white text-xs font-bold hover:bg-emerald-950 shadow-xs"
              >
                Browse Books
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-stone-200/90 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
            {/* Left Sidebar: Private Conversation List */}
            <aside
              className={`lg:col-span-4 border-r border-stone-200 bg-stone-50/40 flex flex-col ${
                mobileShowChat ? 'hidden lg:flex' : 'flex'
              }`}
            >
              <div className="p-4 border-b border-stone-200 bg-white flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-stone-600">
                  Your Private Chats ({conversations.length})
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <ShieldCheck className="w-3 h-3" />
                  <span>Private</span>
                </span>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
                {conversations.map((conv) => {
                  const info = getOtherParticipant(conv);
                  const lastMsg =
                    conv.messages && conv.messages.length > 0
                      ? conv.messages[conv.messages.length - 1]
                      : null;
                  const isSelected = conv._id === selectedChatId;

                  return (
                    <button
                      key={conv._id}
                      type="button"
                      onClick={() => {
                        setSelectedChatId(conv._id);
                        setMobileShowChat(true);
                        setSearchParams({ chatId: conv._id }, { replace: true });
                      }}
                      className={`w-full text-left p-4 transition-colors flex items-start gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-50/80 border-l-4 border-[#0F382C]'
                          : 'hover:bg-white'
                      }`}
                    >
                      <img
                        src={
                          conv.book?.image ||
                          'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=200'
                        }
                        alt={conv.book?.title || 'Book'}
                        className="w-12 h-16 object-cover rounded-lg border border-stone-200 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-bold text-xs text-slate-900 truncate">
                            {info.name}
                          </p>
                          <div className="flex items-center gap-1 shrink-0">
                            {(conv.unreadCount || 0) > 0 && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-rose-500 text-white">
                                {conv.unreadCount} new
                              </span>
                            )}
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                info.isBuyer
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-emerald-100 text-emerald-900'
                              }`}
                            >
                              {info.myRoleLabel}
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] font-semibold text-[#0F382C] truncate mt-0.5">
                          {conv.book?.title || 'Campus Book'} (₹{conv.book?.price || 0})
                        </p>
                        <p className="text-[11px] text-stone-500 truncate mt-1">
                          {lastMsg ? lastMsg.text : 'Start chatting about pickup place & time...'}
                        </p>
                        {(conv.meetupPlace || conv.meetupTime) && (
                          <div className="flex items-center gap-2 mt-1.5 text-[10px] text-emerald-800 font-medium">
                            {conv.meetupPlace && (
                              <span className="inline-flex items-center gap-0.5 truncate">
                                <MapPin className="w-2.5 h-2.5 shrink-0" />
                                {conv.meetupPlace}
                              </span>
                            )}
                            {conv.meetupTime && (
                              <span className="inline-flex items-center gap-0.5 truncate">
                                <Clock className="w-2.5 h-2.5 shrink-0" />
                                {conv.meetupTime}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Area: Active 1-on-1 Chat Thread */}
            <section
              className={`lg:col-span-8 flex flex-col bg-white ${
                mobileShowChat ? 'flex' : 'hidden lg:flex'
              }`}
            >
              {activeChat ? (
                <>
                  {/* Chat Top Header */}
                  <div className="p-4 sm:p-5 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 bg-white">
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => setMobileShowChat(false)}
                        className="lg:hidden p-2 rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50"
                      >
                        <ArrowLeft className="w-4 h-4" />
                      </button>

                      <div className="w-10 h-10 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-sm flex items-center justify-center shrink-0">
                        {activeInfo.name.charAt(0).toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="font-bold text-sm text-slate-900 truncate">
                            {activeInfo.name}
                          </h2>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                            {activeInfo.roleLabel}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 truncate">
                          Book: <strong>{activeChat.book?.title}</strong> • ₹{activeChat.book?.price}
                        </p>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                      <Lock className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>Only visible to you & {activeInfo.name.split(' ')[0]}</span>
                    </div>
                  </div>

                  {/* Meetup Location & Time Coordinator */}
                  <div className="p-3.5 sm:p-4 bg-[#FAF8F4] border-b border-stone-200 space-y-2.5">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                        <CalendarClock className="w-3.5 h-3.5 text-[#0F382C]" />
                        <span>Book Kaha aur Kab Chahiye? (Pickup Details)</span>
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {MEETUP_SPOTS.map((spot) => (
                          <button
                            key={spot}
                            type="button"
                            onClick={() => setMeetupPlace(spot)}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors cursor-pointer ${
                              meetupPlace === spot
                                ? 'bg-[#0F382C] text-white border-[#0F382C]'
                                : 'bg-white text-stone-600 border-stone-200 hover:bg-stone-100'
                            }`}
                          >
                            {spot}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                      <div className="sm:col-span-5 relative">
                        <MapPin className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={meetupPlace}
                          onChange={(e) => setMeetupPlace(e.target.value)}
                          placeholder="Where? (e.g. Central Library)"
                          className="w-full pl-8 pr-3 py-2 rounded-xl border border-stone-200 bg-white text-xs focus:outline-hidden focus:border-[#0F382C]"
                        />
                      </div>
                      <div className="sm:col-span-4 relative">
                        <Clock className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={meetupTime}
                          onChange={(e) => setMeetupTime(e.target.value)}
                          placeholder="When? (e.g. Today 4:30 PM)"
                          className="w-full pl-8 pr-3 py-2 rounded-xl border border-stone-200 bg-white text-xs focus:outline-hidden focus:border-[#0F382C]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveMeetupDetails}
                        disabled={savingMeetup}
                        className="sm:col-span-3 px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-stone-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{savingMeetup ? 'Saving...' : 'Share Pickup'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Messages Feed */}
                  <div
                    ref={messagesContainerRef}
                    className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-3 max-h-[380px] bg-white"
                  >
                    {(!activeChat.messages || activeChat.messages.length === 0) ? (
                      <div className="text-center py-10 space-y-2">
                        <MessageSquare className="w-10 h-10 text-stone-300 mx-auto" />
                        <p className="text-xs font-semibold text-stone-600">
                          Say hello to {activeInfo.name}!
                        </p>
                        <p className="text-[11px] text-stone-400 max-w-sm mx-auto">
                          Ask about book condition or fix a campus meetup point and time above. Your chat is completely private.
                        </p>
                      </div>
                    ) : (
                      activeChat.messages.map((msg) => {
                        const isMe =
                          (msg.sender?._id || msg.sender || '').toString() ===
                          activeUserId?.toString();
                        return (
                          <div
                            key={msg._id}
                            className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-[80%] sm:max-w-md px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                                isMe
                                  ? 'bg-[#0F382C] text-white rounded-br-sm'
                                  : 'bg-stone-100 text-slate-800 border border-stone-200 rounded-bl-sm'
                              }`}
                            >
                              <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                              <span
                                className={`block text-[10px] mt-1 ${
                                  isMe ? 'text-amber-300/80 text-right' : 'text-stone-400'
                                }`}
                              >
                                {isMe ? 'You' : activeInfo.name.split(' ')[0]} •{' '}
                                {formatTime(msg.createdAt)}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Quick Suggestions + Message Input */}
                  <div className="p-4 border-t border-stone-200 bg-stone-50/60 space-y-2.5">
                    <div className="flex flex-wrap gap-1.5">
                      {(activeInfo.isBuyer ? QUICK_PROMPTS_BUYER : QUICK_PROMPTS_SELLER).map(
                        (prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => setMessageText(prompt)}
                            className="text-[10px] px-2.5 py-1 rounded-full bg-white border border-stone-200 text-stone-600 hover:border-emerald-400 hover:text-[#0F382C] transition-colors cursor-pointer"
                          >
                            {prompt}
                          </button>
                        )
                      )}
                    </div>

                    <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        placeholder={`Message ${activeInfo.name} privately...`}
                        className="flex-1 px-4 py-2.5 rounded-xl border border-stone-300 bg-white text-xs sm:text-sm focus:outline-hidden focus:border-[#0F382C]"
                      />
                      <button
                        type="submit"
                        disabled={sending || !messageText.trim()}
                        className="px-5 py-2.5 rounded-xl bg-[#0F382C] hover:bg-emerald-950 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                      >
                        {sending ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4 text-amber-300" />
                        )}
                        <span>Send</span>
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center p-10 text-center text-stone-400 text-xs">
                  Select a private conversation from the left panel.
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
