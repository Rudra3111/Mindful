import React from 'react';
import { Sparkles, Flame, Shield, Award, Crown } from 'lucide-react';
import { SubscriptionState } from '../types';

interface NavbarProps {
  points: number;
  streak: number;
  subscription: SubscriptionState;
  activeTab: string;
  onNavigate: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  points,
  streak,
  subscription,
  activeTab,
  onNavigate,
}) => {
  return (
    <header className="sticky top-0 z-30 w-full bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800/80 px-4 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Brand Logo & Opal Stone Aesthetic */}
        <div
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="relative w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-300 p-[1.5px] shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-neutral-950 rounded-[10px] flex items-center justify-center">
              <span className="text-sm font-black bg-gradient-to-tr from-emerald-400 to-cyan-300 bg-clip-text text-transparent">
                M
              </span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-base tracking-tight text-white group-hover:text-emerald-400 transition-colors">
                Mindful
              </span>
              <span className="text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                v2.0
              </span>
            </div>
          </div>
        </div>

        {/* Quick Badges: Points, Streak, Subscription */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Plan Pill */}
          <button
            onClick={() => onNavigate('premium')}
            className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all ${
              subscription.plan === 'pro'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 hover:bg-amber-500/25'
                : subscription.plan === 'plus'
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25'
                : 'bg-neutral-800 text-neutral-400 border border-neutral-700 hover:text-white'
            }`}
          >
            <Crown className="w-3 h-3" />
            <span className="capitalize">{subscription.plan}</span>
          </button>

          {/* Streak Counter */}
          <div
            title={`${streak} day focus streak`}
            className="flex items-center gap-1 px-2.5 py-1 bg-neutral-900 border border-neutral-800 rounded-full text-xs font-medium text-orange-400"
          >
            <Flame className="w-3.5 h-3.5 fill-orange-500 text-orange-500 animate-pulse" />
            <span>{streak}d</span>
          </div>

          {/* Mindful Points Badge */}
          <button
            onClick={() => onNavigate('rewards')}
            className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 hover:from-amber-500/30 hover:to-yellow-500/30 border border-amber-500/30 rounded-full text-xs font-bold text-amber-300 shadow-sm transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{points.toLocaleString()} pts</span>
          </button>
        </div>
      </div>
    </header>
  );
};
