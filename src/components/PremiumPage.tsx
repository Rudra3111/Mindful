import React, { useState, useEffect } from 'react';
import {
  Crown,
  Check,
  Sparkles,
  Zap,
  ShieldCheck,
  BarChart,
  Target,
  Gift,
  HelpCircle,
} from 'lucide-react';
import { StorageService } from '../services/storage';
import { SubscriptionPlanId, SubscriptionState } from '../types';
import { PaymentModal } from './PaymentModal';

export const PremiumPage: React.FC = () => {
  const [subscription, setSubscription] = useState<SubscriptionState>({
    plan: 'free',
    status: 'active',
  });
  const [selectedPlanToPay, setSelectedPlanToPay] = useState<SubscriptionPlanId | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const loadSub = () => {
    setSubscription(StorageService.getSubscription());
  };

  useEffect(() => {
    loadSub();
    const handleSubUpdate = () => loadSub();
    window.addEventListener('mindful_subscription_updated', handleSubUpdate);
    return () => window.removeEventListener('mindful_subscription_updated', handleSubUpdate);
  }, []);

  const handleOpenCheckout = (plan: SubscriptionPlanId) => {
    if (plan === 'free') {
      StorageService.setSubscription('free');
      loadSub();
      return;
    }
    setSelectedPlanToPay(plan);
    setIsModalOpen(true);
  };

  const handlePaymentSuccess = (plan: SubscriptionPlanId) => {
    loadSub();
  };

  const plans = [
    {
      id: 'free' as SubscriptionPlanId,
      name: 'Free',
      price: '₹0',
      period: 'forever',
      description: 'Essential digital minimalism and daily focus timer.',
      popular: false,
      badge: 'Free Tier',
      buttonText: subscription.plan === 'free' ? 'Current Plan' : 'Downgrade to Free',
      features: [
        'Basic Focus Mode timer',
        'Standard App Blocker shield',
        'Mindful Points rewards (≥60m)',
        'Daily screen time summary',
        'Standard coupon redemptions',
      ],
    },
    {
      id: 'plus' as SubscriptionPlanId,
      name: 'Plus',
      price: '₹100',
      period: 'per month',
      description: 'Ideal for students seeking deeper analytics and consistency.',
      popular: true,
      badge: 'MOST POPULAR',
      buttonText: subscription.plan === 'plus' ? 'Current Plan' : 'Upgrade to Plus',
      features: [
        'Everything in Free',
        'Advanced focus statistics',
        'Weekly behavioral insights',
        'Detailed category reports',
        'Extended focus session history',
        'Multi-goal custom tracking',
      ],
    },
    {
      id: 'pro' as SubscriptionPlanId,
      name: 'Pro',
      price: '₹500',
      period: 'per month',
      description: 'Maximum digital wellness power with unlimited customizations.',
      popular: false,
      badge: 'Ultimate Focus',
      buttonText: subscription.plan === 'pro' ? 'Current Plan' : 'Upgrade to Pro',
      features: [
        'Everything in Plus',
        'Advanced screen time analytics',
        'Monthly wellness & habit reports',
        'Unlimited custom goals & limits',
        'Exclusive premium reward catalog',
        'Enhanced progress tracking & exports',
      ],
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-semibold">
          <Crown className="w-3.5 h-3.5" />
          Mindful Premium Demo
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Supercharge Your Digital Wellness
        </h1>
        <p className="text-sm text-neutral-400">
          Unlock weekly insights, advanced focus reports, and customizable distraction blockers.
        </p>
      </div>

      {/* Plan Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => {
          const isCurrent = subscription.plan === p.id;
          return (
            <div
              key={p.id}
              className={`relative rounded-3xl flex flex-col justify-between p-6 transition-all ${
                p.popular
                  ? 'bg-gradient-to-b from-cyan-950/40 via-neutral-900 to-neutral-950 border-2 border-cyan-500/60 shadow-2xl shadow-cyan-500/10 scale-[1.02]'
                  : 'bg-neutral-900/80 border border-neutral-800'
              }`}
            >
              {/* Popular Badge */}
              {p.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-gradient-to-r from-cyan-500 to-emerald-400 text-neutral-950 text-[11px] font-black tracking-wider uppercase rounded-full shadow-md">
                  {p.badge}
                </div>
              )}

              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-white">{p.name}</h3>
                    <p className="text-xs text-neutral-400 mt-1">{p.description}</p>
                  </div>
                  {isCurrent && (
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      Active
                    </span>
                  )}
                </div>

                <div className="pt-2 border-t border-neutral-800 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-white">{p.price}</span>
                  <span className="text-xs text-neutral-400">/{p.period}</span>
                </div>

                {/* Features List */}
                <div className="space-y-2.5 pt-3 border-t border-neutral-800/80">
                  <div className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                    Included Features
                  </div>
                  {p.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-neutral-300">
                      <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-6 mt-6 border-t border-neutral-800/60">
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => handleOpenCheckout(p.id)}
                  className={`w-full py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    isCurrent
                      ? 'bg-neutral-800 text-neutral-400 cursor-default border border-neutral-700'
                      : p.popular
                      ? 'bg-cyan-400 hover:bg-cyan-300 text-neutral-950 shadow-lg shadow-cyan-500/20 active:scale-[0.98]'
                      : 'bg-white hover:bg-neutral-200 text-neutral-950 active:scale-[0.98]'
                  }`}
                >
                  {isCurrent ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      Current Plan
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      {p.buttonText}
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* FAQ / Demo Clarity note */}
      <div className="p-6 bg-neutral-950 border border-neutral-800 rounded-3xl space-y-3">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-neutral-400" />
          Subscription & Demo Clarifications
        </h3>
        <p className="text-xs text-neutral-400 leading-relaxed">
          Mindful operates in safe <span className="text-emerald-400 font-medium">Demo Mode</span>. No real payments, UPI mandates, or credit card charges are processed. Upgrading activates instant local feature flags to let you test premium analytics and detailed report charts.
        </p>
      </div>

      {/* Payment Modal */}
      {selectedPlanToPay && (
        <PaymentModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          planId={selectedPlanToPay}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};
