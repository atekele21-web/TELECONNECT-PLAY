/**
 * Global Header Component for TelePlay Ethiopia (EthioTelecom)
 * Deep Blue: #0057A8, Green: #78BE20, White: #FFFFFF
 */

import React, { useState } from 'react';
import { UserProfile, LanguageCode } from '../types';
import { 
  Coins, 
  Plus, 
  Flame, 
  Globe, 
  User, 
  ChevronDown,
  Gamepad2
} from 'lucide-react';

interface HeaderProps {
  profile: UserProfile;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  onOpenEnergyModal: () => void;
  onOpenSubscriptionModal: () => void;
  onOpenDailyRewardModal: () => void;
  onOpenAuthModal: () => void;
  onOpenProfileTab: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  language,
  onLanguageChange,
  onOpenEnergyModal,
  onOpenSubscriptionModal,
  onOpenDailyRewardModal,
  onOpenAuthModal,
  onOpenProfileTab,
}) => {
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const languages: { code: LanguageCode; label: string; flag: string }[] = [
    { code: 'en', label: 'English', flag: 'EN' },
    { code: 'am', label: 'አማርኛ', flag: 'አማ' },
    { code: 'om', label: 'Afaan Oromoo', flag: 'OM' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0057A8] text-white shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-2">
        {/* Left: EthioTelecom Service Branding */}
        <div 
          id="header-brand"
          className="flex items-center gap-2 cursor-pointer select-none" 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          {/* Custom EthioTelecom Logo Emblem */}
          <div className="w-9 h-9 rounded-xl bg-[#78BE20] flex items-center justify-center shadow-md shrink-0">
            <span className="font-black text-xs text-white tracking-tighter">ET</span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 leading-none">
              <span className="text-base sm:text-lg font-black text-white tracking-tight">TelePlay</span>
              <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-[#78BE20] text-white uppercase tracking-wider">
                ETHIO
              </span>
            </div>
            <span className="text-[10px] text-blue-100 font-medium">
              EthioTelecom
            </span>
          </div>
        </div>

        {/* Center / Right Section: Coin Balance + PURCHASE COINS */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Coin Balance HUD */}
          <div
            id="header-coin-hud"
            onClick={onOpenEnergyModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#004080] hover:bg-[#003366] text-white cursor-pointer transition-all active:scale-95 border border-white/10"
            title="Coin Balance — Tap to Purchase Coins"
          >
            <div className="w-5 h-5 rounded-lg bg-[#78BE20] flex items-center justify-center text-white shrink-0">
              <Coins className="w-3.5 h-3.5 fill-current" />
            </div>

            <div className="flex items-center gap-1">
              <span className="text-xs font-black font-mono leading-none">
                {profile.coins ? profile.coins.toLocaleString() : (profile.energy * 25).toLocaleString()}
              </span>
              <span className="text-[10px] text-blue-200 font-medium">Coins</span>
            </div>
          </div>

          {/* Dedicated "BUY COINS" Button */}
          <button
            id="header-purchase-coins-btn"
            onClick={onOpenEnergyModal}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-black text-xs active:scale-95 transition-all shadow-sm whitespace-nowrap uppercase tracking-wider"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span className="hidden sm:inline">BUY COINS</span>
            <span className="sm:hidden">BUY COINS</span>
          </button>

          {/* Daily Reward Streak Quick Trigger */}
          <button
            id="header-streak-btn"
            onClick={onOpenDailyRewardModal}
            className={`p-2 rounded-xl transition-all ${
              profile.streak.hasClaimedToday
                ? 'bg-[#004080] text-blue-200 hover:text-white'
                : 'bg-[#78BE20] text-white animate-pulse'
            }`}
            title="Daily Streak Bonus"
          >
            <Flame className="w-4 h-4 fill-current" />
          </button>

          {/* Language Selector */}
          <div className="relative">
            <button
              id="header-language-btn"
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#004080] hover:bg-[#003366] text-white text-xs font-semibold"
              title="Change Language"
            >
              <Globe className="w-3.5 h-3.5 text-[#78BE20]" />
              <span className="uppercase text-[11px] font-bold">{language}</span>
              <ChevronDown className="w-3 h-3 text-blue-200" />
            </button>

            {langDropdownOpen && (
              <div className="absolute right-0 mt-1.5 w-36 bg-white text-slate-800 rounded-xl border border-slate-200 shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-150">
                {languages.map((item) => (
                  <button
                    key={item.code}
                    onClick={() => {
                      onLanguageChange(item.code);
                      setLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center justify-between transition-colors ${
                      language === item.code
                        ? 'bg-[#78BE20] text-white font-bold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] opacity-70 font-mono">{item.flag}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Profile Shortcut */}
          <button
            id="header-profile-btn"
            onClick={onOpenProfileTab}
            className="w-8 h-8 rounded-xl bg-[#004080] hover:bg-[#003366] border border-white/10 flex items-center justify-center text-white transition-all overflow-hidden"
            title="Profile"
          >
            <User className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    </header>
  );
};

