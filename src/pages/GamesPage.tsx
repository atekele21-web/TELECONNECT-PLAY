/**
 * Games Catalog Page for TelePlus (EthioTelecom)
 * 
 * Strict Specification:
 * - WHITE background
 * - Top 3 Info Cards (Weekly Points, Monthly Points, Available Coins)
 * - TWO tournament switcher banners / tabs: [ WEEKLY ] [ MONTHLY ]
 * - 6 Games cleanly rendered
 * - ZERO search bar, ZERO long descriptions, ZERO unnecessary text
 */

import React, { useState, useMemo } from 'react';
import { GameDefinition, UserProfile } from '../types';
import { OriginalGameArtwork } from '../components/OriginalGameArtwork';
import { GameDetailPage } from './GameDetailPage';
import { 
  Coins, 
  Play, 
  Trophy, 
  Award,
  Crown
} from 'lucide-react';

interface GamesPageProps {
  games: GameDefinition[];
  profile: UserProfile;
  onLaunchGame: (game: GameDefinition) => void;
  categoryLabels?: Record<string, string>;
  onNavigateToLeaderboard?: () => void;
}

export type TournamentTab = 'weekly' | 'monthly';

export const GamesPage: React.FC<GamesPageProps> = ({
  games,
  profile,
  onLaunchGame,
  onNavigateToLeaderboard,
}) => {
  const [activeTourneyTab, setActiveTourneyTab] = useState<TournamentTab>('weekly');
  const [activeDetailGame, setActiveDetailGame] = useState<GameDefinition | null>(null);

  // Weekly & Monthly Score Calculations
  const weeklyScore = 
    Math.min(400, profile.highScores?.['candy-blast'] || 0) + 
    Math.min(400, profile.highScores?.['color-rush'] || 0) + 
    Math.min(400, profile.highScores?.['pop-piano'] || 0);

  const monthlyScore = 
    Math.min(400, profile.highScores?.['world-legends'] || 0) + 
    Math.min(400, profile.highScores?.['hill-rider'] || 0) + 
    Math.min(400, profile.highScores?.['archery-strike'] || 0);

  const coinBalance = profile.coins ?? 25;

  // First 3 = Weekly games, Second 3 = Monthly games
  const displayedGames = useMemo(() => {
    return games.filter((_, idx) => {
      if (activeTourneyTab === 'weekly') return idx < 3;
      return idx >= 3;
    });
  }, [games, activeTourneyTab]);

  if (activeDetailGame) {
    return (
      <GameDetailPage
        game={activeDetailGame}
        profile={profile}
        onBack={() => setActiveDetailGame(null)}
        onPlay={(g) => onLaunchGame(g)}
        onViewLeaderboard={() => {
          if (onNavigateToLeaderboard) {
            onNavigateToLeaderboard();
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#17202A] pb-24 select-none">
      <div className="max-w-md md:max-w-xl lg:max-w-3xl mx-auto px-3.5 pt-4 sm:pt-4.5 space-y-4">
        
        {/* =========================================================================
            1. SCORE + COIN SUMMARY (THREE NON-CLICKABLE INFORMATION CARDS)
           ========================================================================= */}
        <section 
          id="games-score-summary" 
          className="grid grid-cols-3 gap-2"
          aria-label="Player Score and Coin Summary"
        >
          {/* Weekly Points */}
          <div 
            id="games-summary-weekly"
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
            id="games-summary-monthly"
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
            id="games-summary-coins"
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
            2. TWO TOURNAMENT BANNERS / SWITCHER: [ WEEKLY ] [ MONTHLY ]
           ========================================================================= */}
        <section id="tournament-tab-selector" className="space-y-2">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-slate-100 border border-slate-200">
            <button
              id="games-tab-weekly"
              onClick={() => setActiveTourneyTab('weekly')}
              className={`py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTourneyTab === 'weekly'
                  ? 'bg-[#8BCB3D] text-white shadow-xs'
                  : 'bg-transparent text-[#17202A] hover:text-[#1688C9]'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span>WEEKLY TOURNAMENT</span>
            </button>

            <button
              id="games-tab-monthly"
              onClick={() => setActiveTourneyTab('monthly')}
              className={`py-2.5 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTourneyTab === 'monthly'
                  ? 'bg-[#8BCB3D] text-white shadow-xs'
                  : 'bg-transparent text-[#17202A] hover:text-[#1688C9]'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>MONTHLY TOURNAMENT</span>
            </button>
          </div>

          {/* Active Tournament Mini Banner */}
          <div className="p-3 rounded-2xl bg-[#1688C9] text-white flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                <Crown className="w-4 h-4 text-[#8BCB3D]" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-black uppercase tracking-wide">
                  {activeTourneyTab === 'weekly' ? 'Weekly Tournament Games' : 'Monthly Grand Tournament Games'}
                </h3>
                <span className="text-[10px] text-blue-100 font-medium">
                  {activeTourneyTab === 'weekly' ? 'Pool: 50,000 ETB • Max 400 PTS/game' : 'Pool: 250,000 ETB • Max 400 PTS/game'}
                </span>
              </div>
            </div>

            <span className="px-2 py-0.5 rounded-md bg-[#8BCB3D] text-white text-[9px] font-black uppercase tracking-wider">
              {activeTourneyTab === 'weekly' ? '3 Games' : '3 Games'}
            </span>
          </div>
        </section>

        {/* =========================================================================
            3. CLEAN 6 GAME CARDS
           ========================================================================= */}
        <section id="games-catalog-list" className="space-y-3">
          {displayedGames.map((game) => {
            const currentScore = profile.highScores[game.id] || 0;
            const coinCost = game.entryCostCoins || (game.energyCost ? game.energyCost * 10 : 10);

            return (
              <div
                key={game.id}
                id={`game-card-${game.id}`}
                className="rounded-2xl bg-white border border-slate-200 hover:border-[#1688C9] shadow-xs p-3.5 flex items-center justify-between gap-3 transition-all"
              >
                {/* Left: Artwork + Details */}
                <div 
                  className="flex items-center gap-3 min-w-0 cursor-pointer flex-1"
                  onClick={() => setActiveDetailGame(game)}
                >
                  <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl overflow-hidden shrink-0 bg-slate-100 border border-slate-200 shadow-xs">
                    <OriginalGameArtwork gameId={game.id} className="w-full h-full" />
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <h4 className="text-sm sm:text-base font-black text-[#17202A] leading-tight truncate">
                      {game.title}
                    </h4>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] text-[#6B7280] font-bold">
                        {game.genre}
                      </span>
                      <span className="px-1.5 py-0.2 rounded bg-blue-50 text-[#1688C9] text-[9.5px] font-mono font-black border border-blue-100">
                        Best: {currentScore}/400
                      </span>
                    </div>

                    <div className="text-[10px] font-bold text-[#8BCB3D] flex items-center gap-1 font-mono">
                      <Coins className="w-3 h-3 fill-current" />
                      <span>{coinCost} Coins Entry</span>
                    </div>
                  </div>
                </div>

                {/* Right: PLAY CTA */}
                <button
                  id={`play-game-btn-${game.id}`}
                  onClick={() => onLaunchGame(game)}
                  className="px-4 py-2.5 rounded-xl bg-[#8BCB3D] hover:bg-[#7cb736] active:scale-95 text-white font-black text-xs uppercase tracking-wider shadow-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>PLAY</span>
                </button>
              </div>
            );
          })}
        </section>

      </div>
    </div>
  );
};
