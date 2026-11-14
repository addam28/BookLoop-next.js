"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Repeat,
  Mail,
  Lock,
  User,
  Building2,
  GraduationCap,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

export default function LoginPage() {
  const router = useRouter();
  const { setCurrentUser, showToast } = useBookContext();
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [college, setCollege] = useState("Delhi Technological University");

  const handleSubmit = (e) => {
    e.preventDefault();
    setCurrentUser({
      name: name || (isRegister ? "New Student" : "Aarav Sharma"),
      email: email || "student@college.edu",
      college: college,
      avatar:
        "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120",
      isLoggedIn: true,
    });
    showToast(
      isRegister
        ? "Account created successfully! Welcome to BookLoop."
        : "Welcome back to BookLoop!",
      "success"
    );
    router.push("/");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
        {/* Left Column: Visual & Perks */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#0F382C] via-[#144436] to-[#0A261E] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10 space-y-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-stone-950 flex items-center justify-center font-bold shadow-md">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-2xl tracking-tight text-white">
                  Book<span className="text-amber-400">Loop</span>
                </span>
                <span className="text-[10px] text-amber-200/80 -mt-1 font-medium">
                  College Exchange & Selling Portal
                </span>
              </div>
            </Link>

            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                One Account for All Campus Reading Needs.
              </h2>
              <p className="text-xs sm:text-sm text-stone-200 mt-2 leading-relaxed">
                Connect with verified seniors and classmates to save money on
                semester coursebooks, lab manuals, and exam guides.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {[
                "100% Student-to-Student Campus Marketplace",
                "Direct Barter Swaps with Zero Transaction Fees",
                "Physical Handover at Library or Campus Canteen",
                "Instant In-App Chat with Verified Sellers",
              ].map((perk, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-stone-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{perk}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-6 border-t border-white/15 text-xs text-stone-300">
            Trusted by 14,000+ students across 45+ premier university campuses.
          </div>
        </div>

        {/* Right Column: Auth Form */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full space-y-6">
            <div>
              <div className="flex p-1 rounded-xl bg-stone-100 text-xs font-semibold mb-4">
                <button
                  type="button"
                  onClick={() => setIsRegister(false)}
                  className={`flex-1 py-2 rounded-lg transition-all ${
                    !isRegister
                      ? "bg-white text-[#0F382C] shadow-xs"
                      : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setIsRegister(true)}
                  className={`flex-1 py-2 rounded-lg transition-all ${
                    isRegister
                      ? "bg-white text-[#0F382C] shadow-xs"
                      : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  Register New Student
                </button>
              </div>

              <h3 className="text-2xl font-extrabold text-[#0F382C]">
                {isRegister ? "Create Student Account" : "Welcome Back"}
              </h3>
              <p className="text-xs text-stone-500 mt-1">
                {isRegister
                  ? "Enter your details to join your college's book exchange network."
                  : "Enter your university email or registered account to continue."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isRegister && (
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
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
                      className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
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
                    className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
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
                    className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C]"
                  />
                </div>
              </div>

              {isRegister && (
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    College / Campus
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-stone-400 absolute left-3 top-3 pointer-events-none" />
                    <select
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-200 focus:outline-none focus:border-[#0F382C] bg-white cursor-pointer"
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
                className="w-full py-3 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] text-amber-300 font-bold text-xs sm:text-sm shadow-md transition-colors flex items-center justify-center gap-2"
              >
                <span>
                  {isRegister ? "Join BookLoop Network" : "Sign In to BookLoop"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setEmail("demo.student@dtu.ac.in");
                    setPassword("password123");
                    setName("Demo Student");
                  }}
                  className="text-xs text-amber-800 hover:underline font-semibold"
                >
                  ⚡ Click to autofill Demo Student Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

