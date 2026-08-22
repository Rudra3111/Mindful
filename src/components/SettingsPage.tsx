import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Crown,
  Sparkles,
  Database,
  RotateCcw,
  Trash2,
  Bell,
  Target,
  Clock,
  Check,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { StorageService } from '../services/storage';
import { SubscriptionState, UserGoals } from '../types';

interface SettingsPageProps {
  onNavigate: (tab: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({ onNavigate }) => {
  const [subscription, setSubscription] = useState<SubscriptionState>({ plan: 'free', status: 'active' });
  const [points, setPoints] = useState<number>(1250);
  const [goals, setGoals] = useState<UserGoals>(StorageService.getUserGoals());
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const loadData = () => {
    setSubscription(StorageService.getSubscription());
    setPoints(StorageService.getPoints());
    setGoals(StorageService.getUserGoals());
  };

  useEffect(() => {
    loadData();
    const handleSub = () => setSubscription(StorageService.getSubscription());
    const handlePoints = () => setPoints(StorageService.getPoints());
    window.addEventListener('mindful_subscription_updated', handleSub);
    window.addEventListener('mindful_points_updated', handlePoints);
    return () => {
      window.removeEventListener('mindful_subscription_updated', handleSub);
      window.removeEventListener('mindful_points_updated', handlePoints);
    };
  }, []);

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.setUserGoals(goals);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleResetSampleData = () => {
    if (window.confirm('Reset all demo focus data, points, and history back to default?')) {
      StorageService.resetAllData();
      loadData();
      setResetNotice('Demo data restored to initial default state.');
      setTimeout(() => setResetNotice(null), 3000);
    }
  };

  const handleClearAllData = () => {
    if (window.confirm('Are you sure you want to clear all localStorage data?')) {
      localStorage.clear();
      StorageService.seedDefaultData();
      loadData();
      setResetNotice('Local storage cleared and re-initialized.');
      setTimeout(() => setResetNotice(null), 3000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <span>Settings</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-300 border border-neutral-700">
            Preferences
          </span>
        </h1>
        <p className="text-sm text-neutral-400 mt-0.5">
          Manage your subscription tier, daily screen time goals, and demo storage settings.
        </p>
      </div>

      {/* Subscription Tier Card */}
      <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
                Subscription Plan
              </div>
              <div className="text-lg font-bold text-white flex items-center gap-2">
                <span>Current Plan:</span>
                <span className="capitalize text-cyan-400 font-extrabold">{subscription.plan}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('premium')}
            className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-white rounded-xl border border-neutral-700 transition-colors"
          >
            Manage Plans
          </button>
        </div>

        <p className="text-xs text-neutral-400 leading-relaxed pt-2 border-t border-neutral-900">
          {subscription.plan === 'free'
            ? 'You are on the Free plan. Upgrade to Plus or Pro to unlock weekly behavioral insights and extended goal metrics.'
            : `You have active access to all ${subscription.plan.toUpperCase()} tier analytics and unlimited custom blocking rules.`}
        </p>
      </div>

      {/* Mindful Points Balance Card */}
      <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Mindful Points Balance
            </div>
            <div className="text-xl font-black text-amber-300">
              {points.toLocaleString()} Points
            </div>
          </div>
        </div>

        <button
          onClick={() => onNavigate('rewards')}
          className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold rounded-xl transition-colors self-start sm:self-auto"
        >
          View Rewards Wallet
        </button>
      </div>

      {/* Daily Goals & Preferences Form */}
      <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            Daily Wellness Targets & Reminders
          </h2>
        </div>

        <form onSubmit={handleSaveGoals} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Daily Screen Time Limit (Minutes)
              </label>
              <input
                type="number"
                min="60"
                max="720"
                step="15"
                value={goals.dailyScreenTimeLimitMinutes}
                onChange={(e) =>
                  setGoals({ ...goals, dailyScreenTimeLimitMinutes: Number(e.target.value) })
                }
                className="w-full px-3 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-white font-mono focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[11px] text-neutral-500 mt-0.5 block">
                Current: {Math.floor(goals.dailyScreenTimeLimitMinutes / 60)}h {goals.dailyScreenTimeLimitMinutes % 60}m
              </span>
            </div>

            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Daily Deep Focus Target (Minutes)
              </label>
              <input
                type="number"
                min="30"
                max="480"
                step="15"
                value={goals.dailyFocusTargetMinutes}
                onChange={(e) =>
                  setGoals({ ...goals, dailyFocusTargetMinutes: Number(e.target.value) })
                }
                className="w-full px-3 py-2.5 bg-neutral-900 border border-neutral-800 rounded-xl text-white font-mono focus:outline-none focus:border-emerald-500"
              />
              <span className="text-[11px] text-neutral-500 mt-0.5 block">
                Current: {Math.floor(goals.dailyFocusTargetMinutes / 60)}h {goals.dailyFocusTargetMinutes % 60}m
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between p-3.5 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-400" />
              <div>
                <div className="font-semibold text-white">Mindful Behavioral Nudges</div>
                <div className="text-[11px] text-neutral-400">
                  Receive gentle pauses when opening high-distraction apps.
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={goals.nudgesEnabled}
              onChange={(e) => setGoals({ ...goals, nudgesEnabled: e.target.checked })}
              className="w-4 h-4 accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            {savedSuccess ? (
              <span className="text-emerald-400 font-semibold flex items-center gap-1.5 text-xs">
                <Check className="w-4 h-4" /> Preferences saved!
              </span>
            ) : <span />}

            <button
              type="submit"
              className="py-2.5 px-5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold rounded-xl transition-all shadow-md shadow-emerald-500/20 active:scale-95"
            >
              Save Goals
            </button>
          </div>
        </form>
      </div>

      {/* Demo & Local Data Manager */}
      <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            Sample Data & Storage Controls
          </h2>
          <span className="text-xs text-neutral-400 font-mono">localStorage</span>
        </div>

        <p className="text-xs text-neutral-400 leading-relaxed">
          Mindful operates fully offline with instant browser <code className="text-emerald-400">localStorage</code>. You can load rich sample data for evaluations or reset anytime.
        </p>

        {resetNotice && (
          <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 font-semibold flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{resetNotice}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={handleResetSampleData}
            className="py-2.5 px-4 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 rounded-xl text-xs font-semibold text-white flex items-center gap-2 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
            Restore Sample / Demo Data
          </button>

          <button
            type="button"
            onClick={handleClearAllData}
            className="py-2.5 px-4 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 rounded-xl text-xs font-semibold text-rose-300 flex items-center gap-2 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
            Clear All Local Data
          </button>
        </div>
      </div>
    </div>
  );
};
