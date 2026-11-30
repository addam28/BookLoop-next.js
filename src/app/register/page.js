"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Mail,
  Lock,
  User,
  Building2,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/";

  const { register } = useBookContext();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [college, setCollege] = useState("Delhi Technological University (DTU)");
  const [department, setDepartment] = useState("Computer Science & Engineering");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Validate Full Name
    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    // Validate Email
    if (!email.trim()) {
      setError("Please enter your college email address.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email format (e.g., student@college.edu).");
      return;
    }

    // Validate Password
    if (!password.trim()) {
      setError("Please enter a password.");
      return;
    }
    if (password.trim().length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    // Validate Confirm Password
    if (password.trim() !== confirmPassword.trim()) {
      setError("Passwords do not match. Please re-type your confirm password.");
      return;
    }

    setLoading(true);

    const result = await register({
      name,
      email,
      password,
      university: college,
      department,
    });

    setLoading(false);

    if (result && result.success) {
      router.push(redirectUrl);
    } else {
      setError(result?.message || result?.error || "Registration failed. Please check inputs.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        {/* Left Column: Campus Value Proposition */}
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
                  College Exchange &amp; Selling Portal
                </span>
              </div>
            </Link>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-600/30">
                Join Campus Student Community
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight mt-2">
                Sell, Buy &amp; Exchange Textbooks on Campus.
              </h2>
              <p className="text-xs sm:text-sm text-stone-200 mt-2 leading-relaxed">
                Turn your finished semester textbooks into quick cash or barter them for next semester's reading list without middleman commissions.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {[
                "List your used textbooks in under 60 seconds",
                "Connect with verified batchmates and campus juniors",
                "Track peer delivery handovers with digital invoices",
                "100% Free peer-to-peer textbook exchange portal",
              ].map((perk, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-xs text-stone-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{perk}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-6 border-t border-white/15 text-xs text-stone-300">
            Student privacy protected. We only show meetup locations within verified college premises.
          </div>
        </div>

        {/* Right Column: Registration Form (Requirement 2: Full Name, Email, Password, Confirm Password) */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C]">
                Create Student Account
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                Register with your college details to start selling and buying books.
              </p>
            </div>

            {/* Error Message Alert */}
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* 1. Full Name */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError("");
                    }}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white text-stone-900 transition-colors"
                  />
                </div>
              </div>

              {/* 2. College Email */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  College / Academic Email <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    placeholder="e.g. aarav.sharma@dtu.ac.in"
                    className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white text-stone-900 transition-colors"
                  />
                </div>
              </div>

              {/* College & Department Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    College / Campus
                  </label>
                  <input
                    type="text"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="e.g. DTU Delhi"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] text-stone-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g. CSE / IT / ECE"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] text-stone-900"
                  />
                </div>
              </div>

              {/* 3. Password */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-stone-700">
                    Password <span className="text-rose-500">*</span>
                  </label>
                  <span className="text-[10px] text-stone-400">Min 6 characters</span>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Create a strong password"
                    className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white text-stone-900 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* 4. Confirm Password */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Confirm Password <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Re-enter password"
                    className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white text-stone-900 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] active:scale-[0.98] text-amber-300 font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 mt-2 disabled:bg-stone-300"
              >
                <span>{loading ? "Registering..." : "Create Account & Sign In"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Login Link */}
            <div className="text-center pt-4 border-t border-stone-100 text-xs text-stone-600">
              <span>Already have an account? </span>
              <Link
                href={`/login${redirectUrl !== "/" ? `?redirect=${encodeURIComponent(redirectUrl)}` : ""}`}
                className="font-bold text-[#0F382C] hover:underline"
              >
                Sign In here →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FAF8F4]">
          <div className="text-xs font-bold text-stone-500">Loading Registration...</div>
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
