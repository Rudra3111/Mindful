import React, { useState } from 'react';
import { Check, Copy, Gift, X, Sparkles } from 'lucide-react';

interface RedeemSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  voucherTitle: string;
  couponCode: string;
  pointsCost: number;
}

export const RedeemSuccessModal: React.FC<RedeemSuccessModalProps> = ({
  isOpen,
  onClose,
  voucherTitle,
  couponCode,
  pointsCost,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(couponCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-6 text-neutral-100">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-3">
          <div className="w-14 h-14 bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <Gift className="w-7 h-7" />
          </div>

          <h3 className="text-xl font-bold text-white">Demo Reward Redeemed 🎉</h3>
          <p className="text-xs text-neutral-400">
            You successfully redeemed <span className="text-white font-medium">{voucherTitle}</span> for{' '}
            <span className="text-amber-400 font-semibold">{pointsCost} Mindful Points</span>.
          </p>

          {/* Coupon Display Card */}
          <div className="my-5 p-4 bg-neutral-950 border border-amber-500/30 rounded-xl relative overflow-hidden">
            <div className="text-[11px] uppercase tracking-wider font-semibold text-neutral-400 mb-1">
              Your Demo Coupon Code
            </div>
            <div className="text-2xl font-mono font-bold tracking-widest text-amber-300 select-all py-1">
              {couponCode}
            </div>

            <button
              onClick={handleCopy}
              className="mt-3 w-full py-2 px-3 bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-white rounded-lg flex items-center justify-center gap-2 border border-neutral-700 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-neutral-300" />
                  <span>Copy Coupon Code</span>
                </>
              )}
            </button>
          </div>

          {/* Disclaimer */}
          <div className="p-3 bg-neutral-950/80 border border-neutral-800 rounded-xl text-left">
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              <span className="font-semibold text-neutral-300">Demo only:</span> This coupon has no real monetary value. Stored in your rewards wallet.
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-full mt-4 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-white text-sm font-semibold rounded-xl transition-all"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
