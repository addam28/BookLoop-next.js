"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Sparkles,
  KeyRound,
  GraduationCap,
} from "lucide-react";
import { useBookContext } from "@/context/BookContext";
import { authAPI } from "@/lib/api";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const explicitRedirect = searchParams.get("redirect");
  const redirectUrl = explicitRedirect || "/";

  const { login, currentUser, showToast } = useBookContext();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submittingRef = useRef(false);

  // Non-blocking backend wake-up ping so cold-started servers (e.g. Render) warm up before submit
  useEffect(() => {
    authAPI.warmUp();
  }, []);

  // Quick autofill demo account
  const handleAutofillDemo = () => {
    setEmail("aarav.sharma@dtu.ac.in");
    setPassword("password123");
    setError("");
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (loading || submittingRef.current) return;
    setError("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Please enter your college email address.");
      return;
    }
    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    submittingRef.current = true;
    setLoading(true);

    try {
      const result = await login({ email: trimmedEmail, password });

      if (result && result.success) {
        const destination =
          explicitRedirect || (result.user?.role === "admin" ? "/admin" : "/");
        router.push(destination);
      } else {
        setError(
          result?.message || result?.error || "Login failed. Please check credentials."
        );
      }
    } catch (err) {
      setError(err?.message || "Unexpected error while signing in. Please try again.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">
        {/* Left Column: Visual Brand & Student Perks */}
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
                Verified Student Access
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight mt-2">
                Log In to Your Campus Account.
              </h2>
              <p className="text-xs sm:text-sm text-stone-200 mt-2 leading-relaxed">
                Connect with classmates, manage your book listings, and track semester textbook orders in real-time.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {[
                "Save up to 70% compared to new retail bookstores",
                "Instant P2P chat with sellers for campus meetup scheduling",
                "Verified student-to-student book exchange network",
                "Digital invoice generation with zero platform fees",
              ].map((perk, idx) => (
                <div key={idx} className="flex items-center gap-2.5 text-xs text-stone-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{perk}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-6 border-t border-white/15 text-xs text-stone-300">
            Trusted by 14,000+ university students across premier engineering &amp; degree colleges.
          </div>
        </div>

        {/* Right Column: Login Form */}
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
          <div className="max-w-md mx-auto w-full space-y-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0F382C]">
                Student Sign In
              </h1>
              <p className="text-xs sm:text-sm text-stone-500 mt-1">
                Enter your registered college credentials to access your portal.
              </p>
            </div>

            {/* Quick Demo Autofill Banner */}
            <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <KeyRound className="w-4 h-4 text-amber-700 shrink-0" />
                <div className="min-w-0">
                  <p className="font-bold text-amber-950 text-[11px]">Testing as Examiner/Demo?</p>
                  <p className="text-[10px] text-stone-600 truncate">aarav.sharma@dtu.ac.in / password123</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleAutofillDemo}
                className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-[10px] shrink-0 shadow-2xs transition-colors"
              >
                Autofill Demo
              </button>
            </div>

            {/* Error Message Box */}
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800 animate-in fade-in duration-150">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Email Field */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  College Email Address <span className="text-rose-500">*</span>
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

              {/* Password Field */}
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
                    placeholder="Enter account password"
                    className="w-full pl-10 pr-10 py-2.5 text-xs sm:text-sm rounded-xl border border-stone-200 bg-stone-50 focus:outline-none focus:border-[#0F382C] focus:bg-white text-stone-900 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1"
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Sign In Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-[#0F382C] hover:bg-[#154b3a] active:scale-[0.98] text-amber-300 font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 mt-2 disabled:bg-stone-300"
              >
                <span>{loading ? "Verifying..." : "Sign In to BookLoop"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Registration Link */}
            <div className="text-center pt-4 border-t border-stone-100 text-xs text-stone-600">
              <span>Don't have an account yet? </span>
              <Link
                href={`/register${redirectUrl !== "/" ? `?redirect=${encodeURIComponent(redirectUrl)}` : ""}`}
                className="font-bold text-[#0F382C] hover:underline"
              >
                Create Student Account →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FAF8F4]">
          <div className="text-xs font-bold text-stone-500">Loading Login...</div>
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
