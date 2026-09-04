/**
 * TelePlus Ethiopia - Official Customer Home Portal
 * 
 * Strict Specification:
 * - WHITE background
 * - Top 3 Info Cards:
 *   1. Weekly Points ("W" graphic)
 *   2. Monthly Points ("M" graphic)
 *   3. Available Coins (clean coin graphic)
 *   (Not clickable, purely informational)
 * - Existing Promotional Banner (TelePlus Grand Tournament / TeleBirr cash rewards)
 * - WEEKLY TOURNAMENTS [See All] (One large horizontal card at a time, swipable)
 * - MONTHLY TOURNAMENTS [See All] (One large horizontal card at a time, swipable)
 * - NO Featured Games section
 * - NO duplicate coin balance buttons, daily rewards, or language buttons
 */

import React from 'react';
import { GameDefinition, Tournament, UserProfile } from '../types';
import { DEMO_TOURNAMENTS } from '../services/demoData';
import { OriginalGameArtwork } from '../components/OriginalGameArtwork';
import { 
  Coins, 
  Trophy, 
  Clock, 
  Play, 
  ChevronRight, 
  Award
} from 'lucide-react';
import { formatCurrencyETB } from '../utils/formatters';

interface HomePageProps {
  games?: GameDefinition[];
  tournaments?: Tournament[];
  profile: UserProfile;
  onLaunchGame: (game: GameDefinition, tourneyId?: string) => void;
  onOpenBuyCoins?: () => void;
  onNavigateToGames: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  games = [],
  tournaments = DEMO_TOURNAMENTS,
  profile,
  onLaunchGame,
  onNavigateToGames,
}) => {
  // Weekly & Monthly Score Calculations (Strictly 400 pts max per game)
  const weeklyScore = 
    Math.min(400, profile.highScores?.['candy-blast'] || 0) + 
    Math.min(400, profile.highScores?.['color-rush'] || 0) + 
    Math.min(400, profile.highScores?.['pop-piano'] || 0);

  const monthlyScore = 
    Math.min(400, profile.highScores?.['world-legends'] || 0) + 
    Math.min(400, profile.highScores?.['hill-rider'] || 0) + 
    Math.min(400, profile.highScores?.['archery-strike'] || 0);

  const coinBalance = profile.coins ?? 25;

  // Filter Tournaments into Weekly and Monthly
  const allTournaments = tournaments && tournaments.length > 0 ? tournaments : DEMO_TOURNAMENTS;
  const weeklyTournaments = allTournaments.filter((t) => t.cycle === 'weekly');
  const monthlyTournaments = allTournaments.filter((t) => t.cycle === 'monthly');

  return (
    <div className="min-h-screen bg-white text-[#17202A] pb-24 select-none">
      <div className="max-w-md md:max-w-xl lg:max-w-3xl mx-auto px-3.5 pt-4 sm:pt-4.5 space-y-4">
        
        {/* =========================================================================
            1. SCORE + COIN SUMMARY (THREE NON-CLICKABLE INFORMATION CARDS)
           ========================================================================= */}
        <section 
          id="score-coin-summary" 
          className="grid grid-cols-3 gap-2"
          aria-label="Player Score and Coin Summary"
        >
          {/* Weekly Points */}
          <div 
            id="summary-card-weekly"
            className="flex items-center gap-2 p-2.5 rounded-2xl bg-white border border-slate-200 shadow-xs select-none"
          >
            <div className="w-8 h-8 rounded-xl bg-[#1688C9] text-white flex items-center justify-center font-black text-xs shadow-xs shrink-0 border border-white/20">
              W
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider leading-none">
                Weekly
              </div>
              <div className="text-xs sm:text-sm font-black text-[#17202A] font-mono leading-tight truncate mt-0.5">
                {weeklyScore.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Monthly Points */}
          <div 
            id="summary-card-monthly"
            className="flex items-center gap-2 p-2.5 rounded-2xl bg-white border border-slate-200 shadow-xs select-none"
          >
            <div className="w-8 h-8 rounded-xl bg-[#1688C9] text-white flex items-center justify-center font-black text-xs shadow-xs shrink-0 border border-white/20">
              M
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider leading-none">
                Monthly
              </div>
              <div className="text-xs sm:text-sm font-black text-[#17202A] font-mono leading-tight truncate mt-0.5">
                {monthlyScore.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Available Coins */}
          <div 
            id="summary-card-coins"
            className="flex items-center gap-2 p-2.5 rounded-2xl bg-white border border-[#8BCB3D]/50 shadow-xs select-none"
          >
            <div className="w-8 h-8 rounded-xl bg-[#8BCB3D] text-white flex items-center justify-center shadow-xs shrink-0 border border-white/30">
              <Coins className="w-4 h-4 text-white fill-current" />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-[#6B7280] uppercase tracking-wider leading-none">
                Coins
              </div>
              <div className="text-xs sm:text-sm font-black text-[#17202A] font-mono leading-tight truncate mt-0.5">
                {coinBalance.toLocaleString()}
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            2. EXISTING PROMOTIONAL BANNER
           ========================================================================= */}
        <section 
          id="home-promo-banner"
          className="relative w-full rounded-2xl overflow-hidden bg-[#1688C9] text-white shadow-sm"
        >
          <div className="relative aspect-[21/9] sm:aspect-[24/9] w-full overflow-hidden flex items-center justify-between p-4 bg-gradient-to-r from-[#1688C9] via-[#1277b0] to-[#0e6394]">
            {/* Background Graphic Pattern */}
            <div className="absolute inset-0 opacity-15 pointer-events-none">
              <svg className="w-full h-full" viewBox="0 0 400 160" preserveAspectRatio="none">
                <circle cx="340" cy="80" r="100" fill="#8BCB3D" />
                <path d="M0 160 L180 0 L240 160 Z" fill="#ffffff" />
              </svg>
            </div>

            {/* Left Content */}
            <div className="relative z-10 max-w-[68%] space-y-1">
              <span className="inline-block px-2 py-0.5 rounded-md bg-[#8BCB3D] text-white text-[9px] font-black uppercase tracking-wider">
                ETHIOTELECOM TOURNAMENT
              </span>
              <h2 className="text-sm sm:text-lg font-black text-white leading-tight tracking-tight drop-shadow-sm">
                Compete & Win Up to 50,000 ETB
              </h2>
              <p className="text-[10px] sm:text-xs text-blue-50 font-medium line-clamp-1">
                Play weekly & monthly tournaments with TeleBirr cash rewards.
              </p>
            </div>

            {/* Right Graphic Emblem */}
            <div className="relative z-10 flex flex-col items-center justify-center shrink-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/20 flex items-center justify-center shadow-md">
                <Trophy className="w-8 h-8 text-[#8BCB3D] drop-shadow" />
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================================
            3. WEEKLY TOURNAMENTS (ONE LARGE HORIZONTAL CARD AT A TIME, SWIPABLE)
           ========================================================================= */}
        <section id="weekly-tournament-section" className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-xs sm:text-sm font-black text-[#17202A] uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#8BCB3D]" />
              <span>WEEKLY TOURNAMENTS</span>
            </h3>
            <button
              id="weekly-tournaments-see-all"
              onClick={onNavigateToGames}
              className="text-xs font-black text-[#1688C9] hover:text-[#8BCB3D] flex items-center gap-0.5 uppercase tracking-wider transition-colors cursor-pointer"
            >
              <span>SEE ALL</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>

          {/* Horizontally Swipable Single-Card Carousel */}
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-1">
            {weeklyTournaments.map((tourney) => {
              const matchedGame = games.find((g) => g.id === tourney.gameId) || games[0];
              return (
                <div
                  key={tourney.id}
                  id={`tournament-weekly-card-${tourney.id}`}
                  className="snap-center shrink-0 w-full rounded-2xl bg-white border border-slate-200 hover:border-[#1688C9] shadow-sm p-4 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all"
                >
                  {/* Left: Prominent Artwork + Info */}
                  <div className="flex items-center gap-3.5 w-full sm:w-auto">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 bg-slate-100 border border-slate-200 shadow-xs">
                      <OriginalGameArtwork gameId={matchedGame.id} className="w-full h-full" />
                    </div>

                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-[#1688C9] text-white text-[9px] font-black uppercase tracking-wider">
                          WEEKLY
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 flex items-center gap-0.5">
                          <Clock className="w-2.5 h-2.5 text-[#8BCB3D]" />
                          <span>3d left</span>
                        </span>
                      </div>

                      <h4 className="text-base font-black text-[#17202A] leading-tight truncate">
                        {matchedGame.title}
                      </h4>

                      <div className="text-xs font-black text-[#1688C9] flex items-center gap-1">
                        <Trophy className="w-3.5 h-3.5 text-[#8BCB3D] shrink-0" />
                        <span>Pool: {formatCurrencyETB(tourney.prizePoolETB)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: PLAY NOW CTA */}
                  <button
                    id={`play-weekly-tourney-${tourney.id}`}
                    onClick={() => onLaunchGame(matchedGame, tourney.id)}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#8BCB3D] hover:bg-[#7cb736] active:scale-95 text-white font-black text-xs uppercase tracking-wider shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>PLAY NOW</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* =========================================================================
            4. MONTHLY TOURNAMENTS (ONE LARGE HORIZONTAL CARD AT A TIME, SWIPABLE)
           ========================================================================= */}
        <section id="monthly-tournament-section" className="space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-xs sm:text-sm font-black text-[#17202A] uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#1688C9]" />
              <span>MONTHLY TOURNAMENTS</span>
            </h3>
            <button
              id="monthly-tournaments-see-all"
              onClick={onNavigateToGames}
              className="text-xs font-black text-[#1688C9] hover:text-[#8BCB3D] flex items-center gap-0.5 uppercase tracking-wider transition-colors cursor-pointer"
            >
              <span>SEE ALL</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          </div>

          {/* Horizontally Swipable Single-Card Carousel */}
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-1">
            {monthlyTournaments.map((tourney) => {
              const matchedGame = games.find((g) => g.id === tourney.gameId) || games[0];
              return (
                <div
                  key={tourney.id}
                  id={`tournament-monthly-card-${tourney.id}`}
                  className="snap-center shrink-0 w-full rounded-2xl bg-white border border-slate-200 hover:border-[#1688C9] shadow-sm p-4 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all"
                >
                  {/* Left: Prominent Artwork + Info */}
                  <div className="flex items-center gap-3.5 w-full sm:w-auto">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 bg-slate-100 border border-slate-200 shadow-xs">
                      <OriginalGameArtwork gameId={matchedGame.id} className="w-full h-full" />
                    </div>

                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-md bg-[#1688C9] text-white text-[9px] font-black uppercase tracking-wider">
                          MONTHLY
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold text-blue-800 bg-blue-50 border border-blue-200 flex items-center gap-0.5">
                          <Clock className="w-2.5 h-2.5 text-[#1688C9]" />
                          <span>8d left</span>
                        </span>
                      </div>

                      <h4 className="text-base font-black text-[#17202A] leading-tight truncate">
                        {matchedGame.title}
                      </h4>

                      <div className="text-xs font-black text-[#1688C9] flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-[#8BCB3D] shrink-0" />
                        <span>Pool: {formatCurrencyETB(tourney.prizePoolETB)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: PLAY NOW CTA */}
                  <button
                    id={`play-monthly-tourney-${tourney.id}`}
                    onClick={() => onLaunchGame(matchedGame, tourney.id)}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#8BCB3D] hover:bg-[#7cb736] active:scale-95 text-white font-black text-xs uppercase tracking-wider shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>PLAY NOW</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

      </div>
    </div>
  );
};
