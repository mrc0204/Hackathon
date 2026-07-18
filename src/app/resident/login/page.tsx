"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, ArrowLeft, LogIn, Loader } from "lucide-react";
import Link from "next/link";
import { dbService } from "@/lib/db";
import ThemeToggle from "@/components/ThemeToggle";

export default function ResidentLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // If already logged in, redirect directly to portal
    if (dbService.isResidentLoggedIn()) {
      router.push("/resident/portal");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const success = await dbService.loginResident(email, password);
      if (success) {
        router.push("/resident/portal");
      } else {
        setError("Invalid email address or password. Make sure you are an active registered resident.");
      }
    } catch (err: any) {
      setError(err.message || "An authentication error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-main text-text-main flex flex-col justify-between relative overflow-hidden">
      {/* Decorative background blur blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-primary-main/5 dark:bg-primary-main/2 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-secondary-main/5 dark:bg-secondary-main/2 blur-3xl pointer-events-none" />

      {/* Top Header */}
      <header className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-6 flex items-center justify-between w-full relative z-10">
        <Link 
          href="/" 
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-main hover:text-primary-main transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>
        <ThemeToggle />
      </header>

      {/* Main Form Box */}
      <main className="flex-1 flex items-center justify-center p-4 relative z-10">
        <div className="w-full max-w-md bg-card-main text-text-main border border-border-main rounded-3xl shadow-xl p-8 space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-primary-main/10 text-primary-main flex items-center justify-center mb-2">
              <LogIn size={24} />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-text-main font-poppins">
              Resident Login
            </h1>
            <p className="text-xs text-muted-main">
              Sign in to access your room details and rent bills
            </p>
          </div>

          {/* Form Fields */}
          <form onSubmit={handleSubmit} className="space-y-4.5">
            {error && (
              <div className="p-3.5 text-xs bg-rose-500/10 text-rose-500 rounded-2xl border border-rose-500/20 leading-relaxed font-semibold">
                {error}
              </div>
            )}

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="block text-xs uppercase font-extrabold tracking-wider text-muted-main">
                Registered Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-main">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  required
                  placeholder="aman@iitd.ac.in"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-bg-main border border-border-main focus:border-primary-main rounded-2xl text-xs text-text-main focus:ring-1 focus:ring-primary-main/20 font-semibold focus:outline-none placeholder-muted-main/60"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="block text-xs uppercase font-extrabold tracking-wider text-muted-main">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-main">
                  <Lock size={16} />
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-bg-main border border-border-main focus:border-primary-main rounded-2xl text-xs text-text-main focus:ring-1 focus:ring-primary-main/20 font-semibold focus:outline-none placeholder-muted-main/60"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-primary-main hover:bg-primary-hover text-white text-xs font-bold uppercase tracking-wider rounded-2xl shadow-lg shadow-primary-main/15 hover:shadow-primary-main/25 transition-all duration-300 cursor-pointer disabled:opacity-75"
            >
              {loading ? (
                <>
                  <Loader size={16} className="animate-spin" />
                  Verifying...
                </>
              ) : (
                "Sign In to Portal"
              )}
            </button>
          </form>

        </div>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-[10px] text-muted-main tracking-wider font-extrabold uppercase relative z-10">
        <p>© {new Date().getFullYear()} PGOS. All rights reserved.</p>
      </footer>
    </div>
  );
}
