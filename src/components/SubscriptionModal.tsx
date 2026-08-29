/**
 * EthioTelecom Airtime Subscription Management Modal
 * Plans:
 * - DAILY: 5 ETB -> SMS '1' to 977 (Unsubscribe: 'STOP 1' to 977)
 * - WEEKLY: 15 ETB -> SMS '2' to 977 (Unsubscribe: 'STOP 2' to 977)
 * - MONTHLY: 35 ETB -> SMS '3' to 977 (Unsubscribe: 'STOP 3' to 977)
 */

import React, { useState } from 'react';
import { UserProfile, SubscriptionPlan } from '../types';
import { SUBSCRIPTION_PLANS, PlanDetails } from '../services/subscriptionService';
import { 
  X, 
  MessageSquare, 
  Check, 
  ShieldCheck, 
  Copy, 
  CheckCheck,
  Send,
  AlertCircle,
  Sparkles
} from 'lucide-react';

interface SubscriptionModalProps {
  profile: UserProfile;
  onClose: () => void;
  onSubscribe: (plan: SubscriptionPlan) => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  profile,
  onClose,
  onSubscribe,
}) => {
  const [selectedPlanId, setSelectedPlanId] = useState<SubscriptionPlan>(
    profile.subscription?.plan && profile.subscription.plan !== 'free'
      ? profile.subscription.plan
      : 'weekly'
  );

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'subscribe' | 'unsubscribe'>('subscribe');
  const [smsTriggered, setSmsTriggered] = useState<boolean>(false);

  const currentPlan = SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) || SUBSCRIPTION_PLANS[1];

  // Open native Android / iOS / device SMS composer
  const handleOpenSmsComposer = (recipient: string, body: string, planId?: SubscriptionPlan) => {
    setSmsTriggered(true);
    if (planId) {
      onSubscribe(planId);
    }
    
    try {
      // Standard SMS scheme supported by Android WebView & modern mobile browsers
      const smsUri = `sms:${recipient}?body=${encodeURIComponent(body)}`;
      window.location.href = smsUri;
    } catch (e) {
      console.warn('SMS link launch blocked or not available in this environment', e);
    }
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(label);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div 
        id="subscription-modal"
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl p-5 sm:p-6 relative my-6 text-slate-900"
      >
        {/* Close Button */}
        <button
          id="close-subscription-modal-btn"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-5">
          <div className="w-12 h-12 rounded-2xl bg-[#0057A8] text-white mx-auto mb-2.5 flex items-center justify-center shadow-md">
            <MessageSquare className="w-6 h-6" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            EthioTelecom Gaming Pass
          </h3>
          <p className="text-xs text-slate-600 max-w-sm mx-auto mt-0.5">
            Billed directly via Airtime SMS to <strong className="text-[#0057A8] font-bold">977</strong>. Cancel anytime.
          </p>
        </div>

        {/* Mode Switcher: Subscribe vs Unsubscribe */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl mb-5 border border-slate-200">
          <button
            onClick={() => setActiveTab('subscribe')}
            className={`py-2 text-xs font-black rounded-lg transition-all ${
              activeTab === 'subscribe'
                ? 'bg-[#0057A8] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Subscribe (Airtime)
          </button>

          <button
            onClick={() => setActiveTab('unsubscribe')}
            className={`py-2 text-xs font-black rounded-lg transition-all ${
              activeTab === 'unsubscribe'
                ? 'bg-[#0057A8] text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Unsubscribe (STOP)
          </button>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: SUBSCRIBE PLANS */}
        {/* ========================================================================= */}
        {activeTab === 'subscribe' && (
          <div className="space-y-4">
            {/* Active Subscription Banner if user is active */}
            {profile.subscription?.isActive && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#78BE20]" />
                  <div>
                    <span className="font-bold text-slate-900">Current Plan: </span>
                    <span className="uppercase font-black text-[#0057A8]">
                      {profile.subscription.plan} PASS
                    </span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[#78BE20] text-white text-[10px] font-black">
                  ACTIVE
                </span>
              </div>
            )}

            {/* Exactly 3 Subscription Plans: DAILY (5 ETB), WEEKLY (15 ETB), MONTHLY (35 ETB) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {SUBSCRIPTION_PLANS.map((plan: PlanDetails) => {
                const isSelected = selectedPlanId === plan.id;

                return (
                  <div
                    key={plan.id}
                    id={`plan-card-${plan.id}`}
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`relative rounded-xl p-3.5 border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-blue-50/50 border-[#0057A8] ring-2 ring-[#0057A8]/30 shadow-sm'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {plan.recommended && (
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.2 rounded-full bg-[#78BE20] text-white text-[9px] font-black uppercase tracking-wider shadow-sm">
                        Popular
                      </span>
                    )}

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="text-xs font-black text-slate-900 uppercase">{plan.title}</h4>
                        <span className="text-[10px] font-bold text-[#0057A8] font-mono">
                          SMS {plan.smsBody}
                        </span>
                      </div>

                      <div className="text-lg sm:text-xl font-black text-slate-900 font-mono leading-tight">
                        {plan.priceETB} <span className="text-xs font-sans text-[#0057A8] font-bold">ETB</span>
                      </div>
                      <div className="text-[10px] text-slate-500 font-semibold mb-2">
                        {plan.id === 'daily' ? 'Per Day' : plan.id === 'weekly' ? 'Per Week' : 'Per Month'}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-1">
                      {plan.features.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-1 text-[10px] text-slate-600 leading-snug">
                          <Check className="w-3 h-3 text-[#78BE20] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Instruction Callout for Selected Plan */}
            <div className="p-3.5 bg-blue-50 rounded-xl border border-blue-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  SMS Activation Details ({currentPlan.title}):
                </span>
                <span className="text-[11px] font-mono font-bold text-[#0057A8]">
                  Airtime: {currentPlan.priceETB} ETB
                </span>
              </div>

              <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-blue-100 text-xs font-mono">
                <div className="flex-1">
                  <span className="text-slate-500">Recipient: </span>
                  <strong className="text-slate-900">977</strong>
                  <span className="mx-2 text-slate-300">|</span>
                  <span className="text-slate-500">Message: </span>
                  <strong className="text-[#0057A8] text-sm font-black">{currentPlan.smsBody}</strong>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(currentPlan.smsBody, 'body')}
                  className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-700 flex items-center gap-1 transition-colors"
                >
                  {copiedCode === 'body' ? (
                    <>
                      <CheckCheck className="w-3 h-3 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Primary Action Button: Open SMS Composer to 977 with body (1, 2, or 3) */}
            <button
              id="subscribe-open-sms-btn"
              onClick={() => handleOpenSmsComposer(currentPlan.smsRecipient, currentPlan.smsBody, currentPlan.id)}
              className="w-full py-3.5 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-black text-sm active:scale-[0.98] transition-all shadow-sm flex items-center justify-center gap-2 uppercase tracking-wider"
            >
              <Send className="w-4 h-4" />
              <span>SEND SMS '{currentPlan.smsBody}' TO 977 ({currentPlan.priceETB} ETB)</span>
            </button>

            {smsTriggered && (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950 text-xs flex items-center gap-2">
                <Check className="w-4 h-4 text-[#78BE20] shrink-0" />
                <span>
                  SMS Composer launched. Please tap <strong>Send</strong> in your device SMS app to confirm the {currentPlan.priceETB} ETB Airtime charge.
                </span>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: UNSUBSCRIBE ACTIONS (STOP 1, STOP 2, STOP 3 to 977) */}
        {/* ========================================================================= */}
        {activeTab === 'unsubscribe' && (
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">EthioTelecom Unsubscribe Procedure:</strong>
                <span>
                  To cancel auto-renewal, send the cancellation command corresponding to your plan to <strong>977</strong> via SMS.
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {SUBSCRIPTION_PLANS.map((plan: PlanDetails) => (
                <div
                  key={plan.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Cancel {plan.title} ({plan.priceETB} ETB)
                    </div>
                    <div className="text-[11px] text-slate-600 font-mono">
                      Send <strong className="text-rose-600 font-bold">{plan.unsubscribeBody}</strong> to <strong>977</strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(plan.unsubscribeBody, `unsub_${plan.id}`)}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-bold text-slate-700 flex items-center gap-1"
                    >
                      {copiedCode === `unsub_${plan.id}` ? (
                        <>
                          <CheckCheck className="w-3 h-3 text-emerald-600" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenSmsComposer(plan.smsRecipient, plan.unsubscribeBody)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#0057A8] hover:bg-[#004080] text-white text-xs font-black uppercase tracking-wider flex items-center gap-1 active:scale-95 transition-all shadow-sm"
                    >
                      <Send className="w-3 h-3" />
                      <span>SMS STOP</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Regulatory & Safety Footer */}
        <div className="mt-4 pt-3 border-t border-slate-100 text-center text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#0057A8]" />
          <span>Official EthioTelecom VAS Service • Shortcode 977 • Airtime Billed</span>
        </div>
      </div>
    </div>
  );
};


