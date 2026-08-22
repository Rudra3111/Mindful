export type SubscriptionPlanId = 'free' | 'plus' | 'pro';

export interface SubscriptionState {
  plan: SubscriptionPlanId;
  status: 'active' | 'inactive';
  activatedAt?: string;
  expiresAt?: string;
}

export type AppCategory = 'social' | 'entertainment' | 'productive' | 'educational' | 'utility';

export interface TrackedApp {
  id: string;
  name: string;
  category: AppCategory;
  dailyMinutes: number;
  iconName: string;
  iconColor: string;
  isBlocked: boolean;
  limitMinutes?: number;
}

export interface BlockRule {
  id: string;
  name: string;
  icon: string;
  active: boolean;
  blockedAppIds: string[];
  schedule: string;
  description: string;
}

export interface FocusSession {
  id: string;
  goal: string;
  targetDurationMinutes: number;
  completedDurationMinutes: number;
  status: 'completed' | 'cancelled' | 'in_progress';
  pointsAwarded: number;
  rewardClaimed: boolean;
  timestamp: string;
}

export interface RewardHistoryItem {
  id: string;
  sessionId?: string;
  title: string;
  points: number; // positive for earned, negative for spent
  type: 'focus_completed' | 'voucher_redeemed' | 'bonus' | 'streak_reward';
  date: string;
  durationMinutes?: number;
}

export interface RedeemedCoupon {
  id: string;
  voucherTitle: string;
  couponCode: string;
  pointsCost: number;
  redeemedAt: string;
  status: 'active' | 'used';
}

export interface UserGoals {
  dailyScreenTimeLimitMinutes: number;
  dailyFocusTargetMinutes: number;
  bedtimeHour: number; // 24hr format, e.g. 23
  distractionToleranceLimitMinutes: number;
  nudgesEnabled: boolean;
}

export interface DailyReport {
  date: string;
  dayLabel: string;
  screenTimeMinutes: number;
  focusMinutes: number;
  pointsEarned: number;
  distractionPickups: number;
}
