import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Calendar,
  Clock,
  Flame,
  Sparkles,
  Lock,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { StorageService } from '../services/storage';
import { DailyReport, SubscriptionState } from '../types';

interface ReportsPageProps {
  onNavigate: (tab: string) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ onNavigate }) => {
  const [timeframe, setTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [subscription, setSubscription] = useState<SubscriptionState>({ plan: 'free', status: 'active' });

  useEffect(() => {
    setReports(StorageService.getDailyReports());
    setSubscription(StorageService.getSubscription());
  }, []);

  const totalFocusMinutes = reports.reduce((s, r) => s + r.focusMinutes, 0);
  const totalScreenMinutes = reports.reduce((s, r) => s + r.screenTimeMinutes, 0);
  const totalPoints = reports.reduce((s, r) => s + r.pointsEarned, 0);
  const avgDailyFocusMinutes = Math.round(totalFocusMinutes / (reports.length || 1));

  const isPlusOrPro = subscription.plan === 'plus' || subscription.plan === 'pro';

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <span>Wellness Reports</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Analytics
            </span>
          </h1>
          <p className="text-sm text-neutral-400 mt-0.5">
            Daily, weekly, and monthly screen time patterns and focus metrics.
          </p>
        </div>

        {/* Timeframe selector */}
        <div className="flex items-center gap-1 p-1 bg-neutral-900 border border-neutral-800 rounded-xl self-start">
          {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                timeframe === tf
                  ? 'bg-neutral-800 text-white shadow-sm'
                  : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Top 4 Core Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 bg-neutral-900/80 border border-neutral-800 rounded-2xl space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            Total Focus Time
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            {Math.floor(totalFocusMinutes / 60)}h {totalFocusMinutes % 60}m
          </div>
          <div className="text-[10px] text-emerald-400 font-medium">▲ +18% vs last week</div>
        </div>

        <div className="p-4 bg-neutral-900/80 border border-neutral-800 rounded-2xl space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            Avg Focus / Day
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            {avgDailyFocusMinutes} min
          </div>
          <div className="text-[10px] text-neutral-400 font-medium">Consistency: High</div>
        </div>

        <div className="p-4 bg-neutral-900/80 border border-neutral-800 rounded-2xl space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
            Focus Streak
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            7 Days
          </div>
          <div className="text-[10px] text-orange-400 font-medium">Unbroken streak</div>
        </div>

        <div className="p-4 bg-neutral-900/80 border border-neutral-800 rounded-2xl space-y-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            Points Earned
          </div>
          <div className="text-2xl font-extrabold text-white font-mono">
            +{totalPoints}
          </div>
          <div className="text-[10px] text-amber-400 font-medium">From ≥60m sessions</div>
        </div>
      </div>

      {/* Visual Chart: Screen Time vs Focus Time */}
      <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-400" />
              Focus Time vs Screen Time (Weekly)
            </h3>
            <p className="text-xs text-neutral-400">
              Comparing deep productive focus sessions against overall device screen time.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-emerald-500 inline-block" />
              <span className="text-neutral-300">Focus Time</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-neutral-700 inline-block" />
              <span className="text-neutral-400">Total Screen</span>
            </div>
          </div>
        </div>

        {/* CSS Visual Bar Graph */}
        <div className="pt-6 pb-2 grid grid-cols-7 gap-2 sm:gap-4 items-end h-56 border-b border-neutral-800/80">
          {reports.map((item, index) => {
            const maxVal = 320;
            const focusHeight = Math.min(100, Math.round((item.focusMinutes / maxVal) * 100));
            const screenHeight = Math.min(100, Math.round((item.screenTimeMinutes / maxVal) * 100));

            return (
              <div key={index} className="flex flex-col items-center gap-2 h-full justify-end group">
                <div className="w-full flex items-end justify-center gap-1 sm:gap-1.5 h-full">
                  {/* Screen Time Bar */}
                  <div
                    className="w-3 sm:w-5 bg-neutral-800 hover:bg-neutral-700 rounded-t-lg transition-all"
                    style={{ height: `${screenHeight}%` }}
                    title={`${item.dayLabel}: ${item.screenTimeMinutes}m total screen`}
                  />
                  {/* Focus Time Bar */}
                  <div
                    className="w-3 sm:w-5 bg-gradient-to-t from-emerald-600 to-emerald-400 hover:from-emerald-500 hover:to-emerald-300 rounded-t-lg transition-all shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                    style={{ height: `${focusHeight}%` }}
                    title={`${item.dayLabel}: ${item.focusMinutes}m deep focus`}
                  />
                </div>
                <span className="text-xs font-mono text-neutral-400 group-hover:text-white">
                  {item.dayLabel}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex justify-between items-center text-xs text-neutral-400 pt-2">
          <span>7-Day Summary: <strong>{totalFocusMinutes} min</strong> focused</span>
          <span>Screen efficiency: <strong className="text-emerald-400">68%</strong></span>
        </div>
      </div>

      {/* Plus / Pro Advanced Behavioral Insights Card */}
      <div className="p-6 bg-neutral-900/60 border border-neutral-800 rounded-3xl space-y-4 relative overflow-hidden">
        {!isPlusOrPro && (
          <div className="absolute inset-0 bg-neutral-950/70 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center p-6 text-center space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/40">
              <Lock className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-base font-bold text-white">Unlock Weekly Behavioral Insights</h4>
              <p className="text-xs text-neutral-400 max-w-sm">
                Plus and Pro members receive peak distraction time heatmaps, AI habit trends, and weekly focus coaching reports.
              </p>
            </div>
            <button
              onClick={() => onNavigate('premium')}
              className="py-2.5 px-5 bg-cyan-400 hover:bg-cyan-300 text-neutral-950 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 transition-all"
            >
              <span>Upgrade to Plus (₹100/mo)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Weekly Behavioral & Distraction Pattern
          </h3>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            Plus / Pro Insight
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-1">
            <div className="text-xs font-semibold text-neutral-300">Peak Distraction Hours</div>
            <div className="text-sm font-bold text-amber-400 font-mono">03:00 PM – 05:00 PM</div>
            <p className="text-[11px] text-neutral-400">Frequent context switches occur in late afternoon.</p>
          </div>

          <div className="p-3.5 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-1">
            <div className="text-xs font-semibold text-neutral-300">Best Focus Window</div>
            <div className="text-sm font-bold text-emerald-400 font-mono">08:00 AM – 11:30 AM</div>
            <p className="text-[11px] text-neutral-400">Longest uninterrupted sessions recorded in morning.</p>
          </div>

          <div className="p-3.5 bg-neutral-950 border border-neutral-800 rounded-2xl space-y-1">
            <div className="text-xs font-semibold text-neutral-300">Nudge Effectiveness</div>
            <div className="text-sm font-bold text-cyan-400 font-mono">84% Success</div>
            <p className="text-[11px] text-neutral-400">Shield prompts prevented 38 distraction pickups.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
