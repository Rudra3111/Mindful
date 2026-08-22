import React, { useState, useEffect } from 'react';
import { StorageService } from './services/storage';
import { Navbar } from './components/Navbar';
import { Sidebar, BottomNav } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { FocusMode } from './components/FocusMode';
import { RewardsPage } from './components/RewardsPage';
import { MyApps } from './components/MyApps';
import { ReportsPage } from './components/ReportsPage';
import { PremiumPage } from './components/PremiumPage';
import { SettingsPage } from './components/SettingsPage';
import { SubscriptionState } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [points, setPoints] = useState<number>(1250);
  const [streak, setStreak] = useState<number>(7);
  const [subscription, setSubscription] = useState<SubscriptionState>({
    plan: 'free',
    status: 'active',
  });

  // Initialize storage seeds once
  useEffect(() => {
    StorageService.init();

    const refreshGlobalState = () => {
      setPoints(StorageService.getPoints());
      setStreak(StorageService.getStreak());
      setSubscription(StorageService.getSubscription());
    };

    refreshGlobalState();

    window.addEventListener('mindful_points_updated', refreshGlobalState);
    window.addEventListener('mindful_subscription_updated', refreshGlobalState);
    window.addEventListener('mindful_reward_history_updated', refreshGlobalState);

    return () => {
      window.removeEventListener('mindful_points_updated', refreshGlobalState);
      window.removeEventListener('mindful_subscription_updated', refreshGlobalState);
      window.removeEventListener('mindful_reward_history_updated', refreshGlobalState);
    };
  }, []);

  const handleNavigate = (tab: string) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Top Navbar */}
      <Navbar
        points={points}
        streak={streak}
        subscription={subscription}
        activeTab={activeTab}
        onNavigate={handleNavigate}
      />

      {/* Main App Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Desktop Sidebar Navigation */}
        <Sidebar activeTab={activeTab} onNavigate={handleNavigate} />

        {/* Dynamic Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 pb-24 lg:pb-12">
          {activeTab === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
          {activeTab === 'focus' && <FocusMode onSessionFinished={() => setPoints(StorageService.getPoints())} />}
          {activeTab === 'apps' && <MyApps />}
          {activeTab === 'rewards' && <RewardsPage />}
          {activeTab === 'reports' && <ReportsPage onNavigate={handleNavigate} />}
          {activeTab === 'premium' && <PremiumPage />}
          {activeTab === 'settings' && <SettingsPage onNavigate={handleNavigate} />}
        </main>
      </div>

      {/* Mobile / Tablet Bottom Navigation */}
      <BottomNav activeTab={activeTab} onNavigate={handleNavigate} />
    </div>
  );
}
