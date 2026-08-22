import React, { useState, useEffect } from 'react';
import {
  Grid,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Plus,
  Clock,
  Lock,
  Unlock,
  Sparkles,
  AlertTriangle,
  Smartphone,
  Check,
  X,
} from 'lucide-react';
import { StorageService } from '../services/storage';
import { TrackedApp, BlockRule, AppCategory } from '../types';

export const MyApps: React.FC = () => {
  const [apps, setApps] = useState<TrackedApp[]>([]);
  const [rules, setRules] = useState<BlockRule[]>([]);
  const [blockedModalApp, setBlockedModalApp] = useState<TrackedApp | null>(null);
  const [showAddAppModal, setShowAddAppModal] = useState<boolean>(false);

  // New App Form
  const [newAppName, setNewAppName] = useState('');
  const [newAppCategory, setNewAppCategory] = useState<AppCategory>('social');
  const [newAppMinutes, setNewAppMinutes] = useState(30);

  const loadData = () => {
    setApps(StorageService.getTrackedApps());
    setRules(StorageService.getBlockRules());
  };

  useEffect(() => {
    loadData();
    const handleAppsUpdate = () => loadData();
    const handleRulesUpdate = () => loadData();

    window.addEventListener('mindful_apps_updated', handleAppsUpdate);
    window.addEventListener('mindful_block_rules_updated', handleRulesUpdate);

    return () => {
      window.removeEventListener('mindful_apps_updated', handleAppsUpdate);
      window.removeEventListener('mindful_block_rules_updated', handleRulesUpdate);
    };
  }, []);

  const handleToggleBlock = (appId: string) => {
    StorageService.toggleAppBlock(appId);
  };

  const handleToggleRule = (ruleId: string) => {
    StorageService.toggleBlockRule(ruleId);
  };

  const handleSimulateOpenApp = (app: TrackedApp) => {
    // Check if app is blocked directly or via active rules
    const activeRuleBlocking = rules.some(
      (r) => r.active && r.blockedAppIds.includes(app.id)
    );

    if (app.isBlocked || activeRuleBlocking) {
      setBlockedModalApp(app);
    } else {
      // Simulate normal usage
      alert(`Simulating launch of ${app.name} (${app.category}). No blocker active.`);
    }
  };

  const handleAddNewApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAppName.trim()) return;

    const newApp: TrackedApp = {
      id: `custom-${Date.now()}`,
      name: newAppName.trim(),
      category: newAppCategory,
      dailyMinutes: Number(newAppMinutes) || 15,
      iconName: 'Smartphone',
      iconColor: '#3B82F6',
      isBlocked: newAppCategory === 'social' || newAppCategory === 'entertainment',
    };

    const currentApps = StorageService.getTrackedApps();
    StorageService.setTrackedApps([newApp, ...currentApps]);
    setShowAddAppModal(false);
    setNewAppName('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <span>My Apps & Rules</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Distraction Shield
            </span>
          </h1>
          <p className="text-sm text-neutral-400 mt-0.5">
            Monitor real-time application usage and activate automated blocking schedules.
          </p>
        </div>

        <button
          onClick={() => setShowAddAppModal(true)}
          className="px-3.5 py-2 bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white rounded-xl flex items-center gap-1.5 border border-neutral-700 transition-colors self-start"
        >
          <Plus className="w-4 h-4" />
          Add Tracked App
        </button>
      </div>

      {/* Rules Grid (Inspired by Opal Rules: Work Time, Weekend Zen, Deep Study) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-neutral-400">
            Automated Blocking Rules
          </h2>
          <span className="text-xs text-neutral-400 font-mono">
            {rules.filter((r) => r.active).length} active shields
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {rules.map((rule) => {
            return (
              <div
                key={rule.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                  rule.active
                    ? 'bg-neutral-900 border-emerald-500/40 shadow-lg shadow-emerald-500/5'
                    : 'bg-neutral-950/80 border-neutral-800 opacity-80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs ${
                          rule.active
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        <Shield className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-xs font-bold text-white">{rule.name}</span>
                    </div>

                    <button
                      onClick={() => handleToggleRule(rule.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        rule.active
                          ? 'bg-emerald-500 text-neutral-950 shadow-sm'
                          : 'bg-neutral-800 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {rule.active ? 'Active' : 'Off'}
                    </button>
                  </div>

                  <p className="text-xs text-neutral-400 leading-relaxed mb-3">
                    {rule.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400">
                  <span>{rule.schedule}</span>
                  <span className="text-emerald-400 font-semibold">
                    {rule.blockedAppIds.length} apps locked
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* App Usage List */}
      <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-cyan-400" />
            Tracked Applications & Screen Time
          </h2>
          <span className="text-xs text-neutral-400">Click app to test distraction shield</span>
        </div>

        <div className="divide-y divide-neutral-900">
          {apps.map((app) => {
            const isBlockedByRule = rules.some(
              (r) => r.active && r.blockedAppIds.includes(app.id)
            );
            const isCurrentlyBlocked = app.isBlocked || isBlockedByRule;

            return (
              <div
                key={app.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div
                  onClick={() => handleSimulateOpenApp(app)}
                  className="flex items-center gap-3 cursor-pointer group flex-1"
                >
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-white text-sm shrink-0 transition-transform group-hover:scale-105 shadow-inner"
                    style={{ backgroundColor: `${app.iconColor}25`, color: app.iconColor, border: `1px solid ${app.iconColor}40` }}
                  >
                    {app.name.charAt(0)}
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm group-hover:text-cyan-300 transition-colors">
                        {app.name}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                          app.category === 'productive'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : app.category === 'educational'
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            : app.category === 'social'
                            ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                            : 'bg-purple-500/15 text-purple-400 border border-purple-500/30'
                        }`}
                      >
                        {app.category}
                      </span>
                    </div>

                    <div className="text-[11px] text-neutral-400 flex items-center gap-2">
                      <span>Today: <strong className="text-neutral-200">{app.dailyMinutes} min</strong></span>
                      {app.limitMinutes && (
                        <span>&bull; Limit: {app.limitMinutes} min</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right controls: Blocker toggle & Test button */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSimulateOpenApp(app)}
                    className="px-2.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-[11px] text-neutral-300 border border-neutral-800 transition-colors"
                  >
                    Test Open
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleBlock(app.id)}
                    className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 text-xs transition-all ${
                      isCurrentlyBlocked
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : 'bg-neutral-800 text-neutral-400 hover:text-white border border-neutral-700'
                    }`}
                  >
                    {isCurrentlyBlocked ? (
                      <>
                        <Lock className="w-3 h-3 text-rose-400" />
                        <span>Shielded</span>
                      </>
                    ) : (
                      <>
                        <Unlock className="w-3 h-3 text-neutral-400" />
                        <span>Allow</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Simulated Distraction Shield Modal (When user clicks a blocked app) */}
      {blockedModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-sm bg-neutral-950 border-2 border-emerald-500/40 rounded-3xl p-6 text-center space-y-4 shadow-2xl shadow-emerald-500/10">
            <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto text-2xl animate-pulse">
              🛡️
            </div>

            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">{blockedModalApp.name} is Shielded</h3>
              <p className="text-xs text-neutral-400">
                You enabled mindful app blocking to protect your focus flow.
              </p>
            </div>

            <div className="p-3.5 bg-neutral-900/80 border border-neutral-800 rounded-2xl text-xs text-neutral-300 italic">
              &ldquo;Pause and take one deep breath. Is opening this app worth breaking your focus streak?&rdquo;
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => setBlockedModalApp(null)}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-xs rounded-xl transition-all shadow-lg shadow-emerald-500/20"
              >
                Stay Mindful & Return to Focus
              </button>

              <button
                onClick={() => {
                  handleToggleBlock(blockedModalApp.id);
                  setBlockedModalApp(null);
                }}
                className="w-full py-2 text-neutral-400 hover:text-white text-[11px] font-medium"
              >
                Emergency Unblock (15 min)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Custom App Modal */}
      {showAddAppModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-6 text-neutral-100 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-base font-bold text-white">Add App to Screen Time Tracking</h3>
              <button
                onClick={() => setShowAddAppModal(false)}
                className="p-1 text-neutral-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddNewApp} className="space-y-3 text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">App Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Duolingo, X / Twitter"
                  value={newAppName}
                  onChange={(e) => setNewAppName(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">Category</label>
                <select
                  value={newAppCategory}
                  onChange={(e) => setNewAppCategory(e.target.value as AppCategory)}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="social">Social Media</option>
                  <option value="entertainment">Entertainment</option>
                  <option value="productive">Productive</option>
                  <option value="educational">Educational</option>
                  <option value="utility">Utility</option>
                </select>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Estimated Daily Usage (Minutes)
                </label>
                <input
                  type="number"
                  min="5"
                  max="360"
                  value={newAppMinutes}
                  onChange={(e) => setNewAppMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAppModal(false)}
                  className="w-1/2 py-2.5 bg-neutral-800 text-neutral-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-neutral-950 rounded-xl font-bold"
                >
                  Save App
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
