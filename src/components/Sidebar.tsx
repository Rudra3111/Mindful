import React from 'react';
import {
  LayoutDashboard,
  Timer,
  Grid,
  Gift,
  BarChart3,
  Crown,
  Settings,
} from 'lucide-react';

interface NavProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
}

export const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'focus', label: 'Focus Mode', icon: Timer, highlight: true },
  { id: 'apps', label: 'My Apps', icon: Grid },
  { id: 'rewards', label: 'Rewards', icon: Gift },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'premium', label: 'Premium', icon: Crown },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<NavProps> = ({ activeTab, onNavigate }) => {
  return (
    <aside className="hidden lg:flex flex-col w-60 shrink-0 border-r border-neutral-800/80 bg-neutral-950/60 p-4 space-y-6 min-h-[calc(100vh-61px)]">
      <div className="space-y-1">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400 px-3 py-2">
          Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-neutral-800/90 text-white font-semibold shadow-sm border border-neutral-700/60'
                  : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900/60'
              }`}
            >
              <Icon
                className={`w-4 h-4 ${
                  isActive
                    ? item.id === 'focus'
                      ? 'text-emerald-400'
                      : item.id === 'rewards'
                      ? 'text-amber-400'
                      : 'text-white'
                    : 'text-neutral-400'
                }`}
              />
              <span>{item.label}</span>
              {item.highlight && !isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>

      {/* Quick Mindful Tip Card */}
      <div className="mt-auto p-3.5 bg-gradient-to-b from-neutral-900/80 to-neutral-950 border border-neutral-800 rounded-2xl">
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 mb-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
          Mindful Focus Tip
        </div>
        <p className="text-xs text-neutral-400 leading-relaxed">
          Sessions ≥ 60 min earn <span className="text-amber-400 font-semibold">+50 pts</span>. Keep social media shielded during deep work!
        </p>
      </div>
    </aside>
  );
};

export const BottomNav: React.FC<NavProps> = ({ activeTab, onNavigate }) => {
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-neutral-950/95 backdrop-blur-lg border-t border-neutral-800/80 px-2 py-1.5">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all relative ${
                isActive ? 'text-emerald-400' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              <div
                className={`p-1.5 rounded-xl transition-all ${
                  isActive
                    ? item.id === 'focus'
                      ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40'
                      : 'bg-neutral-800 text-white'
                    : ''
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-medium mt-0.5 tracking-tight truncate max-w-[48px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
