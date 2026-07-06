"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, ArrowLeft, ShieldAlert, Loader } from "lucide-react";
import Link from "next/link";
import { dbService } from "@/lib/db";
import ThemeToggle from "@/components/ThemeToggle";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // If already logged in, redirect directly to dashboard
    if (dbService.isAdminLoggedIn()) {
      router.push("/admin/dashboard");
    }
  }, [router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const success = await dbService.loginAdmin(password);
      if (success) {
        router.push("/admin/dashboard");
      } else {
        setError("Invalid administrator password.");
      }
    } catch (err) {
      setError("An authentication error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-main text-text-main flex flex-col justify-between">
      
      {/* Top Header */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between w-full">
        <Link 
          href="/" 
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-main hover:text-primary-main transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Website
        </Link>
        <ThemeToggle />
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-card-main text-text-main border border-border-main rounded-3xl shadow-xl p-8 space-y-6">
          
          {/* Title Area */}
          <div className="text-center space-y-2">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-primary-main/10 text-primary-main flex items-center justify-center mb-2">
              <ShieldAlert size={24} />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-text-main">
              Admin Login
            </h1>
            <p className="text-xs text-muted-main">
              Enter admin keys to access stay records & settings
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="p-3 text-xs bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-xl border border-rose-100 dark:border-rose-900/30">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs uppercase font-extrabold tracking-wider text-muted-main">
                Security Password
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
                  className="w-full pl-10 pr-4 py-2.5 bg-bg-main border border-border-main rounded-xl text-text-main focus:ring-primary-main/20"
                />
              </div>
              <p className="text-[10px] text-muted-main">
                Tip: Default password is <code className="bg-bg-main px-1 py-0.5 rounded text-primary-main">mqboyspg2026</code>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-primary-main hover:bg-primary-hover text-white font-semibold rounded-xl shadow-lg shadow-primary-main/15 hover:shadow-primary-main/25 transition-all duration-300 cursor-pointer disabled:opacity-75"
            >
              {loading ? (
                <>
                  <Loader size={18} className="animate-spin" />
                  Verifying...
                </>
              ) : (
                "Authenticate Account"
              )}
            </button>
          </form>
        </div>
      </main>

      {/* Footer copyright */}
      <footer className="text-center py-6 text-xs text-muted-main">
        <p>© {new Date().getFullYear()} MQBoysPG. Secure Administrative Access.</p>
      </footer>
    </div>
  );
}
