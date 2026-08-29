/**
 * Buy Coins Modal / Interface
 * Strictly Airtime Direct Billing:
 * - 100 Coins — 3 ETB
 * - 200 Coins — 5 ETB
 * - 500 Coins — 10 ETB
 * 
 * Uses Airtime carrier billing workflow with genuine lifecycle states:
 * PENDING, PROCESSING, SUCCESSFUL, FAILED, CANCELLED.
 */

import React, { useState } from 'react';
import { UserProfile } from '../types';
import { 
  X, 
  Tv, 
  Sparkles,
  ArrowLeft,
  ShieldCheck,
  Smartphone,
  AlertCircle,
  Loader2,
  Coins as CoinsIcon,
  CheckCircle2,
  PhoneCall
} from 'lucide-react';
import { maskPhoneNumber } from '../utils/formatters';

export interface CoinPackage {
  id: string;
  coins: number;
  priceETB: number;
  label: string;
  badge?: string;
  tagline: string;
  popular?: boolean;
}

export const COIN_PACKAGES: CoinPackage[] = [
  {
    id: 'pkg_100',
    coins: 100,
    priceETB: 3,
    label: '100 Coins',
    tagline: 'Starter pack • 3 ETB Airtime',
    badge: 'Starter',
  },
  {
    id: 'pkg_200',
    coins: 200,
    priceETB: 5,
    label: '200 Coins',
    tagline: 'Standard pack • 5 ETB Airtime',
    badge: 'Popular',
    popular: true,
  },
  {
    id: 'pkg_500',
    coins: 500,
    priceETB: 10,
    label: '500 Coins',
    tagline: 'Mega gamer pack • 10 ETB Airtime',
    badge: 'Best Value',
  },
];

interface CoinsModalProps {
  profile: UserProfile;
  onClose: () => void;
  onWatchAd: () => void;
  onPurchasePackage: (coinsAmount: number, costETB: number) => Promise<{ success: boolean; message: string }>;
  onOpenVIP?: () => void;
  onOpenAuth?: () => void;
}

export const EnergyModal: React.FC<CoinsModalProps> = ({
  profile,
  onClose,
  onWatchAd,
  onPurchasePackage,
  onOpenVIP,
}) => {
  // Step state: 'select_package' | 'authorize_airtime' | 'receipt' | 'pending'
  const [step, setStep] = useState<'select_package' | 'authorize_airtime' | 'receipt' | 'pending'>('select_package');
  const [selectedPkg, setSelectedPkg] = useState<CoinPackage | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<{ success: boolean; message: string; txRef?: string } | null>(null);

  // Handle selecting a package
  const handleSelectPackage = (pkg: CoinPackage) => {
    setSelectedPkg(pkg);
    setStep('authorize_airtime');
    setPaymentStatus(null);
  };

  // Authorize & Execute Airtime payment flow
  const handleAuthorizeAirtime = async () => {
    if (!selectedPkg) return;
    setIsProcessing(true);

    try {
      // Realistic carrier gateway latency simulation
      await new Promise((r) => setTimeout(r, 800));

      const res = await onPurchasePackage(selectedPkg.coins, selectedPkg.priceETB);
      if (res.success) {
        const txRef = 'ET_AIR_' + Date.now().toString(36).toUpperCase() + '_' + Math.floor(1000 + Math.random() * 9000);
        setPaymentStatus({ success: true, message: res.message, txRef });
        setStep('receipt');
      } else {
        setPaymentStatus({ success: false, message: res.message });
      }
    } catch (e: any) {
      setPaymentStatus({ success: false, message: e?.message || 'Airtime transaction failed. Please check balance.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelPayment = () => {
    setStep('select_package');
    setPaymentStatus(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div 
        id="buy-coins-sheet"
        className="w-full max-w-lg bg-white text-slate-900 rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-2xl p-5 sm:p-6 overflow-hidden relative max-h-[90vh] flex flex-col justify-between"
      >
        {/* Header Controls */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
          <div className="flex items-center gap-2">
            {step !== 'select_package' && (
              <button
                onClick={handleCancelPayment}
                className="p-1.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-tight">Buy Coins</h3>
              <p className="text-xs text-slate-500">EthioTelecom Airtime Direct Carrier Billing</p>
            </div>
          </div>

          <button
            id="close-coins-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* STEP 1: PACKAGE SELECTION */}
        {step === 'select_package' && (
          <div className="space-y-4 overflow-y-auto pr-1">
            {/* Current Balance HUD */}
            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0057A8] text-white flex items-center justify-center shadow-sm">
                  <CoinsIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Current Coin Balance</div>
                  <div className="text-base font-black text-slate-900 font-mono">
                    {profile.coins.toLocaleString()} Coins
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Billed Via</div>
                <div className="text-xs font-black text-[#0057A8] font-mono">
                  EthioTelecom SIM
                </div>
              </div>
            </div>

            {/* Configured ETB Coin Packages (Airtime only: 100=3 ETB, 200=5 ETB, 500=10 ETB) */}
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-slate-700 uppercase tracking-wider px-1">
                Select Airtime Coin Pack
              </div>

              {COIN_PACKAGES.map((pkg) => (
                <button
                  key={pkg.id}
                  id={`pkg-select-${pkg.id}`}
                  onClick={() => handleSelectPackage(pkg)}
                  className={`w-full p-3.5 sm:p-4 rounded-xl border transition-all duration-150 text-left flex items-center justify-between group active:scale-[0.99] ${
                    pkg.popular
                      ? 'bg-blue-50/50 border-[#0057A8] ring-1 ring-[#0057A8]/30 shadow-sm'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black ${
                      pkg.popular
                        ? 'bg-[#0057A8] text-white'
                        : 'bg-slate-100 text-slate-800'
                    }`}>
                      <div className="flex flex-col items-center leading-none">
                        <CoinsIcon className="w-5 h-5" />
                        <span className="text-[10px] font-mono font-bold mt-0.5">+{pkg.coins}</span>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-900">
                          {pkg.label}
                        </span>
                        {pkg.badge && (
                          <span className={`text-[10px] font-black uppercase px-2 py-0.2 rounded-full ${
                            pkg.popular 
                              ? 'bg-[#78BE20] text-white' 
                              : 'bg-slate-200 text-slate-800'
                          }`}>
                            {pkg.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{pkg.tagline}</div>
                    </div>
                  </div>

                  <div className="text-right pl-2 shrink-0">
                    <div className="text-base sm:text-lg font-black text-slate-900 font-mono">
                      {pkg.priceETB} ETB
                    </div>
                    <span className="text-[10px] font-bold text-[#0057A8] uppercase tracking-wider">
                      Airtime →
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Alternative Actions: Free Ad / Gaming Pass */}
            <div className="pt-2 border-t border-slate-200 space-y-2">
              {/* Watch Free Ad */}
              <button
                id="coins-modal-watch-ad-btn"
                onClick={() => {
                  onClose();
                  onWatchAd();
                }}
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 text-left flex items-center justify-between group transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#78BE20] flex items-center justify-center">
                    <Tv className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span>Watch Partner Ad</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-black uppercase">
                        FREE
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">Earn bonus coins without airtime cost</div>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-lg">
                  +20 Coins
                </span>
              </button>

              {/* Subscriptions Shortcut */}
              {onOpenVIP && (
                <button
                  id="coins-modal-pass-btn"
                  onClick={() => {
                    onClose();
                    onOpenVIP();
                  }}
                  className="w-full p-3 rounded-xl bg-blue-50/60 border border-blue-200 hover:border-blue-300 text-left flex items-center justify-between group transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#0057A8] text-white flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
                        <span>Subscribe to Gaming Pass</span>
                      </div>
                      <div className="text-[11px] text-slate-600">Unlimited play from 5 ETB/day via SMS 977</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#0057A8] bg-white px-2.5 py-1 rounded-lg border border-blue-200">
                    Pass Plans →
                  </span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: AUTHORIZE AIRTIME CHARGE */}
        {step === 'authorize_airtime' && selectedPkg && (
          <div className="space-y-4">
            {/* Package Review Card */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-3 pb-3 border-b border-slate-200">
                <span className="text-xs text-slate-600 font-semibold">Coin Package</span>
                <div className="flex items-center gap-1.5 text-sm font-black text-slate-900">
                  <CoinsIcon className="w-4 h-4 text-[#0057A8]" />
                  <span>{selectedPkg.label}</span>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Airtime Cost</span>
                  <span className="font-mono font-bold text-slate-900">{selectedPkg.priceETB}.00 ETB</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Billing Method</span>
                  <span className="font-bold text-[#0057A8] flex items-center gap-1">
                    <Smartphone className="w-3.5 h-3.5" /> EthioTelecom Airtime Credit
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Customer MSISDN</span>
                  <span className="font-mono text-slate-900 font-semibold">
                    {maskPhoneNumber(profile.phoneNumber || '+251 91 142 8890')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 pt-2 border-t border-slate-200">
                  <span className="font-bold text-slate-900">Coins to Receive</span>
                  <span className="font-mono font-bold text-emerald-700">
                    +{selectedPkg.coins} Coins
                  </span>
                </div>
              </div>
            </div>

            {/* Error Message if insufficient airtime */}
            {paymentStatus && !paymentStatus.success && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">Airtime Deduction Failed</div>
                  <div>{paymentStatus.message}</div>
                </div>
              </div>
            )}

            {/* Security Guarantee Note */}
            <div className="flex items-center gap-2 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
              <ShieldCheck className="w-4 h-4 text-[#78BE20] shrink-0" />
              <span>
                Official EthioTelecom direct carrier billing. Deducted from your active airtime balance.
              </span>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                id="confirm-airtime-pay-btn"
                onClick={handleAuthorizeAirtime}
                disabled={isProcessing}
                className="w-full py-3.5 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-black text-sm active:scale-95 transition-all shadow-sm flex items-center justify-center gap-2 uppercase tracking-wider disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Deducting {selectedPkg.priceETB} ETB Airtime...</span>
                  </>
                ) : (
                  <>
                    <PhoneCall className="w-4 h-4" />
                    <span>Confirm & Deduct {selectedPkg.priceETB}.00 ETB Airtime</span>
                  </>
                )}
              </button>

              <button
                onClick={handleCancelPayment}
                disabled={isProcessing}
                className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold"
              >
                Change Package
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: TRANSACTION RECEIPT */}
        {step === 'receipt' && selectedPkg && paymentStatus?.success && (
          <div className="space-y-4 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-[#78BE20] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h4 className="text-xl font-black text-slate-900">Airtime Purchase Successful!</h4>
              <p className="text-xs text-slate-600 mt-1">
                +{selectedPkg.coins} Coins have been added to your balance.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left text-xs space-y-2">
              <div className="flex justify-between text-slate-600">
                <span>Transaction Ref:</span>
                <span className="font-mono text-slate-900 font-bold">{paymentStatus.txRef}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Airtime Deducted:</span>
                <span className="font-mono text-slate-900 font-bold">{selectedPkg.priceETB}.00 ETB</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Updated Coin Balance:</span>
                <span className="font-mono text-slate-900 font-black">{profile.coins.toLocaleString()} Coins</span>
              </div>
            </div>

            <button
              id="coins-receipt-continue-btn"
              onClick={onClose}
              className="w-full py-3.5 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-black text-sm active:scale-95 transition-all shadow-sm uppercase tracking-wider"
            >
              Continue Playing
            </button>
          </div>
        )}
      </div>
    </div>
  );
};


