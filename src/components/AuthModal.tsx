/**
 * EthioTelecom Authentication Modal
 * Handles SMS OTP verification and TeleBirr SuperApp Fast Login.
 */

import React, { useState } from 'react';
import { UserProfile } from '../types';
import { AuthService } from '../services/authService';
import { 
  X, 
  Phone, 
  CheckCircle2, 
  ArrowRight, 
  ShieldCheck, 
  Wallet
} from 'lucide-react';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: (profile: UserProfile) => void;
  showToast: (type: 'success' | 'info' | 'warning' | 'error', title: string, desc?: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, onSuccess, showToast }) => {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('0911428890');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [demoHint, setDemoHint] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const res = await AuthService.requestOtp(phone);
    setIsLoading(false);

    if (res.success) {
      setStep('otp');
      setDemoHint(`Demo OTP Code: ${res.demoOtp}`);
      showToast('info', 'OTP Sent', res.message);
    } else {
      showToast('error', 'Invalid Phone', res.message);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const res = await AuthService.verifyOtp(phone, otp);
    setIsLoading(false);

    if (res.success && res.profile) {
      showToast('success', 'Logged In', res.message);
      onSuccess(res.profile);
      onClose();
    } else {
      showToast('error', 'Verification Failed', res.message);
    }
  };

  const handleTelebirrFastLogin = async () => {
    setIsLoading(true);
    const res = await AuthService.loginWithTeleBirr();
    setIsLoading(false);

    if (res.success && res.profile) {
      showToast('success', 'TeleBirr Connected', res.message);
      onSuccess(res.profile);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 mx-auto flex items-center justify-center text-[#0057A8] mb-3">
            <Phone className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-black text-slate-900">EthioTelecom Login</h3>
          <p className="text-xs text-slate-500">
            Link your phone to save scores, join tournaments & earn TeleBirr cash.
          </p>
        </div>

        {/* STEP 1: PHONE INPUT */}
        {step === 'phone' && (
          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                EthioTelecom Mobile Number
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">
                  +251
                </span>
                <input
                  type="tel"
                  value={phone.replace(/^\+251\s?/, '')}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="91 123 4567"
                  required
                  className="w-full pl-14 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-mono text-sm focus:border-[#0057A8] focus:bg-white focus:outline-none transition-colors"
                />
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Format: 09... or 07... (e.g. 0911428890)
              </span>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-extrabold text-sm active:scale-95 transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <span>{isLoading ? 'Sending SMS...' : 'GET VERIFICATION CODE'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="relative my-4 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <span className="relative px-3 bg-white text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                Or Fast Connect
              </span>
            </div>

            {/* Fast TeleBirr Login Button */}
            <button
              type="button"
              onClick={handleTelebirrFastLogin}
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-colors active:scale-95"
            >
              <Wallet className="w-4 h-4 text-[#0057A8]" />
              <span>One-Click Login with TeleBirr</span>
            </button>
          </form>
        )}

        {/* STEP 2: OTP VERIFICATION */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {demoHint && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold flex items-center justify-between">
                <span>{demoHint}</span>
                <button
                  type="button"
                  onClick={() => setOtp('1234')}
                  className="underline text-[11px] font-bold hover:text-emerald-950"
                >
                  Auto-fill 1234
                </button>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                4-Digit SMS Code
              </label>
              <input
                type="text"
                maxLength={4}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="1 2 3 4"
                required
                className="w-full text-center tracking-[1em] py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 font-mono text-xl font-bold focus:border-[#0057A8] focus:bg-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || otp.length < 4}
              className="w-full py-3 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-extrabold text-sm active:scale-95 transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isLoading ? 'Verifying...' : 'VERIFY & ENTER PORTAL'}</span>
            </button>

            <button
              type="button"
              onClick={() => setStep('phone')}
              className="w-full text-center text-xs text-slate-500 hover:text-slate-900 underline py-1"
            >
              Change Phone Number
            </button>
          </form>
        )}

        <div className="mt-5 pt-4 border-t border-slate-200 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Secured by EthioTelecom Mobile ID & TeleBirr Gateway</span>
        </div>
      </div>
    </div>
  );
};

