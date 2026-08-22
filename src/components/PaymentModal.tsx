import React, { useState } from 'react';
import { Sparkles, Shield, CreditCard, Smartphone, Check, X, AlertCircle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { StorageService } from '../services/storage';
import { SubscriptionPlanId } from '../types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  planId: SubscriptionPlanId;
  onSuccess: (plan: SubscriptionPlanId) => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  planId,
  onSuccess,
}) => {
  const [method, setMethod] = useState<'upi' | 'card'>('upi');
  const [upiId, setUpiId] = useState('mindful.student@okhdfcbank');
  const [cardNumber, setCardNumber] = useState('4532 8912 3456 7890');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('789');
  const [cardName, setCardName] = useState('Demo Student');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const planName = planId === 'pro' ? 'Pro Plan' : 'Plus Plan';
  const planPrice = planId === 'pro' ? '₹500/month' : '₹100/month';

  const handleCompletePayment = () => {
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      StorageService.setSubscription(planId);

      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch {
        // Safe fallback
      }

      setTimeout(() => {
        setIsSuccess(false);
        onSuccess(planId);
        onClose();
      }, 1800);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-6 text-neutral-100 overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              ✨
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">Upgrade to {planName}</h3>
              <p className="text-xs text-neutral-400">Demo Checkout &bull; {planPrice}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Demo Notice Banner */}
        <div className="my-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-200">
            <span className="font-semibold">Demo Payment Mode:</span> No real financial transaction will occur. Your demo subscription will be activated instantly in local storage.
          </div>
        </div>

        {isSuccess ? (
          <div className="py-10 text-center space-y-3 animate-scaleUp">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-full flex items-center justify-center mx-auto text-2xl">
              ✓
            </div>
            <h4 className="text-lg font-bold text-white">Payment Successful — Demo Mode</h4>
            <p className="text-sm text-neutral-400">
              Welcome to <span className="text-emerald-400 font-semibold">{planName}</span>! All features are unlocked.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Method Tabs */}
            <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-950 border border-neutral-800 rounded-xl">
              <button
                type="button"
                onClick={() => setMethod('upi')}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                  method === 'upi'
                    ? 'bg-neutral-800 text-white shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                UPI / QR Demo
              </button>
              <button
                type="button"
                onClick={() => setMethod('card')}
                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium transition-all ${
                  method === 'card'
                    ? 'bg-neutral-800 text-white shadow-sm'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                Debit / Card Demo
              </button>
            </div>

            {/* UPI Form */}
            {method === 'upi' ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">
                    Virtual Payment Address (VPA) / UPI ID
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500/50"
                    placeholder="user@upi"
                  />
                </div>
                <div className="flex gap-2">
                  {['@okaxis', '@okhdfcbank', '@paytm', '@ybl'].map((suf) => (
                    <button
                      key={suf}
                      type="button"
                      onClick={() => setUpiId(`demo.user${suf}`)}
                      className="px-2 py-1 bg-neutral-800/60 hover:bg-neutral-800 text-[11px] text-neutral-300 rounded-lg border border-neutral-700/50"
                    >
                      {suf}
                    </button>
                  ))}
                </div>
                <div className="p-3 bg-neutral-950/60 border border-neutral-800/80 rounded-xl flex items-center justify-between text-xs text-neutral-400">
                  <span>Fast UPI Demo: Instant verification</span>
                  <span className="text-emerald-400 font-mono">100% Free Demo</span>
                </div>
              </div>
            ) : (
              /* Card Form */
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">
                    Card Number (Demo)
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/50"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1">
                      Expiry (MM/YY)
                    </label>
                    <input
                      type="text"
                      value={expiry}
                      onChange={(e) => setExpiry(e.target.value)}
                      className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-300 mb-1">
                      CVV
                    </label>
                    <input
                      type="password"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value)}
                      maxLength={3}
                      className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-xl text-sm font-mono text-white focus:outline-none focus:border-emerald-500/50"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Total summary */}
            <div className="pt-3 border-t border-neutral-800 flex items-center justify-between text-sm">
              <span className="text-neutral-400">Total Billed:</span>
              <span className="text-white font-bold">{planPrice}</span>
            </div>

            {/* Submit Button */}
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleCompletePayment}
              className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-neutral-950 font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
            >
              {isProcessing ? (
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-4 h-4 border-2 border-neutral-900 border-t-transparent rounded-full animate-spin" />
                  Processing Demo Transaction...
                </div>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Complete Demo Payment
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
