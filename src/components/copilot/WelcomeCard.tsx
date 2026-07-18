import React, { useEffect, useState } from "react";
import { Sparkles, Brain, AlertCircle, CheckCircle2, TrendingUp, Calendar, Utensils } from "lucide-react";

interface SummaryStats {
  occupancyRate: number;
  newBookings: number;
  rentCollectedToday: number;
  pendingApprovals: number;
  checkoutsTomorrow: number;
  dinner: string;
}

export default function WelcomeCard() {
  const [stats, setStats] = useState<SummaryStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/copilot/summary");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (e) {
        console.error("Failed to load summary stats:", e);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  // Determine greeting based on current local time
  const hr = new Date().getHours();
  const greeting = hr < 12 ? "Good morning!" : hr < 17 ? "Good afternoon!" : "Good evening!";

  return (
    <div className="p-6 bg-gradient-to-tr from-accent-main/5 via-card-main to-secondary-main/5 border border-border-main rounded-3xl space-y-5 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-accent-main/10 flex items-center justify-center text-accent-main shadow-inner">
          <Brain size={20} className="animate-pulse" />
        </div>
        <div>
          <h4 className="font-poppins font-black text-sm tracking-tight text-text-main">
            PG Copilot Assistant
          </h4>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-accent-main/5 text-[9px] font-extrabold uppercase tracking-widest text-accent-main border border-accent-main/10">
            <Sparkles size={9} />
            Live Dashboard Sync
          </span>
        </div>
      </div>

      <div className="border-t border-border-main pt-4 space-y-3">
        <h5 className="text-[10px] font-extrabold uppercase tracking-wider text-muted-main">
          Smart Summary
        </h5>
        
        {loading ? (
          <div className="space-y-2.5 animate-pulse">
            <div className="h-4 bg-border-main/50 rounded-xl w-3/4"></div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <div className="h-10 bg-border-main/50 rounded-2xl"></div>
              <div className="h-10 bg-border-main/50 rounded-2xl"></div>
              <div className="h-10 bg-border-main/50 rounded-2xl"></div>
              <div className="h-10 bg-border-main/50 rounded-2xl"></div>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            <p className="text-xs text-text-main leading-relaxed font-medium">
              "{greeting} Here's today's report:"
            </p>
            
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 bg-bg-main/40 border border-border-main/40 rounded-2xl flex flex-col justify-between shadow-sm">
                <span className="text-[10px] text-muted-main font-bold">Occupancy</span>
                <span className="text-sm font-black text-accent-main pt-1">
                  {stats?.occupancyRate}%
                </span>
              </div>
              
              <div className="p-3 bg-bg-main/40 border border-border-main/40 rounded-2xl flex flex-col justify-between shadow-sm">
                <span className="text-[10px] text-muted-main font-bold">New Bookings</span>
                <span className="text-sm font-black text-blue-500 pt-1">
                  {stats?.newBookings} entries
                </span>
              </div>
              
              <div className="p-3 bg-bg-main/40 border border-border-main/40 rounded-2xl flex flex-col justify-between shadow-sm">
                <span className="text-[10px] text-muted-main font-bold">Rent Collected</span>
                <span className="text-sm font-black text-emerald-500 pt-1">
                  ₹{stats?.rentCollectedToday.toLocaleString("en-IN")}
                </span>
              </div>
              
              <div className="p-3 bg-bg-main/40 border border-border-main/40 rounded-2xl flex flex-col justify-between shadow-sm">
                <span className="text-[10px] text-muted-main font-bold">Pending Approval</span>
                <span className="text-sm font-black text-amber-500 pt-1">
                  {stats?.pendingApprovals} requests
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-bg-main/20 border border-border-main/25 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-main font-bold">
                <Calendar size={13} className="text-rose-500" />
                <span>Checkouts Tomorrow: {stats?.checkoutsTomorrow} residents</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-main font-bold">
                <Utensils size={13} className="text-purple-500" />
                <span>Dinner Menu: <span className="text-text-main font-black">{stats?.dinner}</span></span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
