"use client";

import React, { useState } from "react";
import {
  X,
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
  GraduationCap,
  Building2,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

export default function AuthModal() {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    authMode,
    setAuthMode,
    currentUser,
    setCurrentUser,
    showToast,
  } = useBookContext();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [college, setCollege] = useState("Delhi Technological University");

  if (!isAuthModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (authMode === "login") {
      setCurrentUser({
        name: name || "Aarav Sharma",
        email: email || "aarav.sharma@college.edu",
        college: college,
        avatar:
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120",
        isLoggedIn: true,
      });
      showToast("Welcome back to BookLoop!", "success");
    } else {
      setCurrentUser({
        name: name || "New Student",
        email: email || "student@college.edu",
        college: college,
        avatar:
          "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=120",
        isLoggedIn: true,
      });
      showToast("Account created successfully! Welcome to BookLoop.", "success");
    }
    setIsAuthModalOpen(false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    showToast("Logged out successfully.", "info");
    setIsAuthModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-br from-[#0F382C] to-[#154b3b] text-white relative">
          <button
            type="button"
            onClick={() => setIsAuthModalOpen(false)}
            className="absolute top-4 right-4 p-1.5 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-lg bg-amber-400 text-stone-900 font-bold flex items-center justify-center text-xs">
              BL
            </span>
            <span className="text-xs uppercase font-extrabold tracking-wider text-amber-300">
              Campus Student Portal
            </span>
          </div>

          <h3 className="text-2xl font-bold">
            {currentUser?.isLoggedIn
              ? "Your Student Profile"
              : authMode === "login"
              ? "Welcome to BookLoop"
              : "Join Campus BookLoop"}
          </h3>
          <p className="text-xs text-stone-200 mt-1">
            {currentUser?.isLoggedIn
              ? "Manage your active listings, swaps and campus preferences."
              : "Use your university credentials or personal email to trade textbooks."}
          </p>
        </div>

        {/* Content */}
        <div className="p-6">
          {currentUser?.isLoggedIn ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-stone-50 border border-stone-200">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-emerald-600"
                />
                <div>
                  <h4 className="font-bold text-stone-900 text-base">
                    {currentUser.name}
                  </h4>
                  <p className="text-xs text-stone-500">{currentUser.email}</p>
                  <p className="text-xs font-semibold text-emerald-800 mt-0.5">
                    🎓 {currentUser.college}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center text-xs">
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="block text-lg font-extrabold text-amber-900">
                    4
                  </span>
                  <span className="text-stone-600">Active Listings</span>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <span className="block text-lg font-extrabold text-emerald-900">
                    6
                  </span>
                  <span className="text-stone-600">Swaps Completed</span>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setIsAuthModalOpen(false)}
                  className="w-full py-2.5 rounded-xl bg-[#0F382C] text-amber-300 font-bold text-xs"
                >
                  Continue Browsing
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-2.5 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold text-xs transition-colors"
                >
                  Log Out
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {/* Tab selector */}
              <div className="flex p-1 rounded-xl bg-stone-100 text-xs font-semibold mb-2">
                <button
                  type="button"
                  onClick={() => setAuthMode("login")}
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    authMode === "login"
                      ? "bg-white text-[#0F382C] shadow-xs"
                      : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode("register")}
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    authMode === "register"
                      ? "bg-white text-[#0F382C] shadow-xs"
                      : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  Create Account
                </button>
              </div>

              {authMode === "register" && (
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Aarav Sharma"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  College Email / Personal Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@college.edu or gmail"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                  />
                </div>
              </div>

              {authMode === "register" && (
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    College / Campus
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                    <select
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C] bg-white cursor-pointer"
                    >
                      <option value="Delhi Technological University (DTU)">
                        Delhi Technological University (DTU)
                      </option>
                      <option value="IIT Roorkee">IIT Roorkee</option>
                      <option value="NIT Trichy">NIT Trichy</option>
                      <option value="BITS Pilani">BITS Pilani</option>
                      <option value="BMS College of Engineering">
                        BMS College of Engineering
                      </option>
                      <option value="Jadavpur University">
                        Jadavpur University
                      </option>
                      <option value="St. Xavier's College">
                        St. Xavier's College
                      </option>
                      <option value="Other Campus">Other Campus</option>
                    </select>
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full mt-2 py-3 rounded-xl bg-[#0F382C] hover:bg-[#154b3b] text-amber-300 font-bold text-xs shadow-md transition-colors flex items-center justify-center gap-1.5"
              >
                {authMode === "login" ? (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>Sign In to BookLoop</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Free Student Account</span>
                  </>
                )}
              </button>

              <p className="text-[11px] text-center text-stone-400 pt-1">
                By continuing, you agree to BookLoop's Campus Code of Conduct.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

