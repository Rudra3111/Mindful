import {
  SubscriptionState,
  TrackedApp,
  BlockRule,
  FocusSession,
  RewardHistoryItem,
  RedeemedCoupon,
  UserGoals,
  DailyReport,
} from '../types';

const STORAGE_KEYS = {
  POINTS: 'mindful_points',
  REWARD_HISTORY: 'mindful_reward_history',
  FOCUS_SESSIONS: 'mindful_focus_sessions',
  REDEEMED_COUPONS: 'mindful_redeemed_rewards',
  SUBSCRIPTION: 'mindful_subscription',
  USER_GOALS: 'mindful_user_goals',
  TRACKED_APPS: 'mindful_tracked_apps',
  BLOCK_RULES: 'mindful_block_rules',
  DAILY_REPORTS: 'mindful_daily_reports',
  STREAK: 'mindful_streak_days',
  INITIALIZED: 'mindful_is_initialized_v2',
};

// Initial Seed Data
const DEFAULT_APPS: TrackedApp[] = [
  { id: 'insta', name: 'Instagram', category: 'social', dailyMinutes: 52, iconName: 'Instagram', iconColor: '#E1306C', isBlocked: false, limitMinutes: 45 },
  { id: 'yt', name: 'YouTube', category: 'entertainment', dailyMinutes: 68, iconName: 'Youtube', iconColor: '#FF0000', isBlocked: false, limitMinutes: 60 },
  { id: 'snap', name: 'Snapchat', category: 'social', dailyMinutes: 22, iconName: 'Ghost', iconColor: '#FFFC00', isBlocked: false, limitMinutes: 30 },
  { id: 'reddit', name: 'Reddit', category: 'social', dailyMinutes: 35, iconName: 'MessageSquare', iconColor: '#FF4500', isBlocked: false, limitMinutes: 30 },
  { id: 'vscode', name: 'VS Code & Dev', category: 'productive', dailyMinutes: 140, iconName: 'Code', iconColor: '#007ACC', isBlocked: false },
  { id: 'notion', name: 'Notion & Docs', category: 'productive', dailyMinutes: 45, iconName: 'FileText', iconColor: '#10B981', isBlocked: false },
  { id: 'leetcode', name: 'LeetCode & Study', category: 'educational', dailyMinutes: 60, iconName: 'GraduationCap', iconColor: '#F59E0B', isBlocked: false },
  { id: 'netflix', name: 'Netflix', category: 'entertainment', dailyMinutes: 40, iconName: 'Tv', iconColor: '#E50914', isBlocked: false, limitMinutes: 45 },
];

const DEFAULT_BLOCK_RULES: BlockRule[] = [
  {
    id: 'work-time',
    name: 'Work Time',
    icon: 'Briefcase',
    active: true,
    blockedAppIds: ['insta', 'snap', 'reddit', 'netflix'],
    schedule: '09:00 AM - 05:00 PM',
    description: 'Blocks high-distraction social media during core study hours.',
  },
  {
    id: 'deep-study',
    name: 'Deep Study Shield',
    icon: 'Shield',
    active: false,
    blockedAppIds: ['insta', 'yt', 'snap', 'reddit', 'netflix'],
    schedule: 'Custom on active timer',
    description: 'Strict lockdown of entertainment & feeds while studying.',
  },
  {
    id: 'weekend-zen',
    name: 'Weekend Zen',
    icon: 'Moon',
    active: false,
    blockedAppIds: ['vscode', 'notion'],
    schedule: 'Saturday - Sunday',
    description: 'Prevents digital burnout on weekends by resting from work tools.',
  },
];

const DEFAULT_REPORTS: DailyReport[] = [
  { date: '2026-08-16', dayLabel: 'Mon', screenTimeMinutes: 280, focusMinutes: 120, pointsEarned: 100, distractionPickups: 42 },
  { date: '2026-08-17', dayLabel: 'Tue', screenTimeMinutes: 245, focusMinutes: 150, pointsEarned: 125, distractionPickups: 35 },
  { date: '2026-08-18', dayLabel: 'Wed', screenTimeMinutes: 210, focusMinutes: 180, pointsEarned: 150, distractionPickups: 28 },
  { date: '2026-08-19', dayLabel: 'Thu', screenTimeMinutes: 310, focusMinutes: 90, pointsEarned: 75, distractionPickups: 54 },
  { date: '2026-08-20', dayLabel: 'Fri', screenTimeMinutes: 195, focusMinutes: 210, pointsEarned: 175, distractionPickups: 22 },
  { date: '2026-08-21', dayLabel: 'Sat', screenTimeMinutes: 260, focusMinutes: 60, pointsEarned: 50, distractionPickups: 39 },
  { date: '2026-08-22', dayLabel: 'Sun', screenTimeMinutes: 170, focusMinutes: 160, pointsEarned: 125, distractionPickups: 18 },
];

const DEFAULT_GOALS: UserGoals = {
  dailyScreenTimeLimitMinutes: 300, // 5 hours
  dailyFocusTargetMinutes: 120, // 2 hours
  bedtimeHour: 23,
  distractionToleranceLimitMinutes: 60,
  nudgesEnabled: true,
};

const DEFAULT_SUBSCRIPTION: SubscriptionState = {
  plan: 'free',
  status: 'active',
};

const DEFAULT_HISTORY: RewardHistoryItem[] = [
  {
    id: 'hist-1',
    sessionId: 'session-demo-1',
    title: 'Focus Session — 120 min',
    points: 100,
    type: 'focus_completed',
    date: 'Yesterday at 4:30 PM',
    durationMinutes: 120,
  },
  {
    id: 'hist-2',
    sessionId: 'session-demo-2',
    title: 'Focus Session — 90 min',
    points: 75,
    type: 'focus_completed',
    date: '2 days ago',
    durationMinutes: 90,
  },
  {
    id: 'hist-3',
    sessionId: 'session-demo-3',
    title: 'Focus Session — 60 min',
    points: 50,
    type: 'focus_completed',
    date: '3 days ago',
    durationMinutes: 60,
  },
  {
    id: 'hist-4',
    title: '7-Day Mindful Streak Bonus',
    points: 50,
    type: 'streak_reward',
    date: '4 days ago',
  },
];

export const StorageService = {
  // Ensure default data is seeded smoothly without wiping existing data
  init(): void {
    if (typeof window === 'undefined') return;
    const isInit = localStorage.getItem(STORAGE_KEYS.INITIALIZED);
    if (!isInit) {
      this.seedDefaultData();
    }
  },

  seedDefaultData(): void {
    localStorage.setItem(STORAGE_KEYS.POINTS, '1250');
    localStorage.setItem(STORAGE_KEYS.STREAK, '7');
    localStorage.setItem(STORAGE_KEYS.REWARD_HISTORY, JSON.stringify(DEFAULT_HISTORY));
    localStorage.setItem(STORAGE_KEYS.FOCUS_SESSIONS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.REDEEMED_COUPONS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(DEFAULT_SUBSCRIPTION));
    localStorage.setItem(STORAGE_KEYS.USER_GOALS, JSON.stringify(DEFAULT_GOALS));
    localStorage.setItem(STORAGE_KEYS.TRACKED_APPS, JSON.stringify(DEFAULT_APPS));
    localStorage.setItem(STORAGE_KEYS.BLOCK_RULES, JSON.stringify(DEFAULT_BLOCK_RULES));
    localStorage.setItem(STORAGE_KEYS.DAILY_REPORTS, JSON.stringify(DEFAULT_REPORTS));
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  },

  resetAllData(): void {
    localStorage.clear();
    this.seedDefaultData();
  },

  // Mindful Points
  getPoints(): number {
    const raw = localStorage.getItem(STORAGE_KEYS.POINTS);
    return raw ? parseInt(raw, 10) || 0 : 1250;
  },

  setPoints(points: number): void {
    localStorage.setItem(STORAGE_KEYS.POINTS, Math.max(0, points).toString());
    window.dispatchEvent(new Event('mindful_points_updated'));
  },

  // Focus Streak
  getStreak(): number {
    const raw = localStorage.getItem(STORAGE_KEYS.STREAK);
    return raw ? parseInt(raw, 10) || 0 : 7;
  },

  incrementStreak(): void {
    const current = this.getStreak();
    localStorage.setItem(STORAGE_KEYS.STREAK, (current + 1).toString());
  },

  // Points Calculation Rules
  // 60-89m: 50 pts | 90-119m: 75 pts | 120+m: 100 pts | <60m: 0 pts
  calculatePoints(durationMinutes: number, completedSuccessfully: boolean): number {
    if (!completedSuccessfully || durationMinutes < 60) {
      return 0;
    }
    if (durationMinutes >= 120) {
      return 100;
    }
    if (durationMinutes >= 90) {
      return 75;
    }
    if (durationMinutes >= 60) {
      return 50;
    }
    return 0;
  },

  // Process completed focus session with strict ANTI-DUPLICATE check
  completeFocusSession(session: FocusSession): { pointsEarned: number; alreadyClaimed: boolean } {
    const sessions = this.getFocusSessions();
    const history = this.getRewardHistory();

    // Check if session ID already claimed in history
    const isAlreadyAwarded = history.some(
      (h) => h.sessionId === session.id || (session.rewardClaimed && h.sessionId === session.id)
    );

    if (isAlreadyAwarded) {
      return { pointsEarned: 0, alreadyClaimed: true };
    }

    const points = this.calculatePoints(session.completedDurationMinutes, session.status === 'completed');

    // Save updated session
    const updatedSession: FocusSession = {
      ...session,
      pointsAwarded: points,
      rewardClaimed: points > 0,
    };

    const existingIndex = sessions.findIndex((s) => s.id === session.id);
    if (existingIndex >= 0) {
      sessions[existingIndex] = updatedSession;
    } else {
      sessions.unshift(updatedSession);
    }
    localStorage.setItem(STORAGE_KEYS.FOCUS_SESSIONS, JSON.stringify(sessions));

    // If points earned, update balance and append history
    if (points > 0) {
      const currentPoints = this.getPoints();
      this.setPoints(currentPoints + points);

      const historyItem: RewardHistoryItem = {
        id: `reward-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        sessionId: session.id,
        title: `Focus Session — ${session.completedDurationMinutes} min`,
        points: points,
        type: 'focus_completed',
        date: 'Just now',
        durationMinutes: session.completedDurationMinutes,
      };

      const updatedHistory = [historyItem, ...history];
      localStorage.setItem(STORAGE_KEYS.REWARD_HISTORY, JSON.stringify(updatedHistory));
      window.dispatchEvent(new Event('mindful_reward_history_updated'));
    }

    return { pointsEarned: points, alreadyClaimed: false };
  },

  getFocusSessions(): FocusSession[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.FOCUS_SESSIONS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  getRewardHistory(): RewardHistoryItem[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.REWARD_HISTORY);
      return raw ? JSON.parse(raw) : DEFAULT_HISTORY;
    } catch {
      return DEFAULT_HISTORY;
    }
  },

  // Redeeming Rewards / Coupons
  generateCouponCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `MINDFUL-${result}`;
  },

  redeemVoucher(voucherTitle: string, costPoints: number): { success: boolean; message: string; couponCode?: string } {
    const currentPoints = this.getPoints();
    if (currentPoints < costPoints) {
      return {
        success: false,
        message: 'Not enough Mindful Points.',
      };
    }

    // Deduct points
    const newBalance = currentPoints - costPoints;
    this.setPoints(newBalance);

    const couponCode = this.generateCouponCode();
    const newCoupon: RedeemedCoupon = {
      id: `coupon-${Date.now()}`,
      voucherTitle,
      couponCode,
      pointsCost: costPoints,
      redeemedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: 'active',
    };

    // Save coupon
    const coupons = this.getRedeemedCoupons();
    coupons.unshift(newCoupon);
    localStorage.setItem(STORAGE_KEYS.REDEEMED_COUPONS, JSON.stringify(coupons));

    // Save history entry
    const history = this.getRewardHistory();
    const historyItem: RewardHistoryItem = {
      id: `redeem-${Date.now()}`,
      title: `Redeemed ${voucherTitle}`,
      points: -costPoints,
      type: 'voucher_redeemed',
      date: 'Just now',
    };
    localStorage.setItem(STORAGE_KEYS.REWARD_HISTORY, JSON.stringify([historyItem, ...history]));

    window.dispatchEvent(new Event('mindful_reward_history_updated'));
    window.dispatchEvent(new Event('mindful_coupons_updated'));

    return {
      success: true,
      message: `Demo Reward Redeemed 🎉 Coupon Code: ${couponCode}`,
      couponCode,
    };
  },

  getRedeemedCoupons(): RedeemedCoupon[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.REDEEMED_COUPONS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  // Subscription Plan Management
  getSubscription(): SubscriptionState {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SUBSCRIPTION);
      return raw ? JSON.parse(raw) : DEFAULT_SUBSCRIPTION;
    } catch {
      return DEFAULT_SUBSCRIPTION;
    }
  },

  setSubscription(plan: 'free' | 'plus' | 'pro'): void {
    const subState: SubscriptionState = {
      plan,
      status: 'active',
      activatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEYS.SUBSCRIPTION, JSON.stringify(subState));
    window.dispatchEvent(new Event('mindful_subscription_updated'));
  },

  // Goals
  getUserGoals(): UserGoals {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.USER_GOALS);
      return raw ? JSON.parse(raw) : DEFAULT_GOALS;
    } catch {
      return DEFAULT_GOALS;
    }
  },

  setUserGoals(goals: UserGoals): void {
    localStorage.setItem(STORAGE_KEYS.USER_GOALS, JSON.stringify(goals));
    window.dispatchEvent(new Event('mindful_goals_updated'));
  },

  // Tracked Apps
  getTrackedApps(): TrackedApp[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TRACKED_APPS);
      return raw ? JSON.parse(raw) : DEFAULT_APPS;
    } catch {
      return DEFAULT_APPS;
    }
  },

  setTrackedApps(apps: TrackedApp[]): void {
    localStorage.setItem(STORAGE_KEYS.TRACKED_APPS, JSON.stringify(apps));
    window.dispatchEvent(new Event('mindful_apps_updated'));
  },

  toggleAppBlock(appId: string): void {
    const apps = this.getTrackedApps();
    const updated = apps.map((app) => (app.id === appId ? { ...app, isBlocked: !app.isBlocked } : app));
    this.setTrackedApps(updated);
  },

  // Block Rules
  getBlockRules(): BlockRule[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.BLOCK_RULES);
      return raw ? JSON.parse(raw) : DEFAULT_BLOCK_RULES;
    } catch {
      return DEFAULT_BLOCK_RULES;
    }
  },

  setBlockRules(rules: BlockRule[]): void {
    localStorage.setItem(STORAGE_KEYS.BLOCK_RULES, JSON.stringify(rules));
    window.dispatchEvent(new Event('mindful_block_rules_updated'));
  },

  toggleBlockRule(ruleId: string): void {
    const rules = this.getBlockRules();
    const updated = rules.map((r) => (r.id === ruleId ? { ...r, active: !r.active } : r));
    this.setBlockRules(updated);
  },

  // Reports
  getDailyReports(): DailyReport[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DAILY_REPORTS);
      return raw ? JSON.parse(raw) : DEFAULT_REPORTS;
    } catch {
      return DEFAULT_REPORTS;
    }
  },
};
