/**
 * Mobile-First Bottom Navigation Bar for TelePlay Ethiopia
 * White background, Deep Blue: #0057A8, Active Green: #78BE20
 * 4 primary tabs: Home, Games, Leaderboard, Profile
 */

import React from 'react';
import { NavigationTab } from '../types';
import { Home, Gamepad2, Trophy, User } from 'lucide-react';

interface BottomNavProps {
  activeTab: NavigationTab;
  onTabChange: (tab: NavigationTab) => void;
  labels: {
    home: string;
    games: string;
    leaderboard: string;
    profile: string;
  };
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange, labels }) => {
  const tabs: { id: NavigationTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: labels.home, icon: Home },
    { id: 'games', label: labels.games, icon: Gamepad2 },
    { id: 'leaderboard', label: labels.leaderboard, icon: Trophy },
    { id: 'profile', label: labels.profile, icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-lg safe-area-bottom">
      <div className="max-w-md mx-auto px-4 py-1.5 flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              id={`bottom-nav-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              className={`relative flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all duration-200 ${
                isActive
                  ? 'text-[#78BE20] font-black'
                  : 'text-[#0057A8] hover:text-[#004080] font-semibold'
              }`}
            >
              {/* Active Indicator Bar */}
              {isActive && (
                <span className="absolute -top-1.5 w-8 h-1 rounded-full bg-[#78BE20]" />
              )}

              <div
                className={`p-1 rounded-xl transition-all duration-200 ${
                  isActive ? 'bg-[#78BE20]/15 scale-105' : 'bg-transparent'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              </div>

              <span className="text-[11px] tracking-tight mt-0.5 leading-none">
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

