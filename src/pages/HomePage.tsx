/**
 * Phase 2 Clean Redesign — TelePlay Ethiopia Home Screen
 * 
 * Strict White (#FFFFFF) + EthioTelecom Blue (#0057A8) + Green (#78BE20) System
 * Information Hierarchy:
 * 1. Top Capsules: [ W  0 ]  [ M  0 ]  [ COIN ICON  0 ]
 * 2. Compact Score Summary Card (Replaces large tournament blocks)
 * 3. Featured Games (Exactly 6 games, compact, visual, artwork + title + coins + PLAY)
 * 4. SMS 977 Gaming Pass Plans (Airtime direct carrier billing)
 * 5. Quick Reward Badges (Streak & Free Ad)
 */

import React from 'react';
import { GameDefinition, Tournament, UserProfile } from '../types';
import { GameCard } from '../components/GameCard';
import { 
  Coins, 
  Trophy, 
  Flame, 
  Tv, 
  Sparkles, 
  ChevronRight, 
  CheckCircle2, 
  Smartphone,
  Calendar,
  Layers
} from 'lucide-react';
import { SUBSCRIPTION_PLANS, getSmsUrl } from '../services/subscriptionService';

interface HomePageProps {
  games: GameDefinition[];
  profile: UserProfile;
  onLaunchGame: (game: GameDefinition, tourneyId?: string) => void;
  onOpenTournament: (tourney: Tournament) => void;
  onOpenEnergyModal: () => void;
  onOpenSubscriptionModal: () => void;
  onOpenDailyRewardModal: () => void;
  onWatchAd: () => void;
  onNavigateToGames: () => void;
  onNavigateToLeaderboard: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  games,
  profile,
  onLaunchGame,
  onOpenEnergyModal,
  onOpenSubscriptionModal,
  onOpenDailyRewardModal,
  onWatchAd,
  onNavigateToGames,
  onNavigateToLeaderboard,
}) => {
  // Exactly 6 featured games
  const featuredGames = games.slice(0, 6);

  // Compute real user Weekly and Monthly scores
  const weeklyScore = profile.highScores['penalty-shootout'] || profile.highScores['addis-runner'] || 0;
  const monthlyScore = Object.values(profile.highScores).reduce<number>((a, b) => a + (Number(b) || 0), 0);

  return (
    <div className="space-y-4 sm:space-y-5 pb-24 max-w-5xl mx-auto px-3 sm:px-6 pt-3 bg-white text-slate-900">
      
      {/* ========================================================================= */}
      {/* 1. TOP INFORMATION CAPSULES: [ W 0 ] [ M 0 ] [ COIN ICON 0 ] */}
      {/* ========================================================================= */}
      <section id="home-top-capsules" className="grid grid-cols-3 gap-2 sm:gap-3">
        {/* Weekly Score Capsule */}
        <div 
          id="capsule-weekly-score"
          onClick={onNavigateToLeaderboard}
          className="flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-white border border-slate-200 hover:border-[#0057A8] shadow-sm transition-all cursor-pointer group"
          title="Weekly Competition Score"
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#0057A8] text-white font-black text-xs sm:text-sm flex items-center justify-center shadow-sm shrink-0">
              W
            </div>
            <div className="min-w-0">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider leading-none">Weekly</div>
              <div className="text-sm sm:text-base font-black text-slate-900 font-mono leading-tight truncate mt-0.5">
                {weeklyScore.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Monthly Score Capsule */}
        <div 
          id="capsule-monthly-score"
          onClick={onNavigateToLeaderboard}
          className="flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-white border border-slate-200 hover:border-[#0057A8] shadow-sm transition-all cursor-pointer group"
          title="Monthly Grand Championship Score"
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#0057A8] text-white font-black text-xs sm:text-sm flex items-center justify-center shadow-sm shrink-0">
              M
            </div>
            <div className="min-w-0">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider leading-none">Monthly</div>
              <div className="text-sm sm:text-base font-black text-slate-900 font-mono leading-tight truncate mt-0.5">
                {monthlyScore.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Coin Balance Capsule */}
        <div 
          id="capsule-coin-balance"
          onClick={onOpenEnergyModal}
          className="flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-white border border-[#78BE20]/40 hover:border-[#78BE20] ring-1 ring-[#78BE20]/20 shadow-sm transition-all cursor-pointer group"
          title="Coin Balance — Tap to Buy Coins"
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#78BE20] text-white flex items-center justify-center shadow-sm shrink-0">
              <Coins className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider leading-none">Coins</div>
              <div className="text-sm sm:text-base font-black text-slate-900 font-mono leading-tight truncate mt-0.5">
                {profile.coins.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. CLEAN & COMPACT SCORE SUMMARY CARD */}
      {/* ========================================================================= */}
      <section 
        id="home-score-summary-card"
        className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4 shadow-sm"
      >
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#0057A8] text-white flex items-center justify-center">
              <Trophy className="w-3.5 h-3.5 text-[#78BE20]" />
            </div>
            <h2 className="text-xs sm:text-sm font-black text-slate-900 uppercase tracking-wider">
              Competition Score Summary
            </h2>
          </div>

          <button
            id="score-summary-view-rankings-btn"
            onClick={onNavigateToLeaderboard}
            className="text-[11px] font-bold text-[#0057A8] hover:text-[#78BE20] flex items-center gap-1 transition-colors"
          >
            <span>View Leaderboard</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {/* Weekly Competition Stat */}
          <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#0057A8] font-bold flex items-center justify-center font-mono">
                W
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-medium">Weekly Competition</div>
                <div className="text-sm font-black text-slate-900 font-mono">
                  {weeklyScore.toLocaleString()} PTS
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-blue-50 text-[#0057A8] uppercase">
                Active
              </span>
            </div>
          </div>

          {/* Monthly Grand Championship Stat */}
          <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-50 text-[#78BE20] font-bold flex items-center justify-center font-mono">
                M
              </div>
              <div>
                <div className="text-[11px] text-slate-500 font-medium">Monthly Championship</div>
                <div className="text-sm font-black text-slate-900 font-mono">
                  {monthlyScore.toLocaleString()} PTS
                </div>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-50 text-[#78BE20] uppercase">
                50K Pool
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. FEATURED GAMES (EXACTLY 6 GAMES) */}
      {/* ========================================================================= */}
      <section id="featured-games-section" className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#0057A8] text-white flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-[#78BE20]" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-black text-slate-900 leading-tight">Featured Games</h2>
            </div>
          </div>

          <button
            id="featured-games-all-btn"
            onClick={onNavigateToGames}
            className="text-xs font-bold text-[#0057A8] hover:text-[#78BE20] flex items-center gap-1 transition-colors"
          >
            <span>All Games ({games.length})</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 6 Clean, Visually Rich Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2.5 sm:gap-3.5">
          {featuredGames.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              onPlay={(g) => onLaunchGame(g)}
              userHighScore={profile.highScores[game.id]}
            />
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. SUBSCRIPTION / GAMING PASS PLANS (SMS 977) */}
      {/* ========================================================================= */}
      <section 
        id="home-subscriptions-section"
        className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#0057A8] text-white flex items-center justify-center">
              <Smartphone className="w-3.5 h-3.5 text-[#78BE20]" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-slate-900 leading-tight">
                Gaming Pass Plans
              </h3>
              <p className="text-[11px] text-slate-500">Subscribe via SMS to 977 • Airtime Carrier Billing</p>
            </div>
          </div>

          <button
            id="home-open-sub-modal-btn"
            onClick={onOpenSubscriptionModal}
            className="text-xs font-bold text-[#0057A8] hover:text-[#78BE20] flex items-center gap-1"
          >
            <span>Details</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {SUBSCRIPTION_PLANS.map((plan) => (
            <div
              key={plan.id}
              id={`home-plan-card-${plan.id}`}
              className={`p-3 rounded-xl border transition-all flex flex-col justify-between ${
                plan.popular 
                  ? 'bg-blue-50/40 border-[#0057A8] ring-1 ring-[#0057A8]/20' 
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-slate-900">{plan.name}</span>
                  {plan.badge && (
                    <span className="text-[9px] font-black uppercase px-1.5 py-0.2 rounded bg-[#78BE20] text-white">
                      {plan.badge}
                    </span>
                  )}
                </div>
                <div className="text-base font-black text-slate-900 font-mono">
                  {plan.priceETB} ETB <span className="text-[10px] text-slate-500 font-normal">/{plan.durationDays === 1 ? 'day' : plan.durationDays === 7 ? 'week' : 'month'}</span>
                </div>
                <div className="text-[11px] text-slate-600 mt-1 font-mono">
                  Send <strong className="text-[#0057A8] font-black">{plan.smsBody}</strong> to <strong className="text-slate-900">{plan.smsShortcode}</strong>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-200/80 flex items-center gap-1.5">
                <a
                  href={getSmsUrl(plan.smsShortcode, plan.smsBody)}
                  id={`home-sub-sms-btn-${plan.id}`}
                  className="flex-1 py-1.5 rounded-lg bg-[#78BE20] hover:bg-[#68a81b] text-white font-black text-xs text-center uppercase tracking-wider active:scale-95 transition-all shadow-sm"
                >
                  SMS {plan.smsBody} to 977
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. QUICK REWARDS STRIP */}
      {/* ========================================================================= */}
      <section id="home-rewards-strip" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {/* Daily Streak Bonus */}
        <button
          id="home-streak-banner"
          onClick={onOpenDailyRewardModal}
          className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#0057A8] text-left transition-all flex items-center justify-between group active:scale-[0.99]"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0057A8] flex items-center justify-center border border-blue-200 shrink-0">
              <Flame className="w-4 h-4 fill-current text-[#78BE20]" />
            </div>
            <div>
              <div className="text-xs font-black text-slate-900">Daily Login Reward</div>
              <div className="text-[11px] text-slate-500">Day {profile.streak.current} Streak • Free daily coins</div>
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#0057A8] group-hover:text-[#78BE20]">
            {profile.streak.hasClaimedToday ? 'Claimed' : 'Claim →'}
          </span>
        </button>

        {/* Free Video Sponsor */}
        <button
          id="home-video-banner"
          onClick={onWatchAd}
          className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#78BE20] text-left transition-all flex items-center justify-between group active:scale-[0.99]"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#78BE20] flex items-center justify-center border border-emerald-200 shrink-0">
              <Tv className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-black text-slate-900">Watch Sponsor Spot</div>
              <div className="text-[11px] text-slate-500">Earn +20 Free Coins instantly</div>
            </div>
          </div>
          <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
            +20 Coins
          </span>
        </button>
      </section>

    </div>
  );
};


