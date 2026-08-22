import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Flame,
  Clock,
  Play,
  TrendingUp,
  Layers,
  ArrowRight,
  Target,
  Smartphone,
  Shield,
  Zap,
} from 'lucide-react';
import { StorageService } from '../services/storage';
import { SubscriptionState, TrackedApp, UserGoals } from '../types';

interface DashboardProps {
  onNavigate: (tab: string) => void;
}

type DashboardLayer = 'focus' | 'progress' | 'apps' | 'insights';

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [points, setPoints] = useState<number>(1250);
  const [streak, setStreak] = useState<number>(7);
  const [subscription, setSubscription] = useState<SubscriptionState>({ plan: 'free', status: 'active' });
  const [goals, setGoals] = useState<UserGoals>(StorageService.getUserGoals());
  const [apps, setApps] = useState<TrackedApp[]>([]);
  const [activeLayer, setActiveLayer] = useState<DashboardLayer>('focus');

  const loadData = () => {
    setPoints(StorageService.getPoints());
    setStreak(StorageService.getStreak());
    setSubscription(StorageService.getSubscription());
    setGoals(StorageService.getUserGoals());
    setApps(StorageService.getTrackedApps());
  };

  useEffect(() => {
    loadData();

    const handlePoints = () => setPoints(StorageService.getPoints());
    const handleSub = () => setSubscription(StorageService.getSubscription());
    const handleApps = () => setApps(StorageService.getTrackedApps());

    window.addEventListener('mindful_points_updated', handlePoints);
    window.addEventListener('mindful_subscription_updated', handleSub);
    window.addEventListener('mindful_apps_updated', handleApps);

    return () => {
      window.removeEventListener('mindful_points_updated', handlePoints);
      window.removeEventListener('mindful_subscription_updated', handleSub);
      window.removeEventListener('mindful_apps_updated', handleApps);
    };
  }, []);

  // Time-aware greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning 👋';
    if (hour < 18) return 'Good Afternoon 👋';
    return 'Good Evening 👋';
  };

  // Compute total screen time from tracked apps
  const totalScreenMinutes = apps.reduce((sum, a) => sum + a.dailyMinutes, 0);
  const screenHours = Math.floor(totalScreenMinutes / 60);
  const screenMins = totalScreenMinutes % 60;

  // Category breakdown calculations
  const categories: Record<string, number> = {
    productive: 0,
    social: 0,
    entertainment: 0,
    educational: 0,
  };

  apps.forEach((a) => {
    if (categories[a.category] !== undefined) {
      categories[a.category] += a.dailyMinutes;
    }
  });

  const productiveMinutes = categories.productive + categories.educational;
  const distractingMinutes = categories.social + categories.entertainment;
  const focusGoalMinutes = goals.dailyFocusTargetMinutes || 120;
  const focusProgressPercent = Math.min(100, Math.round((productiveMinutes / focusGoalMinutes) * 100));

  // Wellness score calculation (35 - 100)
  const wellnessScore = Math.min(
    100,
    Math.max(
      35,
      Math.round(
        60 +
          (productiveMinutes / (totalScreenMinutes || 1)) * 30 -
          (distractingMinutes > 120 ? 15 : 0) +
          (streak >= 5 ? 10 : 5)
      )
    )
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* ─────────────────────────────────────────────────────────────
          LAYER 1: OVERVIEW (Simple & uncluttered first screen)
      ────────────────────────────────────────────────────────────── */}
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {getGreeting()}
        </h1>
        <p className="text-sm text-neutral-400">
          Your daily focus and wellness snapshot.
        </p>
      </div>

      {/* 4 Clean Core Metric Tiles (Answers "How am I doing?") */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Focus Tile */}
        <button
          type="button"
          onClick={() => setActiveLayer('focus')}
          className={`p-4 rounded-2xl border text-left transition-all group ${
            activeLayer === 'focus'
              ? 'bg-neutral-900 border-emerald-500/50 shadow-sm ring-1 ring-emerald-500/30'
              : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900'
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center justify-between mb-1.5">
            <span>Focus</span>
            <Clock className={`w-3.5 h-3.5 ${activeLayer === 'focus' ? 'text-emerald-400' : 'text-neutral-500'}`} />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {productiveMinutes}m
          </div>
          <div className="text-[11px] text-emerald-400 mt-1 font-medium">
            2 Sessions
          </div>
        </button>

        {/* Points Tile */}
        <button
          type="button"
          onClick={() => onNavigate('rewards')}
          className="p-4 rounded-2xl border border-neutral-800 bg-neutral-900/60 hover:bg-neutral-900 hover:border-amber-500/40 text-left transition-all group"
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center justify-between mb-1.5">
            <span>Points</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono group-hover:text-amber-300 transition-colors">
            {points.toLocaleString()}
          </div>
          <div className="text-[11px] text-amber-400 mt-1 font-medium flex items-center gap-0.5">
            Redeem &rarr;
          </div>
        </button>

        {/* Streak Tile */}
        <button
          type="button"
          onClick={() => setActiveLayer('progress')}
          className={`p-4 rounded-2xl border text-left transition-all group ${
            activeLayer === 'progress'
              ? 'bg-neutral-900 border-orange-500/50 shadow-sm ring-1 ring-orange-500/30'
              : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900'
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center justify-between mb-1.5">
            <span>Streak</span>
            <Flame className={`w-3.5 h-3.5 ${activeLayer === 'progress' ? 'text-orange-400 fill-orange-400' : 'text-neutral-500'}`} />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {streak} Days
          </div>
          <div className="text-[11px] text-orange-400 mt-1 font-medium">
            Active
          </div>
        </button>

        {/* Progress Tile */}
        <button
          type="button"
          onClick={() => setActiveLayer('progress')}
          className={`p-4 rounded-2xl border text-left transition-all group ${
            activeLayer === 'progress'
              ? 'bg-neutral-900 border-cyan-500/50 shadow-sm ring-1 ring-cyan-500/30'
              : 'bg-neutral-900/60 border-neutral-800 hover:border-neutral-700 hover:bg-neutral-900'
          }`}
        >
          <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 flex items-center justify-between mb-1.5">
            <span>Progress</span>
            <TrendingUp className={`w-3.5 h-3.5 ${activeLayer === 'progress' ? 'text-cyan-400' : 'text-neutral-500'}`} />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {focusProgressPercent}%
          </div>
          <div className="text-[11px] text-cyan-400 mt-1 font-medium">
            Daily Goal
          </div>
        </button>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          FLOW / LAYER SELECTOR (Progressive disclosure tabs)
      ────────────────────────────────────────────────────────────── */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Explore Details
          </span>
          <span className="text-xs text-neutral-500">
            Select a layer to view details
          </span>
        </div>

        {/* Clean Pill Layer Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-neutral-900/90 border border-neutral-800 rounded-2xl overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveLayer('focus')}
            className={`flex-1 min-w-[70px] py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              activeLayer === 'focus'
                ? 'bg-neutral-800 text-white shadow-sm border border-neutral-700'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Focus</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveLayer('progress')}
            className={`flex-1 min-w-[80px] py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              activeLayer === 'progress'
                ? 'bg-neutral-800 text-white shadow-sm border border-neutral-700'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Progress</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveLayer('apps')}
            className={`flex-1 min-w-[70px] py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              activeLayer === 'apps'
                ? 'bg-neutral-800 text-white shadow-sm border border-neutral-700'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Apps</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveLayer('insights')}
            className={`flex-1 min-w-[80px] py-2 px-3 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
              activeLayer === 'insights'
                ? 'bg-neutral-800 text-white shadow-sm border border-neutral-700'
                : 'text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Insights</span>
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          LAYER DETAILS CONTAINER (Smooth progressive display)
      ────────────────────────────────────────────────────────────── */}
      <div className="bg-neutral-900/60 border border-neutral-800 rounded-3xl p-5 sm:p-6 transition-all duration-200 animate-fadeIn">
        {/* ────── LAYER 2: FOCUS ────── */}
        {activeLayer === 'focus' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800/80">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-400" />
                  Focus Overview
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Deep work sessions and time spent without distractions today.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('focus')}
                className="py-2 px-4 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/20 self-start sm:self-auto"
              >
                <Play className="w-3.5 h-3.5 fill-neutral-950" />
                Launch Focus Mode
              </button>
            </div>

            {/* Simple 3-Metric Focus Grid */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl">
                <div className="text-[11px] font-semibold text-neutral-400 uppercase">Today</div>
                <div className="text-lg sm:text-xl font-bold text-white font-mono mt-0.5">
                  2 Sessions
                </div>
                <div className="text-[10px] text-neutral-500 mt-0.5">Recorded</div>
              </div>

              <div className="p-3.5 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl">
                <div className="text-[11px] font-semibold text-neutral-400 uppercase">Time</div>
                <div className="text-lg sm:text-xl font-bold text-emerald-400 font-mono mt-0.5">
                  {productiveMinutes} min
                </div>
                <div className="text-[10px] text-neutral-500 mt-0.5">Deep focus</div>
              </div>

              <div className="p-3.5 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl">
                <div className="text-[11px] font-semibold text-neutral-400 uppercase">Goal</div>
                <div className="text-lg sm:text-xl font-bold text-white font-mono mt-0.5">
                  {focusProgressPercent >= 100 ? 'Complete' : 'In Progress'}
                </div>
                <div className="text-[10px] text-neutral-500 mt-0.5">
                  {focusGoalMinutes} min target
                </div>
              </div>
            </div>

            {/* Focus session points helper */}
            <div className="p-3 bg-neutral-950/50 border border-neutral-800/70 rounded-2xl flex items-center justify-between text-xs text-neutral-400">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Complete ≥60m session to earn <strong>+50 points</strong>
              </span>
              <button
                type="button"
                onClick={() => onNavigate('focus')}
                className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                Start now &rarr;
              </button>
            </div>
          </div>
        )}

        {/* ────── LAYER 3: PROGRESS ────── */}
        {activeLayer === 'progress' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800/80">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  Progress & Habit
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Daily completion and screen time limit tracking.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('reports')}
                className="py-1.5 px-3 bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white rounded-xl flex items-center gap-1 transition-colors self-start sm:self-auto"
              >
                <span>Full Reports</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Simple 3-Metric Progress Grid */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl">
                <div className="text-[11px] font-semibold text-neutral-400 uppercase">Today</div>
                <div className="text-lg sm:text-xl font-bold text-cyan-400 font-mono mt-0.5">
                  {focusProgressPercent}%
                </div>
                <div className="text-[10px] text-neutral-500 mt-0.5">{productiveMinutes}m / {focusGoalMinutes}m</div>
              </div>

              <div className="p-3.5 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl">
                <div className="text-[11px] font-semibold text-neutral-400 uppercase">Week</div>
                <div className="text-lg sm:text-xl font-bold text-emerald-400 font-mono mt-0.5">
                  68%
                </div>
                <div className="text-[10px] text-neutral-500 mt-0.5">Avg consistency</div>
              </div>

              <div className="p-3.5 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl">
                <div className="text-[11px] font-semibold text-neutral-400 uppercase">Streak</div>
                <div className="text-lg sm:text-xl font-bold text-orange-400 font-mono mt-0.5">
                  {streak} Days
                </div>
                <div className="text-[10px] text-neutral-500 mt-0.5">Unbroken</div>
              </div>
            </div>

            {/* Screen Time Limit Bar */}
            <div className="p-4 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl space-y-2">
              <div className="flex justify-between text-xs text-neutral-300">
                <span className="font-medium">Screen Time vs Daily Limit</span>
                <span className="font-mono text-neutral-400">
                  {screenHours}h {screenMins}m / {Math.floor(goals.dailyScreenTimeLimitMinutes / 60)}h limit
                </span>
              </div>
              <div className="w-full h-2.5 bg-neutral-900 rounded-full overflow-hidden border border-neutral-800">
                <div
                  className="h-full bg-cyan-400 rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.min(100, (totalScreenMinutes / goals.dailyScreenTimeLimitMinutes) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ────── LAYER 4: APPS & GOALS ────── */}
        {activeLayer === 'apps' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800/80">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-cyan-400" />
                  Apps & Screen Time
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Category breakdown and top used applications today.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('apps')}
                className="py-1.5 px-3 bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white rounded-xl flex items-center gap-1 transition-colors self-start sm:self-auto"
              >
                <span>Shield Rules</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {/* Category Breakdown 4-Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl">
                <div className="text-[11px] text-emerald-400 font-semibold">Productive</div>
                <div className="text-base font-bold text-white font-mono mt-0.5">{categories.productive}m</div>
              </div>

              <div className="p-3 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl">
                <div className="text-[11px] text-amber-400 font-semibold">Educational</div>
                <div className="text-base font-bold text-white font-mono mt-0.5">{categories.educational}m</div>
              </div>

              <div className="p-3 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl">
                <div className="text-[11px] text-rose-400 font-semibold">Social</div>
                <div className="text-base font-bold text-white font-mono mt-0.5">{categories.social}m</div>
              </div>

              <div className="p-3 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl">
                <div className="text-[11px] text-purple-400 font-semibold">Entertainment</div>
                <div className="text-base font-bold text-white font-mono mt-0.5">{categories.entertainment}m</div>
              </div>
            </div>

            {/* Top Apps List */}
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                Top Used Apps
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {apps.slice(0, 3).map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between p-2.5 bg-neutral-950/60 rounded-xl border border-neutral-800/60 text-xs"
                  >
                    <span className="text-neutral-200 font-medium">{app.name}</span>
                    <span className="font-mono text-neutral-400">{app.dailyMinutes}m</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ────── LAYER 5: INSIGHTS ────── */}
        {activeLayer === 'insights' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-800/80">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Wellness Insights
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Daily balance score and behavioral focus patterns.
                </p>
              </div>

              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 self-start sm:self-auto">
                Balanced Day
              </span>
            </div>

            {/* Score & Pattern Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl flex flex-col justify-between">
                <div className="text-[11px] font-semibold text-neutral-400 uppercase">Score</div>
                <div className="text-3xl font-black text-emerald-400 font-mono my-1">
                  {wellnessScore} <span className="text-xs text-neutral-500 font-normal">/ 100</span>
                </div>
                <div className="text-[11px] text-emerald-400 font-medium">▲ +4 from yesterday</div>
              </div>

              <div className="p-4 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl flex flex-col justify-between">
                <div className="text-[11px] font-semibold text-neutral-400 uppercase">Best Focus</div>
                <div className="text-sm font-bold text-white font-mono my-1">
                  08:00 AM – 11:30 AM
                </div>
                <div className="text-[11px] text-neutral-400">Peak morning productivity</div>
              </div>

              <div className="p-4 bg-neutral-950/80 border border-neutral-800/80 rounded-2xl flex flex-col justify-between">
                <div className="text-[11px] font-semibold text-neutral-400 uppercase">Distraction</div>
                <div className="text-sm font-bold text-amber-400 font-mono my-1">
                  03:00 PM – 05:00 PM
                </div>
                <div className="text-[11px] text-neutral-400">Late afternoon dips</div>
              </div>
            </div>

            <div className="text-xs text-neutral-400 leading-relaxed bg-neutral-950/60 p-3 rounded-2xl border border-neutral-800/70 flex items-center gap-2">
              <span className="text-base">💡</span>
              <span>
                <strong className="text-neutral-200">Tip:</strong> Your focus is up 22% compared to last week. Keep your session active to maintain your 7-day streak.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
