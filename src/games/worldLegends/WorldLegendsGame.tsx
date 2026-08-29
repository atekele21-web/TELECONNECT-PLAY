/**
 * World Legends - International Commercial Quality World Knowledge Tournament Game
 * 
 * Features:
 * - 6 Verified Knowledge Categories: Countries, Capital Cities, Flags, Landmarks, Geography, World Facts
 * - Exact 10-Question Session with balanced category coverage & randomized choices
 * - 15-Second response countdown timer with speed bonus multipliers
 * - Instant selection lock (no double-answering) with emerald/crimson feedback & educational snippets
 * - Top HUD: Question 1/10 progress pips, Score, Timer, Sound, Pause, Exit
 * - Final Tournament Results: Score, Correct/Wrong, Accuracy %, Best Score, Rank Tier, Play Again, Exit
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TriviaQuestion, RoundResult } from './types';
import { getTenQuestionSession } from './questionBank';
import { SoundFX } from '../../engine/soundEffects';
import { GameDefinition } from '../../types';
import { 
  Globe, 
  Landmark, 
  Flag, 
  MapPin, 
  Compass, 
  BookOpen, 
  Award, 
  CheckCircle2, 
  XCircle, 
  Timer, 
  Flame, 
  Sparkles, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Pause, 
  Play, 
  ChevronRight,
  X
} from 'lucide-react';

interface WorldLegendsGameProps {
  game: GameDefinition;
  onGameOver: (score: number, durationSeconds: number) => void;
  onExit: () => void;
  isAudioEnabled?: boolean;
}

export const WorldLegendsGame: React.FC<WorldLegendsGameProps> = ({
  game,
  onGameOver,
  onExit,
  isAudioEnabled = true,
}) => {
  // Session State
  const [questions, setQuestions] = useState<TriviaQuestion[]>(() => getTenQuestionSession());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState<'playing' | 'paused' | 'game_over'>('playing');
  const [muted, setMuted] = useState(!isAudioEnabled);

  // Score & Performance
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [roundHistory, setRoundHistory] = useState<RoundResult[]>([]);

  // Current Question Timing & Selection
  const [timeRemaining, setTimeRemaining] = useState(15);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // Persistent Best Score
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('teleplay_world_legends_best');
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  const sessionStartTimeRef = useRef<number>(Date.now());
  const questionStartTimeRef = useRef<number>(Date.now());
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const currentQuestion = questions[currentIndex] || questions[0];

  // Sound sync
  useEffect(() => {
    SoundFX.setMuted(muted);
  }, [muted]);

  /**
   * Category visual badge helper
   */
  const getCategoryBadge = (category: TriviaQuestion['category']) => {
    switch (category) {
      case 'Countries':
        return { icon: Globe, color: 'text-emerald-400', bg: 'bg-emerald-500/20 border-emerald-500/40' };
      case 'Capital Cities':
        return { icon: MapPin, color: 'text-cyan-400', bg: 'bg-cyan-500/20 border-cyan-500/40' };
      case 'Flags':
        return { icon: Flag, color: 'text-amber-400', bg: 'bg-amber-500/20 border-amber-500/40' };
      case 'Landmarks':
        return { icon: Landmark, color: 'text-purple-400', bg: 'bg-purple-500/20 border-purple-500/40' };
      case 'Geography':
        return { icon: Compass, color: 'text-blue-400', bg: 'bg-blue-500/20 border-blue-500/40' };
      case 'World Facts':
        return { icon: BookOpen, color: 'text-rose-400', bg: 'bg-rose-500/20 border-rose-500/40' };
    }
  };

  /**
   * Handle Session Finish
   */
  const handleEndGame = useCallback((finalScore: number) => {
    setStatus('game_over');
    SoundFX.playLevelComplete();

    setBestScore((prev) => {
      if (finalScore > prev) {
        try {
          localStorage.setItem('teleplay_world_legends_best', finalScore.toString());
        } catch {}
        return finalScore;
      }
      return prev;
    });

    const elapsed = Math.max(1, Math.round((Date.now() - sessionStartTimeRef.current) / 1000));
    onGameOver(finalScore, elapsed);
  }, [onGameOver]);

  /**
   * Question timer countdown
   */
  useEffect(() => {
    if (status !== 'playing' || isAnswered) {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      return;
    }

    timerIntervalRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerIntervalRef.current!);
          handleSelectOption(-1); // Timeout
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [status, isAnswered, currentIndex]);

  /**
   * Loads next question or ends tournament match
   */
  const handleAdvance = useCallback(() => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOptionIndex(null);
      setIsAnswered(false);
      setTimeRemaining(15);
      questionStartTimeRef.current = Date.now();
    } else {
      handleEndGame(score);
    }
  }, [currentIndex, questions.length, score, handleEndGame]);

  /**
   * Handles user tapping one of the 4 answer choices (A, B, C, D)
   */
  const handleSelectOption = (choiceIndex: number) => {
    if (isAnswered || status !== 'playing') return;
    setIsAnswered(true);
    setSelectedOptionIndex(choiceIndex);

    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

    const timeSpent = Math.max(1, Math.round((Date.now() - questionStartTimeRef.current) / 1000));
    const isCorrect = choiceIndex === currentQuestion.correctAnswerIndex;

    let pointsEarned = 0;
    if (isCorrect) {
      // Speed multiplier bonus: faster response = more bonus
      const speedBonus = Math.max(10, (15 - timeSpent) * 10);
      const streakMultiplier = Math.min(streak + 1, 4);
      pointsEarned = (100 + speedBonus) * streakMultiplier;

      setScore((s) => s + pointsEarned);
      setCorrectCount((c) => c + 1);
      setStreak((st) => {
        const nextSt = st + 1;
        setMaxStreak((m) => Math.max(m, nextSt));
        return nextSt;
      });

      SoundFX.playMatch(streak + 1);
    } else {
      setWrongCount((w) => w + 1);
      setStreak(0);
      SoundFX.playLifeLost();
    }

    setRoundHistory((prev) => [
      ...prev,
      {
        questionId: currentQuestion.id,
        category: currentQuestion.category,
        userAnswerIndex: choiceIndex,
        correctAnswerIndex: currentQuestion.correctAnswerIndex,
        isCorrect,
        timeSpentSeconds: timeSpent,
        pointsEarned,
      },
    ]);

    // Automatically transition after 1.4 seconds
    setTimeout(() => {
      handleAdvance();
    }, 1400);
  };

  /**
   * Reset session and play again
   */
  const handleRestart = () => {
    const newSessionQuestions = getTenQuestionSession();
    setQuestions(newSessionQuestions);
    setCurrentIndex(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setWrongCount(0);
    setRoundHistory([]);
    setSelectedOptionIndex(null);
    setIsAnswered(false);
    setTimeRemaining(15);
    setStatus('playing');
    sessionStartTimeRef.current = Date.now();
    questionStartTimeRef.current = Date.now();
    SoundFX.playTap();
  };

  const badge = getCategoryBadge(currentQuestion.category);
  const CategoryIcon = badge.icon;
  const accuracy = roundHistory.length > 0 ? Math.round((correctCount / roundHistory.length) * 100) : 100;

  return (
    <div className="relative w-full max-w-lg mx-auto flex flex-col items-center select-none bg-[#02142B] rounded-3xl overflow-hidden border-2 border-[#0B3B70] shadow-2xl min-h-[590px]">
      
      {/* 1. TOP GAME HUD (Question 1/10, Score, Timer, Sound, Pause, Exit) */}
      <div className="w-full bg-gradient-to-r from-[#0B3B70] via-[#05234A] to-[#0B3B70] px-4 py-3 border-b border-[#0B3B70] flex items-center justify-between z-20">
        
        {/* Left: Question Progress Counter */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1 rounded-xl bg-[#0B3B70] border border-[#70C922]/50 text-[#70C922] text-xs font-black uppercase tracking-wider flex items-center gap-1 shadow-sm">
            <span>Q {currentIndex + 1}/10</span>
          </div>

          {streak > 1 && (
            <div className="px-2 py-0.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center gap-1 shadow-md animate-bounce">
              <Flame className="w-3.5 h-3.5 fill-current" />
              <span>x{streak} Streak</span>
            </div>
          )}
        </div>

        {/* Center: Live Score */}
        <div className="flex flex-col items-center">
          <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Score</div>
          <div className="text-base font-black font-mono text-white leading-none">
            {score.toLocaleString()}
          </div>
        </div>

        {/* Right: Timer Pill & Controls */}
        <div className="flex items-center gap-1.5">
          <div className={`px-2.5 py-1 rounded-xl font-mono text-xs font-black flex items-center gap-1 border ${
            timeRemaining <= 5
              ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse'
              : 'bg-slate-900/90 border-[#0B3B70] text-amber-300'
          }`}>
            <Timer className="w-3.5 h-3.5" />
            <span>{timeRemaining}s</span>
          </div>

          <button
            onClick={() => setMuted(!muted)}
            className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setStatus('paused')}
            className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Pause Game"
          >
            <Pause className="w-4 h-4" />
          </button>

          <button
            onClick={onExit}
            className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-rose-500/30 text-slate-300 hover:text-rose-300 transition-colors"
            title="Exit Game"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. PROGRESS PIPS (10 Questions Indicator) */}
      <div className="w-full bg-[#05234A]/80 px-4 py-2 flex items-center justify-between gap-1.5 border-b border-[#0B3B70]">
        {questions.map((q, idx) => {
          const res = roundHistory[idx];
          let pipStyle = 'bg-slate-700/60';
          if (idx === currentIndex) pipStyle = 'bg-white ring-2 ring-[#70C922] scale-125';
          else if (res && res.isCorrect) pipStyle = 'bg-[#70C922]';
          else if (res && !res.isCorrect) pipStyle = 'bg-rose-500';

          return (
            <div
              key={q.id}
              className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${pipStyle}`}
            />
          );
        })}
      </div>

      {/* 3. MAIN QUESTION CARD & 4 LARGE ANSWER BUTTONS */}
      <div className="relative w-full flex-1 flex flex-col justify-between p-4 sm:p-5 overflow-hidden">
        
        {/* Category & Question Area */}
        <div className="w-full flex flex-col items-center text-center">
          
          {/* Category Pill */}
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-black uppercase tracking-wider mb-3 ${badge.bg} ${badge.color}`}>
            <CategoryIcon className="w-3.5 h-3.5" />
            <span>{currentQuestion.category}</span>
          </div>

          {/* Question Text */}
          <h2 className="text-base sm:text-lg font-bold text-white leading-snug max-w-md">
            {currentQuestion.question}
          </h2>

          {/* Educational Explanation Banner on Answered */}
          {isAnswered && (
            <div className="mt-3 p-3 rounded-2xl bg-[#05234A]/90 border border-cyan-500/40 text-left text-xs text-slate-200 animate-in fade-in zoom-in-95 max-w-md w-full shadow-lg">
              <div className="font-bold text-cyan-300 flex items-center gap-1 mb-1">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Verified World Fact:</span>
              </div>
              <p className="text-slate-300 leading-relaxed text-[11px]">
                {currentQuestion.explanation}
              </p>
            </div>
          )}
        </div>

        {/* 4 Large Answer Buttons (A, B, C, D) */}
        <div className="w-full space-y-2.5 mt-4 max-w-md mx-auto">
          {currentQuestion.options.map((optionText, idx) => {
            const letter = ['A', 'B', 'C', 'D'][idx];
            const isSelected = selectedOptionIndex === idx;
            const isCorrect = idx === currentQuestion.correctAnswerIndex;

            let buttonTheme = 'bg-[#05234A]/90 border-slate-700/80 text-white hover:border-[#70C922]/50 hover:bg-[#0B3B70]';
            let iconBadge = null;

            if (isAnswered) {
              if (isCorrect) {
                buttonTheme = 'bg-emerald-950/80 border-[#70C922] text-[#70C922] ring-2 ring-[#70C922]/50 shadow-[0_0_15px_rgba(112,201,34,0.3)]';
                iconBadge = <CheckCircle2 className="w-5 h-5 text-[#70C922] ml-auto shrink-0" />;
              } else if (isSelected && !isCorrect) {
                buttonTheme = 'bg-rose-950/80 border-rose-500 text-rose-300 ring-2 ring-rose-500/50 shadow-[0_0_15px_rgba(244,63,94,0.3)]';
                iconBadge = <XCircle className="w-5 h-5 text-rose-400 ml-auto shrink-0" />;
              } else {
                buttonTheme = 'bg-slate-900/50 border-slate-800 text-slate-500 opacity-50';
              }
            }

            return (
              <button
                key={idx}
                onClick={() => handleSelectOption(idx)}
                disabled={isAnswered}
                className={`w-full min-h-[52px] px-4 py-2.5 rounded-2xl border-2 flex items-center gap-3 font-semibold text-sm transition-all duration-150 active:scale-98 cursor-pointer ${buttonTheme}`}
              >
                {/* Option Letter Tag */}
                <div className={`w-7 h-7 rounded-xl flex items-center justify-center font-mono font-black text-xs shrink-0 ${
                  isAnswered && isCorrect
                    ? 'bg-[#70C922] text-slate-950'
                    : isAnswered && isSelected && !isCorrect
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-800 text-slate-300'
                }`}>
                  {letter}
                </div>

                {/* Option Text */}
                <span className="text-left leading-tight flex-1">{optionText}</span>

                {/* Status Indicator */}
                {iconBadge}
              </button>
            );
          })}
        </div>

        {/* Immediate Next Button on Answered */}
        {isAnswered && (
          <div className="mt-3 flex justify-end max-w-md w-full mx-auto">
            <button
              onClick={handleAdvance}
              className="px-4 py-2 rounded-xl bg-[#70C922] hover:bg-[#5ea81b] text-slate-950 font-black text-xs flex items-center gap-1 shadow-md transition-transform active:scale-95 cursor-pointer"
            >
              <span>{currentIndex + 1 < questions.length ? 'Next Question' : 'View Results'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* 4. PAUSE OVERLAY */}
      {status === 'paused' && (
        <div className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
          <div className="w-16 h-16 rounded-3xl bg-[#0B3B70] border-2 border-[#70C922] flex items-center justify-center text-[#70C922] mb-4 shadow-xl">
            <Pause className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-black text-white mb-2">Game Paused</h3>
          <p className="text-xs text-slate-300 mb-6">Score: {score.toLocaleString()} • Question: {currentIndex + 1}/10</p>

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

      {/* 5. FINAL RESULTS SCREEN (Score, Correct, Wrong, Accuracy, Tournament Result, Play Again, Exit) */}
      {status === 'game_over' && (
        <div className="absolute inset-0 z-50 bg-gradient-to-b from-[#0B3B70] via-[#05234A] to-[#02142B] flex flex-col items-center justify-center p-6 text-center animate-in zoom-in-95 overflow-y-auto">
          
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#70C922]/20 border border-[#70C922]/50 text-[#70C922] text-xs font-black uppercase tracking-wider mb-3">
            <Award className="w-4 h-4" />
            <span>Tournament Session Complete</span>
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
            World Legends Final Score
          </div>

          {/* Breakdown Matrix */}
          <div className="w-full max-w-xs grid grid-cols-2 gap-2.5 mb-6 text-left">
            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Correct Answers</div>
              <div className="text-[#70C922] font-black font-mono text-base">{correctCount} / 10</div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Wrong / Missed</div>
              <div className="text-rose-400 font-black font-mono text-base">{wrongCount} / 10</div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Accuracy</div>
              <div className="text-cyan-400 font-black font-mono text-base">{accuracy}%</div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Tournament Rank</div>
              <div className="text-amber-400 font-black font-mono text-base">
                {correctCount >= 8 ? 'Master Scholar' : correctCount >= 5 ? 'Explorer' : 'Novice'}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full max-w-xs space-y-2.5">
            <button
              onClick={handleRestart}
              className="w-full py-3.5 rounded-2xl bg-[#70C922] hover:bg-[#5ea81b] text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl transition-transform active:scale-95 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>PLAY AGAIN (NEW 10 QUESTIONS)</span>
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
