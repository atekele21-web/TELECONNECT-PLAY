/**
 * Global Top Header / Branding Area for TelePlus (Ethio Telecom)
 * 
 * Strict Layout:
 * [ ETHIO TELECOM LOGO ]       [ TelePlus ]       [ BUY COINS ]
 * 
 * Features:
 * - Single horizontal row on all mobile and desktop screen sizes
 * - Official Ethio Telecom logo on left
 * - Pure "TelePlus" wordmark centered (no "ETHIO" tag)
 * - Premium green "BUY COINS" pill button on right
 * - Clean white background with refined depth and elevation
 * - Balanced vertical breathing room
 */

import React from 'react';
import { UserProfile } from '../types';
import { EthioTelecomLogo } from './EthioTelecomLogo';
import { Menu } from 'lucide-react';

interface HeaderProps {
  profile?: UserProfile;
  onOpenBuyCoins: () => void;
  onOpenMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenBuyCoins,
  onOpenMenu,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-100/90 shadow-[0_2px_12px_rgba(0,0,0,0.04)] select-none">
      <div className="max-w-md md:max-w-xl lg:max-w-3xl mx-auto px-3.5 sm:px-4 py-3 sm:py-3.5 flex items-center justify-between gap-2 min-h-[64px]">
        {/* 1. LEFT: Menu button & Official Ethio Telecom Branding */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenMenu && (
            <button
              id="header-main-menu-btn"
              type="button"
              onClick={onOpenMenu}
              aria-label="Open TelePlus Menu"
              className="p-1.5 rounded-xl text-[#17202A] hover:bg-slate-100 active:scale-95 transition-colors cursor-pointer"
              title="Menu"
            >
              <Menu className="w-5 h-5 stroke-[2.2]" />
            </button>
          )}

          <div 
            id="header-brand-logo"
            className="flex items-center cursor-pointer shrink-0 transition-opacity hover:opacity-90 active:scale-98" 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            title="Ethio Telecom"
          >
            <EthioTelecomLogo size="md" />
          </div>
        </div>

        {/* 2. CENTER: TelePlus Portal Visual Identity (No "ETHIO" text) */}
        <div 
          id="header-teleplus-title"
          className="flex items-center justify-center text-center cursor-pointer px-1 shrink-0 transition-transform active:scale-98"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          title="TelePlus Gaming Portal"
        >
          <span className="text-[17px] sm:text-[20px] font-black tracking-tight text-[#17202A] select-none">
            Tele<span className="text-[#0072CE]">Plus</span>
          </span>
        </div>

        {/* 3. RIGHT: BUY COINS Premium Gaming Action Button */}
        <div className="flex items-center justify-end shrink-0">
          <button
            id="header-buy-coins-btn"
            type="button"
            onClick={onOpenBuyCoins}
            aria-label="Buy Coins"
            className="group relative flex items-center justify-center gap-1.5 px-3 sm:px-3.5 h-[32px] sm:h-[34px] rounded-full bg-gradient-to-b from-[#7BC626] via-[#6DB81C] to-[#5AA112] hover:from-[#85D22C] hover:via-[#74C320] hover:to-[#62AD15] active:from-[#5AA112] active:to-[#4E8F0E] active:scale-[0.97] text-white font-extrabold text-[11px] sm:text-xs tracking-wider uppercase transition-all duration-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_2px_8px_rgba(109,184,28,0.38),0_1px_2px_rgba(0,0,0,0.06)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_4px_12px_rgba(109,184,28,0.48)] border border-[#8CD635]/70 cursor-pointer select-none shrink-0"
          >
            {/* Premium Stylized Gaming Coin + '+' Add Icon */}
            <svg
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-3.5 h-3.5 sm:w-[15px] sm:h-[15px] shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]"
              aria-hidden="true"
            >
              {/* Coin Base Drop Shadow Ring */}
              <circle cx="6.5" cy="8.5" r="5.5" fill="#FDF0A6" stroke="#FFFFFF" strokeWidth="0.9" />
              {/* Coin Inner Relief Ring */}
              <circle cx="6.5" cy="8.5" r="4.2" stroke="#CA8A04" strokeWidth="0.75" fill="#FACC15" />
              {/* Coin Center Geometric Star / Shimmer Accent */}
              <path
                d="M6.5 6.2L7 7.7L8.5 7.9L7.4 8.9L7.7 10.4L6.5 9.7L5.3 10.4L5.6 8.9L4.5 7.9L6 7.7L6.5 6.2Z"
                fill="#FEF08A"
              />
              {/* Small "+" Add Coin Badge attached on top-right */}
              <circle cx="12" cy="4.2" r="3.2" fill="#15803D" stroke="#FFFFFF" strokeWidth="0.9" />
              <path
                d="M12 2.6V5.8M10.4 4.2H13.6"
                stroke="#FFFFFF"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
            </svg>

            {/* Crisp High-Contrast Typography */}
            <span className="leading-none whitespace-nowrap drop-shadow-[0_1px_1px_rgba(0,0,0,0.22)]">
              BUY COINS
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};

