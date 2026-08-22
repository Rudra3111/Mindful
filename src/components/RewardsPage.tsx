import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Gift,
  Award,
  History,
  Copy,
  Check,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { StorageService } from '../services/storage';
import { RewardHistoryItem, RedeemedCoupon } from '../types';
import { RedeemSuccessModal } from './RedeemSuccessModal';

export const RewardsPage: React.FC = () => {
  const [points, setPoints] = useState<number>(1250);
  const [history, setHistory] = useState<RewardHistoryItem[]>([]);
  const [coupons, setCoupons] = useState<RedeemedCoupon[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Success Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [lastRedeemedTitle, setLastRedeemedTitle] = useState('');
  const [lastCouponCode, setLastCouponCode] = useState('');
  const [lastCost, setLastCost] = useState(0);

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadData = () => {
    setPoints(StorageService.getPoints());
    setHistory(StorageService.getRewardHistory());
    setCoupons(StorageService.getRedeemedCoupons());
  };

  useEffect(() => {
    loadData();

    const handlePointsUpdate = () => loadData();
    const handleHistoryUpdate = () => loadData();
    const handleCouponsUpdate = () => loadData();

    window.addEventListener('mindful_points_updated', handlePointsUpdate);
    window.addEventListener('mindful_reward_history_updated', handleHistoryUpdate);
    window.addEventListener('mindful_coupons_updated', handleCouponsUpdate);

    return () => {
      window.removeEventListener('mindful_points_updated', handlePointsUpdate);
      window.removeEventListener('mindful_reward_history_updated', handleHistoryUpdate);
      window.removeEventListener('mindful_coupons_updated', handleCouponsUpdate);
    };
  }, []);

  // Demo Catalog items as specified in requirements
  const demoRewards = [
    {
      id: 'voucher-50',
      title: '₹50 Voucher',
      cost: 500,
      description: 'Unlock a ₹50 demo coffee/bookstore discount voucher.',
      badge: 'Popular Tier',
      gradient: 'from-amber-500/20 to-orange-500/10',
      border: 'border-amber-500/30',
    },
    {
      id: 'voucher-100',
      title: '₹100 Voucher',
      cost: 900,
      description: 'Get a ₹100 demo study resources coupon code.',
      badge: 'Best Value',
      gradient: 'from-emerald-500/20 to-teal-500/10',
      border: 'border-emerald-500/30',
    },
    {
      id: 'giftcard-250',
      title: '₹250 Gift Card Demo',
      cost: 2000,
      description: 'Major digital wellness milestone reward card demo.',
      badge: 'Grand Reward',
      gradient: 'from-purple-500/20 to-indigo-500/10',
      border: 'border-purple-500/30',
    },
  ];

  // Next reward milestone calculation (Target: 2000 for ₹250 Gift Card)
  const maxGoalPoints = 2000;
  const progressRatio = Math.min(100, Math.max(0, (points / maxGoalPoints) * 100));

  const handleRedeem = (item: (typeof demoRewards)[0]) => {
    setErrorMessage(null);

    const result = StorageService.redeemVoucher(item.title, item.cost);

    if (result.success && result.couponCode) {
      setLastRedeemedTitle(item.title);
      setLastCouponCode(result.couponCode);
      setLastCost(item.cost);
      setModalOpen(true);

      try {
        confetti({
          particleCount: 60,
          spread: 50,
          origin: { y: 0.6 },
        });
      } catch {
        // safe
      }
    } else {
      setErrorMessage(result.message);
      setTimeout(() => setErrorMessage(null), 4000);
    }
  };

  const copyCouponCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
          <span>Mindful Rewards</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
            Points Wallet
          </span>
        </h1>
        <p className="text-sm text-neutral-400 mt-0.5">
          Turn your deep focus sessions into demo reward vouchers and track your points history.
        </p>
      </div>

      {/* Points Balance & Progress Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-950 to-neutral-900 border border-neutral-800 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Current Balance
            </div>
            <div className="text-4xl sm:text-5xl font-black text-white flex items-center gap-3">
              <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 bg-clip-text text-transparent">
                {points.toLocaleString()}
              </span>
              <span className="text-xl sm:text-2xl text-amber-400 font-semibold">Mindful Points</span>
            </div>
          </div>

          <div className="p-3.5 bg-neutral-950/80 border border-neutral-800 rounded-2xl flex items-center gap-3 sm:self-start">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="text-xs">
              <div className="font-bold text-white">Focus Rewards Active</div>
              <div className="text-neutral-400">≥60m sessions earn points</div>
            </div>
          </div>
        </div>

        {/* Progress Toward Next Redeemable Reward */}
        <div className="space-y-2 pt-2 border-t border-neutral-800/80">
          <div className="flex justify-between items-center text-xs">
            <span className="text-neutral-400 font-medium">Progress toward ₹250 Gift Card Demo</span>
            <span className="text-amber-300 font-mono font-bold">
              {points.toLocaleString()} / {maxGoalPoints.toLocaleString()} points
            </span>
          </div>

          <div className="w-full h-3 bg-neutral-950 rounded-full overflow-hidden border border-neutral-800 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(245,158,11,0.4)]"
              style={{ width: `${progressRatio}%` }}
            />
          </div>
        </div>
      </div>

      {/* Error Alert if insufficient points */}
      {errorMessage && (
        <div className="p-4 bg-rose-500/15 border border-rose-500/40 rounded-2xl flex items-center gap-3 text-rose-300 text-sm font-semibold animate-shake">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Demo Rewards Catalog */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Gift className="w-5 h-5 text-amber-400" />
            Demo Rewards
          </h2>
          <span className="text-xs text-neutral-400 italic">
            &laquo;Demo Rewards — No real money or gift cards are issued.&raquo;
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {demoRewards.map((item) => {
            const canAfford = points >= item.cost;
            return (
              <div
                key={item.id}
                className={`relative flex flex-col justify-between p-5 rounded-2xl bg-gradient-to-b ${item.gradient} bg-neutral-900 border ${item.border} shadow-lg transition-all hover:scale-[1.01]`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-neutral-950/80 text-amber-300 border border-neutral-800">
                      {item.badge}
                    </span>
                    <span className="text-xs font-mono font-bold text-white">
                      {item.cost} pts
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white mb-1">{item.title}</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed mb-4">
                    {item.description}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => handleRedeem(item)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                      canAfford
                        ? 'bg-amber-400 hover:bg-amber-300 text-neutral-950 shadow-md shadow-amber-500/20 active:scale-[0.98]'
                        : 'bg-neutral-800/80 hover:bg-neutral-800 text-neutral-400 border border-neutral-700/60'
                    }`}
                  >
                    <Gift className="w-3.5 h-3.5" />
                    {canAfford ? `Redeem for ${item.cost} pts` : `Need ${item.cost - points} more pts`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Redeemed Coupons Wallet (If any exist) */}
      {coupons.length > 0 && (
        <div className="p-5 bg-neutral-900/60 border border-neutral-800 rounded-2xl space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              Your Redeemed Demo Coupons ({coupons.length})
            </h3>
            <span className="text-[11px] text-neutral-400">Stored in localStorage</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {coupons.map((c) => (
              <div
                key={c.id}
                className="p-3.5 bg-neutral-950 border border-neutral-800 rounded-xl flex items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs font-bold text-white">{c.voucherTitle}</div>
                  <div className="text-xs font-mono font-bold text-amber-300">{c.couponCode}</div>
                  <div className="text-[10px] text-neutral-400">{c.redeemedAt}</div>
                </div>
                <button
                  type="button"
                  onClick={() => copyCouponCode(c.id, c.couponCode)}
                  className="px-2.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-xs font-medium text-white rounded-lg flex items-center gap-1.5 transition-colors border border-neutral-700"
                >
                  {copiedId === c.id ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-[11px]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3 text-neutral-400" />
                      <span className="text-[11px]">Copy</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Points History Section */}
      <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-neutral-400" />
            Points History
          </h3>
          <span className="text-xs text-neutral-400 font-mono">Recent Activity</span>
        </div>

        {history.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-400">
            No points activity yet. Complete a 60+ min focus session to earn points!
          </div>
        ) : (
          <div className="divide-y divide-neutral-900 overflow-hidden">
            {history.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="font-semibold text-white flex items-center gap-1.5">
                    <span>{item.title}</span>
                    {item.durationMinutes && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-300">
                        {item.durationMinutes}m
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-neutral-400">{item.date}</div>
                </div>

                <div
                  className={`text-sm font-mono font-bold ${
                    item.points > 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {item.points > 0 ? `+${item.points}` : item.points} pts
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Success Modal */}
      <RedeemSuccessModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        voucherTitle={lastRedeemedTitle}
        couponCode={lastCouponCode}
        pointsCost={lastCost}
      />
    </div>
  );
};
