/**
 * Color Rush - International Commercial Quality Reaction Game
 * 
 * Features:
 * - Single Tournament Game (Dynamic progressive challenge, No Easy/Normal/Hard customer UI)
 * - Large readable central color stage with dimensional glass finish & chromatic glow
 * - Tactile, large touch answer cards with instant active feedback
 * - Fast transitions, floating score bubbles, streak combo multipliers
 * - Clean Top HUD: Score, Combo, Accuracy %, Round Progress & Precision Timer Bar
 * - Pause and Comprehensive Final Results Modal
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ColorItem, FloatingPoint } from './types';
import { generateProgressiveChallenge } from './colorGenerator';
import { SoundFX } from '../../engine/soundEffects';
import { GameDefinition } from '../../types';
import { 
  Heart, 
  Flame, 
  Zap, 
  Pause, 
  Play, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Award, 
  Target, 
  Sparkles, 
  CheckCircle2, 
  XCircle,
  X
} from 'lucide-react';

interface ColorRushGameProps {
  game: GameDefinition;
  onGameOver: (score: number, durationSeconds: number) => void;
  onExit: () => void;
  isAudioEnabled?: boolean;
}

export const ColorRushGame: React.FC<ColorRushGameProps> = ({
  game,
  onGameOver,
  onExit,
  isAudioEnabled = true,
}) => {
  // Game Status
  const [status, setStatus] = useState<'playing' | 'paused' | 'game_over'>('playing');
  const [muted, setMuted] = useState(!isAudioEnabled);

  // Core Metrics
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [round, setRound] = useState(1);
  const [totalTaps, setTotalTaps] = useState(0);
  const [correctTaps, setCorrectTaps] = useState(0);

  // Active Round State
  const [targetColor, setTargetColor] = useState<ColorItem | null>(null);
  const [options, setOptions] = useState<ColorItem[]>([]);
  const [roundTimeLimit, setRoundTimeLimit] = useState(3800);
  const [timeRemaining, setTimeRemaining] = useState(3800);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [feedbackState, setFeedbackState] = useState<'correct' | 'wrong' | null>(null);
  const [floatingPoints, setFloatingPoints] = useState<FloatingPoint[]>([]);

  // Persistent Best Score
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('teleplay_color_rush_best');
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  const sessionStartTimeRef = useRef<number>(Date.now());
  const timerRafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number>(Date.now());
  const isTransitioningRef = useRef<boolean>(false);

  // Calculate live accuracy
  const accuracy = totalTaps > 0 ? Math.round((correctTaps / totalTaps) * 100) : 100;

  // Sound sync
  useEffect(() => {
    SoundFX.setMuted(muted);
  }, [muted]);

  /**
   * Spawns floating score bubble
   */
  const spawnFloatingPoint = (pts: number, comboText?: string) => {
    const id = `pt_${Date.now()}_${Math.random()}`;
    setFloatingPoints((prev) => [...prev, { id, points: pts, comboText, x: 50, y: 40 }]);
    setTimeout(() => {
      setFloatingPoints((prev) => prev.filter((p) => p.id !== id));
    }, 850);
  };

  /**
   * Loads a new progressive challenge round
   */
  const loadNewRound = useCallback((currentRound: number) => {
    const { target, options: newOptions, timeLimitMs } = generateProgressiveChallenge(currentRound);
    setTargetColor(target);
    setOptions(newOptions);
    setRoundTimeLimit(timeLimitMs);
    setTimeRemaining(timeLimitMs);
    setSelectedOptionId(null);
    setFeedbackState(null);
    isTransitioningRef.current = false;
    lastTickRef.current = performance.now();
  }, []);

  // Initial load
  useEffect(() => {
    loadNewRound(1);
    sessionStartTimeRef.current = Date.now();
  }, [loadNewRound]);

  /**
   * Concludes tournament session
   */
  const handleEndGame = useCallback((finalScore: number) => {
    setStatus('game_over');
    SoundFX.playGameOver();

    setBestScore((prev) => {
      if (finalScore > prev) {
        try {
          localStorage.setItem('teleplay_color_rush_best', finalScore.toString());
        } catch {}
        return finalScore;
      }
      return prev;
    });

    const elapsed = Math.max(1, Math.round((Date.now() - sessionStartTimeRef.current) / 1000));
    onGameOver(finalScore, elapsed);
  }, [onGameOver]);

  /**
   * Countdown loop for active round
   */
  useEffect(() => {
    if (status !== 'playing' || isTransitioningRef.current) {
      if (timerRafRef.current) cancelAnimationFrame(timerRafRef.current);
      return;
    }

    lastTickRef.current = performance.now();

    const loop = (now: number) => {
      const delta = now - lastTickRef.current;
      lastTickRef.current = now;

      setTimeRemaining((prev) => {
        const next = prev - delta;
        if (next <= 0) {
          // Timeout = treat as wrong choice
          handleTimeout();
          return 0;
        }
        return next;
      });

      timerRafRef.current = requestAnimationFrame(loop);
    };

    timerRafRef.current = requestAnimationFrame(loop);

    return () => {
      if (timerRafRef.current) cancelAnimationFrame(timerRafRef.current);
    };
  }, [status, round]);

  /**
   * Handles timeout on a round
   */
  const handleTimeout = () => {
    if (isTransitioningRef.current || status !== 'playing') return;
    isTransitioningRef.current = true;

    SoundFX.playLifeLost();
    setFeedbackState('wrong');
    setCombo(0);
    setTotalTaps((t) => t + 1);

    const nextLives = lives - 1;
    setLives(nextLives);

    if (nextLives <= 0) {
      setTimeout(() => handleEndGame(score), 350);
    } else {
      setTimeout(() => {
        setRound((r) => {
          const nextR = r + 1;
          loadNewRound(nextR);
          return nextR;
        });
      }, 220);
    }
  };

  /**
   * Handles user tapping an option card
   */
  const handleSelectOption = (option: ColorItem) => {
    if (isTransitioningRef.current || status !== 'playing') return;
    isTransitioningRef.current = true;

    setSelectedOptionId(option.id);
    setTotalTaps((t) => t + 1);

    if (option.isCorrect) {
      // 1. CORRECT MATCH
      const timeRatio = Math.max(0.1, timeRemaining / roundTimeLimit);
      const speedBonus = Math.round(timeRatio * 150);
      const comboMult = combo + 1;
      const roundBase = 100 + round * 15;
      const earned = (roundBase + speedBonus) * Math.min(comboMult, 5);

      setScore((s) => s + earned);
      setCorrectTaps((c) => c + 1);
      setCombo(comboMult);
      setMaxCombo((m) => Math.max(m, comboMult));
      setFeedbackState('correct');

      SoundFX.playMatch(comboMult);
      spawnFloatingPoint(earned, comboMult > 1 ? `x${comboMult} Combo!` : undefined);

      setTimeout(() => {
        setRound((r) => {
          const nextR = r + 1;
          loadNewRound(nextR);
          return nextR;
        });
      }, 180);
    } else {
      // 2. WRONG MATCH
      SoundFX.playLifeLost();
      setFeedbackState('wrong');
      setCombo(0);

      const nextLives = lives - 1;
      setLives(nextLives);

      if (nextLives <= 0) {
        setTimeout(() => handleEndGame(score), 350);
      } else {
        setTimeout(() => {
          setRound((r) => {
            const nextR = r + 1;
            loadNewRound(nextR);
            return nextR;
          });
        }, 220);
      }
    }
  };

  /**
   * Reset and play again
   */
  const handleRestart = () => {
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setLives(3);
    setRound(1);
    setTotalTaps(0);
    setCorrectTaps(0);
    setFloatingPoints([]);
    setStatus('playing');
    sessionStartTimeRef.current = Date.now();
    loadNewRound(1);
    SoundFX.playTap();
  };

  const timerPercent = Math.max(0, Math.min(100, (timeRemaining / roundTimeLimit) * 100));

  return (
    <div className="relative w-full max-w-lg mx-auto flex flex-col items-center select-none bg-[#02142B] rounded-3xl overflow-hidden border-2 border-[#0B3B70] shadow-2xl min-h-[580px]">
      
      {/* 1. TOP GAME HUD (Score, Combo, Accuracy, Progress, Sound, Pause) */}
      <div className="w-full bg-gradient-to-r from-[#0B3B70] via-[#05234A] to-[#0B3B70] px-4 py-3 border-b border-[#0B3B70] flex items-center justify-between z-20">
        
        {/* Left: Round / Lives */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1 rounded-xl bg-[#0B3B70] border border-[#70C922]/50 text-[#70C922] text-xs font-black uppercase tracking-wider flex items-center gap-1 shadow-sm">
            <Target className="w-3.5 h-3.5" />
            <span>RND {round}</span>
          </div>

          <div className="flex items-center gap-1">
            {[1, 2, 3].map((heartIndex) => (
              <Heart
                key={heartIndex}
                className={`w-4 h-4 transition-all duration-200 ${
                  heartIndex <= lives
                    ? 'text-rose-500 fill-rose-500 scale-100 drop-shadow-[0_0_6px_rgba(244,63,94,0.7)]'
                    : 'text-slate-600 scale-75 opacity-40'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Center: Score & Combo Pill */}
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-center">
            <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Score</div>
            <div className="text-base font-black font-mono text-white leading-none">
              {score.toLocaleString()}
            </div>
          </div>

          {combo > 1 && (
            <div className="px-2 py-0.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center gap-1 shadow-md animate-bounce">
              <Flame className="w-3.5 h-3.5 fill-current" />
              <span>x{combo}</span>
            </div>
          )}
        </div>

        {/* Right: Sound, Pause & Exit */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setMuted(!muted)}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setStatus('paused')}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Pause Game"
          >
            <Pause className="w-4 h-4" />
          </button>

          <button
            onClick={onExit}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-rose-500/30 text-slate-300 hover:text-rose-300 transition-colors"
            title="Exit Game"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. PRECISION COUNTDOWN TIMER BAR */}
      <div className="w-full h-2 bg-slate-900 overflow-hidden relative border-b border-[#0B3B70]/60">
        <div
          className={`h-full transition-all duration-75 ${
            timerPercent > 50
              ? 'bg-[#70C922]'
              : timerPercent > 25
              ? 'bg-amber-400'
              : 'bg-rose-500 animate-pulse'
          }`}
          style={{ width: `${timerPercent}%` }}
        />
      </div>

      {/* 3. MAIN COLOR STAGE & INTERACTIVE TOUCH TARGETS */}
      <div className="relative w-full flex-1 flex flex-col items-center justify-between p-4 sm:p-5 overflow-hidden">
        
        {/* Floating Score Popups */}
        {floatingPoints.map((fp) => (
          <div
            key={fp.id}
            className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none font-mono font-black animate-bounce text-amber-300 text-2xl drop-shadow-[0_0_12px_rgba(0,0,0,0.9)] text-center"
          >
            +{fp.points}
            {fp.comboText && <div className="text-xs font-sans text-[#70C922] font-black uppercase tracking-wider">{fp.comboText}</div>}
          </div>
        ))}

        {/* TARGET COLOR STAGE: Large readable color sphere */}
        <div className="w-full flex flex-col items-center my-auto">
          <div className="text-[11px] text-slate-400 font-bold uppercase tracking-widest mb-2 flex items-center gap-1.5">
            <span>Match Target Color</span>
            <span className="text-[#70C922]">• Accuracy {accuracy}%</span>
          </div>

          <div
            className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl p-1.5 shadow-2xl transition-transform duration-200 flex items-center justify-center"
            style={{
              boxShadow: targetColor ? `0 0 35px ${targetColor.hex}60` : undefined,
            }}
          >
            {/* Outer Glow Ring */}
            <div
              className="w-full h-full rounded-2xl border-4 border-white/80 shadow-inner flex items-center justify-center overflow-hidden relative"
              style={{ backgroundColor: targetColor?.hex || '#ffffff' }}
            >
              {/* Glossy Curved Highlight Overlay */}
              <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent pointer-events-none rounded-t-xl" />
              
              {/* Center Target Icon */}
              <div className="w-8 h-8 rounded-full bg-black/20 backdrop-blur-xs border border-white/40 flex items-center justify-center text-white">
                <Target className="w-4 h-4 drop-shadow-md" />
              </div>
            </div>
          </div>

          {/* Color Name Badge */}
          {targetColor?.name && (
            <div className="mt-2.5 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700 text-slate-300 font-bold text-xs">
              {targetColor.name}
            </div>
          )}
        </div>

        {/* ANSWER CARDS GRID: 4 or 6 Large Touch Targets */}
        <div className={`w-full grid gap-3 max-w-sm sm:max-w-md ${
          options.length === 6 ? 'grid-cols-3' : 'grid-cols-2'
        }`}>
          {options.map((option) => {
            const isSelected = selectedOptionId === option.id;
            const isCorrect = option.isCorrect;

            let cardBorder = 'border-slate-700/80 hover:border-white/50';
            if (feedbackState && isSelected) {
              cardBorder = isCorrect ? 'border-[#70C922] ring-4 ring-[#70C922]/50' : 'border-rose-500 ring-4 ring-rose-500/50';
            }

            return (
              <button
                key={option.id}
                onClick={() => handleSelectOption(option)}
                disabled={feedbackState !== null}
                className={`relative h-20 sm:h-24 rounded-2xl border-2 transition-all duration-100 flex items-center justify-center overflow-hidden shadow-lg active:scale-95 cursor-pointer ${cardBorder}`}
                style={{ backgroundColor: option.hex }}
              >
                {/* Gloss Glass Highlight */}
                <div className="absolute top-0 inset-x-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent pointer-events-none" />

                {/* Instant Feedback Overlay */}
                {feedbackState && isSelected && (
                  <div className={`absolute inset-0 flex items-center justify-center ${
                    isCorrect ? 'bg-emerald-500/40 backdrop-blur-xs' : 'bg-rose-500/40 backdrop-blur-xs'
                  }`}>
                    {isCorrect ? (
                      <CheckCircle2 className="w-10 h-10 text-white drop-shadow-lg animate-in zoom-in-75" />
                    ) : (
                      <XCircle className="w-10 h-10 text-white drop-shadow-lg animate-in zoom-in-75" />
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. PAUSE OVERLAY */}
      {status === 'paused' && (
        <div className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
          <div className="w-16 h-16 rounded-3xl bg-[#0B3B70] border-2 border-[#70C922] flex items-center justify-center text-[#70C922] mb-4 shadow-xl">
            <Pause className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-black text-white mb-2">Game Paused</h3>
          <p className="text-xs text-slate-300 mb-6">Score: {score.toLocaleString()} • Round: {round}</p>

          <div className="w-full max-w-xs space-y-3">
            <button
              onClick={() => setStatus('playing')}
              className="w-full py-3.5 rounded-2xl bg-[#70C922] hover:bg-[#5ea81b] text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Resume Game</span>
            </button>

            <button
              onClick={handleRestart}
              className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restart Match</span>
            </button>

            <button
              onClick={onExit}
              className="w-full py-2 text-xs text-slate-400 hover:text-white font-semibold transition-colors cursor-pointer"
            >
              Exit to Arcade
            </button>
          </div>
        </div>
      )}

      {/* 5. GAME OVER / FINAL RESULTS MODAL */}
      {status === 'game_over' && (
        <div className="absolute inset-0 z-50 bg-gradient-to-b from-[#0B3B70] via-[#05234A] to-[#02142B] flex flex-col items-center justify-center p-6 text-center animate-in zoom-in-95">
          
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#70C922]/20 border border-[#70C922]/50 text-[#70C922] text-xs font-black uppercase tracking-wider mb-3">
            <Award className="w-4 h-4" />
            <span>Tournament Match Completed</span>
          </div>

          {score >= bestScore && score > 0 && (
            <div className="mb-2 px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300 font-black text-xs flex items-center gap-1.5 animate-pulse">
              <Sparkles className="w-3.5 h-3.5" />
              <span>NEW PERSONAL HIGH SCORE!</span>
            </div>
          )}

          {/* Final Score */}
          <div className="text-4xl sm:text-5xl font-black text-white font-mono tracking-tight mb-1">
            {score.toLocaleString()}
          </div>
          <div className="text-xs text-slate-300 uppercase tracking-widest font-semibold mb-5">
            Final Color Rush Score
          </div>

          {/* Breakdown Matrix */}
          <div className="w-full max-w-xs grid grid-cols-2 gap-2.5 mb-6 text-left">
            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Best Score</div>
              <div className="text-amber-400 font-black font-mono text-base">{Math.max(score, bestScore).toLocaleString()}</div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Tournament Rank</div>
              <div className="text-[#70C922] font-black font-mono text-base">
                {score > 6000 ? 'Top 5 Tier' : score > 2500 ? 'Silver Tier' : 'Bronze Tier'}
              </div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Accuracy</div>
              <div className="text-cyan-400 font-black font-mono text-base">{accuracy}%</div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Max Combo</div>
              <div className="text-white font-black font-mono text-base">{maxCombo}x Streak</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full max-w-xs space-y-2.5">
            <button
              onClick={handleRestart}
              className="w-full py-3.5 rounded-2xl bg-[#70C922] hover:bg-[#5ea81b] text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl transition-transform active:scale-95 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>PLAY AGAIN</span>
            </button>

            <button
              onClick={onExit}
              className="w-full py-2.5 text-xs text-slate-400 hover:text-white font-semibold transition-colors cursor-pointer"
            >
              Back to Games Portal
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
