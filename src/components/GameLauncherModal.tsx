/**
 * Fullscreen Game Launcher Modal
 * Bridges game session lifecycle: Launching -> Active Simulation -> Game Over Summary -> Leaderboard Submission
 */

import React, { useState } from 'react';
import { GameDefinition, GameSessionResult, UserProfile } from '../types';
import { InteractiveGameRunner } from '../games/interactiveSimulator';
import { CandyBlastGame } from '../games/candyBlast/CandyBlastGame';
import { ColorRushGame } from '../games/colorRush/ColorRushGame';
import { WorldLegendsGame } from '../games/worldLegends/WorldLegendsGame';
import { PopPianoGame } from '../games/popPiano/PopPianoGame';
import { HillRiderGame } from '../games/hillRider/HillRiderGame';
import { ArcheryStrikeGame } from '../games/archeryStrike/ArcheryStrikeGame';
import { 
  X, 
  Trophy, 
  Coins, 
  RotateCcw, 
  ArrowLeft, 
  Sparkles, 
  Share2, 
  Tv, 
  Award
} from 'lucide-react';

interface GameLauncherModalProps {
  game: GameDefinition;
  profile: UserProfile;
  lastResult: GameSessionResult | null;
  onClose: () => void;
  onGameOver: (score: number, durationSeconds: number) => void;
  onPlayAgain: () => void;
  onWatchAdForDouble: () => void;
  isAudioEnabled: boolean;
}

export const GameLauncherModal: React.FC<GameLauncherModalProps> = ({
  game,
  profile,
  lastResult,
  onClose,
  onGameOver,
  onPlayAgain,
  onWatchAdForDouble,
  isAudioEnabled,
}) => {
  const [isSharing, setIsSharing] = useState(false);

  const handleShare = () => {
    setIsSharing(true);
    if (navigator.share) {
      navigator
        .share({
          title: `Play ${game.title} on TelePlay Ethiopia!`,
          text: `I scored ${lastResult?.score.toLocaleString()} on ${game.title}! Can you beat my high score on EthioTelecom TelePlay Hub?`,
          url: window.location.href,
        })
        .catch(() => {});
    }
    setTimeout(() => setIsSharing(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-md flex flex-col justify-between overflow-y-auto animate-in fade-in duration-200">
      {/* Top Game Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#0057A8] text-white border-b border-blue-800">
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit</span>
        </button>

        <div className="flex flex-col items-center">
          <span className="text-sm font-black text-white leading-tight">{game.title}</span>
          <span className="text-[10px] text-emerald-300 font-semibold">{game.titleAmharic}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-2.5 py-1 rounded-lg bg-white/20 text-white text-xs font-mono font-bold flex items-center gap-1">
            <Coins className="w-3.5 h-3.5 fill-current text-amber-300" />
            <span>{profile.subscription?.isActive ? 'VIP Pass' : `${profile.energy} Coins`}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Game Stage / Session Container */}
      <div className="flex-1 max-w-xl w-full mx-auto p-4 flex flex-col justify-center items-center">
        {!lastResult ? (
          /* ACTIVE PLAYING VIEW */
          <div className="w-full">
            {game.id === 'candy-blast' ? (
              <CandyBlastGame
                game={game}
                onGameOver={onGameOver}
                onExit={onClose}
                isAudioEnabled={isAudioEnabled}
              />
            ) : game.id === 'color-rush' ? (
              <ColorRushGame
                game={game}
                onGameOver={onGameOver}
                onExit={onClose}
                isAudioEnabled={isAudioEnabled}
              />
            ) : game.id === 'world-legends' ? (
              <WorldLegendsGame
                game={game}
                onGameOver={onGameOver}
                onExit={onClose}
                isAudioEnabled={isAudioEnabled}
              />
            ) : game.id === 'pop-piano' ? (
              <PopPianoGame
                game={game}
                onGameOver={onGameOver}
                onExit={onClose}
                isAudioEnabled={isAudioEnabled}
              />
            ) : game.id === 'hill-rider' ? (
              <HillRiderGame
                game={game}
                onGameOver={onGameOver}
                onExit={onClose}
                isAudioEnabled={isAudioEnabled}
              />
            ) : game.id === 'archery-strike' ? (
              <ArcheryStrikeGame
                game={game}
                onGameOver={onGameOver}
                onExit={onClose}
                isAudioEnabled={isAudioEnabled}
              />
            ) : (
              <InteractiveGameRunner
                game={game}
                onGameOver={onGameOver}
                onRequestRevive={onWatchAdForDouble}
                isAudioEnabled={isAudioEnabled}
              />
            )}
          </div>
        ) : (
          /* GAME OVER / MATCH SUMMARY CARD */
          <div className="w-full bg-white text-slate-900 rounded-2xl p-6 border border-slate-200 shadow-2xl text-center">
            {/* Header Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-4">
              <Award className="w-4 h-4 text-emerald-600" />
              <span>Match Completed</span>
            </div>

            {lastResult.isNewHighScore && (
              <div className="mb-3 px-4 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 font-black text-sm tracking-wide flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>NEW PERSONAL HIGH SCORE!</span>
              </div>
            )}

            {/* Big Score Counter */}
            <div className="text-4xl sm:text-5xl font-black text-[#0057A8] font-mono tracking-tight mb-1">
              {lastResult.score.toLocaleString()}
            </div>
            <div className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-6">
              Final Match Score
            </div>

            {/* Rewards Breakdown Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 flex items-center gap-3 text-left">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 font-semibold uppercase">Earned Coins</div>
                  <div className="text-base font-bold text-slate-900 font-mono">
                    +{lastResult.coinsEarned}
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 flex items-center gap-3 text-left">
                <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-[#0057A8]">
                  <Trophy className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 font-semibold uppercase">Experience XP</div>
                  <div className="text-base font-bold text-slate-900 font-mono">
                    +{lastResult.xpEarned} XP
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2.5">
              <button
                onClick={onPlayAgain}
                className="w-full py-3.5 rounded-xl bg-[#78BE20] hover:bg-[#68a81b] text-white font-black text-sm active:scale-95 transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4 stroke-[2.5]" />
                <span>PLAY AGAIN (10 Coins)</span>
              </button>

              <button
                onClick={onWatchAdForDouble}
                className="w-full py-3 rounded-xl bg-[#0057A8] hover:bg-[#00488c] text-white font-bold text-xs active:scale-95 transition-all flex items-center justify-center gap-2 shadow-sm"
              >
                <Tv className="w-4 h-4" />
                <span>Watch Ad for 2x Coins & +20 Free Coins</span>
              </button>

              <div className="flex gap-2">
                <button
                  onClick={handleShare}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-200 flex items-center justify-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#0057A8]" />
                  <span>{isSharing ? 'Copied Link!' : 'Share Score'}</span>
                </button>
                <button
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-200"
                >
                  Back to Hub
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="px-4 py-2 bg-[#0057A8] text-center text-xs text-white/80 border-t border-blue-800">
        EthioTelecom TelePlay • Official Match Engine
      </div>
    </div>
  );
};

