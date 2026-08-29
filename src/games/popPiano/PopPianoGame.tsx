/**
 * POP PIANO - High-Speed Original Rhythm Tile Game
 * 
 * Features:
 * - 4 Vertical Lanes with synchronized falling piano tiles
 * - Unified Audio/Visual Game Clock (zero drift Web Audio & RAF loop)
 * - 3 Original Compositions: "Abyssinian Sunrise", "Starlight Sonatina", "Neon Velocity"
 * - 3 Difficulty Modes: EASY, NORMAL, HARD (adjusting speed, density, tolerance)
 * - Judgements: PERFECT (+300 pts), GOOD (+150 pts), MISS (0 pts, combo break)
 * - Dynamic combo multipliers, live accuracy %, and song progress bar
 * - Multi-touch mobile hit zones + full keyboard support ([D] [F] [J] [K] / [1] [2] [3] [4])
 * - Golden particle bursts, lane glow pulses, and rich acoustic harmonic synthesis
 * - Pause, Restart, Song/Mode Selector, and Detailed Results Performance Analytics
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PianoDifficulty, JudgementType, PianoNote, HitEffect, BurstParticle, SongDefinition } from './types';
import { ORIGINAL_SONGS } from './songs';
import { PianoSynth } from './audioEngine';
import { GameDefinition } from '../../types';
import {
  Music,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Award,
  Flame,
  Target,
  Sparkles,
  Heart,
  ChevronRight,
  X,
  Zap,
  Activity,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface PopPianoGameProps {
  game: GameDefinition;
  onGameOver: (score: number, durationSeconds: number) => void;
  onExit: () => void;
  isAudioEnabled?: boolean;
}

export const PopPianoGame: React.FC<PopPianoGameProps> = ({
  game,
  onGameOver,
  onExit,
  isAudioEnabled = true,
}) => {
  // Game Setup & Status
  const [status, setStatus] = useState<'menu' | 'playing' | 'paused' | 'game_over' | 'completed'>('menu');
  const [difficulty, setDifficulty] = useState<PianoDifficulty>('NORMAL');
  const [selectedSongIndex, setSelectedSongIndex] = useState<number>(0);
  const [muted, setMuted] = useState(!isAudioEnabled);

  // Performance Metrics
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [perfectCount, setPerfectCount] = useState(0);
  const [goodCount, setGoodCount] = useState(0);
  const [missCount, setMissCount] = useState(0);
  const [lives, setLives] = useState(3);
  const [progress, setProgress] = useState(0);

  // Active Game State
  const [notesState, setNotesState] = useState<PianoNote[]>([]);
  const [hitEffects, setHitEffects] = useState<HitEffect[]>([]);
  const [burstParticles, setBurstParticles] = useState<BurstParticle[]>([]);
  const [activeLaneFlashes, setActiveLaneFlashes] = useState<{ [lane: number]: 'hit' | 'miss' | null }>({
    0: null, 1: null, 2: null, 3: null,
  });

  // Persistent High Scores
  const [bestScores, setBestScores] = useState<Record<string, Record<PianoDifficulty, number>>>(() => {
    try {
      const saved = localStorage.getItem('teleplay_pop_piano_best');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Clock references for zero-drift synchronization
  const songStartTimeRef = useRef<number>(0);
  const pauseTimeRef = useRef<number>(0);
  const elapsedMsRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);
  const notesRef = useRef<PianoNote[]>([]);

  const activeSong = ORIGINAL_SONGS[selectedSongIndex] || ORIGINAL_SONGS[0];

  // Tolerance Windows (ms) based on difficulty
  const getToleranceWindows = (diff: PianoDifficulty) => {
    switch (diff) {
      case 'EASY':
        return { perfect: 140, good: 260, scrollDuration: 1500 };
      case 'NORMAL':
        return { perfect: 105, good: 200, scrollDuration: 1100 };
      case 'HARD':
        return { perfect: 75, good: 145, scrollDuration: 820 };
    }
  };

  const { perfect: perfectWindow, good: goodWindow, scrollDuration } = getToleranceWindows(difficulty);

  // Synchronize audio mute state
  useEffect(() => {
    PianoSynth.setMuted(muted);
  }, [muted]);

  /**
   * Spawn particle burst on Perfect Hit
   */
  const spawnBurstParticles = (lane: number) => {
    const laneCenterX = (lane * 25) + 12.5; // percentage
    const hitZoneY = 82; // percentage
    const newParticles: BurstParticle[] = [];

    for (let i = 0; i < 12; i++) {
      const angle = (Math.PI * 2 * i) / 12 + (Math.random() * 0.4 - 0.2);
      const speed = Math.random() * 4 + 2;
      newParticles.push({
        id: `p_${Date.now()}_${Math.random()}`,
        x: laneCenterX,
        y: hitZoneY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        color: ['#70C922', '#fbbf24', '#38bdf8', '#ffffff'][Math.floor(Math.random() * 4)],
        size: Math.random() * 5 + 3,
        alpha: 1,
      });
    }

    setBurstParticles((prev) => [...prev, ...newParticles]);
  };

  /**
   * Spawn a floating judgement popup
   */
  const spawnHitEffect = (lane: 0 | 1 | 2 | 3, type: JudgementType, points: number) => {
    const id = `hit_${Date.now()}_${Math.random()}`;
    const laneCenterX = (lane * 25) + 12.5;
    const text = type === 'PERFECT' ? 'PERFECT' : type === 'GOOD' ? 'GOOD' : 'MISS';

    setHitEffects((prev) => [
      ...prev,
      { id, lane, type, points, text, x: laneCenterX, y: 78, createdAt: Date.now() },
    ]);

    setTimeout(() => {
      setHitEffects((prev) => prev.filter((e) => e.id !== id));
    }, 600);
  };

  /**
   * Flash Lane visually
   */
  const triggerLaneFlash = (lane: number, type: 'hit' | 'miss') => {
    setActiveLaneFlashes((prev) => ({ ...prev, [lane]: type }));
    setTimeout(() => {
      setActiveLaneFlashes((prev) => ({ ...prev, [lane]: null }));
    }, 140);
  };

  /**
   * Conclude Match / Trigger Results Screen
   */
  const finishGame = useCallback((isSuccess: boolean, finalScore: number) => {
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    setStatus(isSuccess ? 'completed' : 'game_over');

    // Save High Score
    setBestScores((prev) => {
      const songScores = prev[activeSong.id] || { EASY: 0, NORMAL: 0, HARD: 0 };
      const currentBest = songScores[difficulty] || 0;
      if (finalScore > currentBest) {
        const updated = {
          ...prev,
          [activeSong.id]: {
            ...songScores,
            [difficulty]: finalScore,
          },
        };
        try {
          localStorage.setItem('teleplay_pop_piano_best', JSON.stringify(updated));
        } catch {}
        return updated;
      }
      return prev;
    });

    const elapsedSeconds = Math.max(1, Math.round(elapsedMsRef.current / 1000));
    onGameOver(finalScore, elapsedSeconds);
  }, [activeSong.id, difficulty, onGameOver]);

  /**
   * Start a New Match
   */
  const handleStartGame = (songIdx: number, diff: PianoDifficulty) => {
    setSelectedSongIndex(songIdx);
    setDifficulty(diff);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setPerfectCount(0);
    setGoodCount(0);
    setMissCount(0);
    setLives(3);
    setProgress(0);
    setHitEffects([]);
    setBurstParticles([]);

    // Deep clone song notes for this difficulty
    const targetSong = ORIGINAL_SONGS[songIdx];
    const initialNotes = targetSong.notes[diff].map((n) => ({
      ...n,
      isHit: false,
      judgement: undefined,
      hitTimeOffsetMs: undefined,
    }));

    notesRef.current = initialNotes;
    setNotesState(initialNotes);

    PianoSynth.init();
    songStartTimeRef.current = performance.now();
    elapsedMsRef.current = 0;
    setStatus('playing');
  };

  /**
   * Player taps a specific lane (0, 1, 2, 3)
   */
  const handleLanePress = (lane: 0 | 1 | 2 | 3) => {
    if (status !== 'playing') return;

    const currentElapsed = elapsedMsRef.current;
    const notes = notesRef.current;

    // Find the earliest unhit note in this lane within reasonable hit range
    let bestNoteIndex = -1;
    let minDelta = Infinity;

    for (let i = 0; i < notes.length; i++) {
      const note = notes[i];
      if (note.lane === lane && !note.isHit) {
        const delta = Math.abs(currentElapsed - note.targetTimeMs);
        if (delta <= goodWindow) {
          if (delta < minDelta) {
            minDelta = delta;
            bestNoteIndex = i;
          }
        }
      }
    }

    if (bestNoteIndex !== -1) {
      // VALID HIT!
      const note = notes[bestNoteIndex];
      note.isHit = true;
      note.hitTimeOffsetMs = minDelta;

      const isPerfect = minDelta <= perfectWindow;
      const judgementType: JudgementType = isPerfect ? 'PERFECT' : 'GOOD';
      note.judgement = judgementType;

      // Play synthesized acoustic piano note
      PianoSynth.playPianoNote(note.frequency, 0.9, 0.95);

      if (isPerfect) {
        PianoSynth.playPerfectChime();
        spawnBurstParticles(lane);
      }

      // Calculate score with combo multiplier
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));

      const comboMultiplier = 1 + Math.min(nextCombo * 0.05, 1.5);
      const basePoints = isPerfect ? 300 : 150;
      const points = Math.round(basePoints * comboMultiplier);

      setScore((s) => s + points);
      if (isPerfect) {
        setPerfectCount((p) => p + 1);
      } else {
        setGoodCount((g) => g + 1);
      }

      spawnHitEffect(lane, judgementType, points);
      triggerLaneFlash(lane, 'hit');
    } else {
      // GHOST / EMPTY TAP (Tapped when no note is present)
      triggerLaneFlash(lane, 'miss');
      PianoSynth.playMissThud();
      setCombo(0);
      spawnHitEffect(lane, 'MISS', 0);
    }

    // Force update of notes state for rendering
    setNotesState([...notes]);
  };

  /**
   * Keyboard controls listener ([D] [F] [J] [K] or [1] [2] [3] [4])
   */
  useEffect(() => {
    if (status !== 'playing') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      if (key === 'd' || key === '1') {
        handleLanePress(0);
      } else if (key === 'f' || key === '2') {
        handleLanePress(1);
      } else if (key === 'j' || key === '3') {
        handleLanePress(2);
      } else if (key === 'k' || key === '4') {
        handleLanePress(3);
      } else if (key === 'escape' || key === 'p') {
        setStatus('paused');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, combo, perfectWindow, goodWindow]);

  /**
   * Main High-Precision Game Loop (Zero Audio/Visual Drift)
   */
  useEffect(() => {
    if (status !== 'playing') {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      return;
    }

    let isRunning = true;

    const gameLoop = (now: number) => {
      if (!isRunning) return;

      const elapsed = now - songStartTimeRef.current;
      elapsedMsRef.current = elapsed;

      // Update Song Progress Bar (0 to 1)
      const songDuration = activeSong.durationMs;
      const currentProgress = Math.min(1, elapsed / songDuration);
      setProgress(currentProgress);

      const notes = notesRef.current;
      let stateChanged = false;
      let newLives = lives;
      let newMisses = missCount;

      // Check for Missed Notes (passed hit window without tap)
      for (let i = 0; i < notes.length; i++) {
        const note = notes[i];
        if (!note.isHit && elapsed > note.targetTimeMs + goodWindow) {
          note.isHit = true;
          note.judgement = 'MISS';
          stateChanged = true;

          newMisses += 1;
          newLives -= 1;

          setCombo(0);
          setMissCount(newMisses);
          setLives(newLives);
          spawnHitEffect(note.lane, 'MISS', 0);
          triggerLaneFlash(note.lane, 'miss');
          PianoSynth.playMissThud();

          if (newLives <= 0) {
            // Out of lives!
            finishGame(false, score);
            return;
          }
        }
      }

      // Check for song completion
      const allNotesResolved = notes.length > 0 && notes.every((n) => n.isHit);
      if (allNotesResolved && elapsed > songDuration) {
        finishGame(true, score);
        return;
      }

      // Animate burst particles
      setBurstParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx * 0.15,
            y: p.y + p.vy * 0.15,
            alpha: p.alpha - 0.04,
          }))
          .filter((p) => p.alpha > 0)
      );

      if (stateChanged) {
        setNotesState([...notes]);
      }

      rafIdRef.current = requestAnimationFrame(gameLoop);
    };

    rafIdRef.current = requestAnimationFrame(gameLoop);

    return () => {
      isRunning = false;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [status, activeSong, goodWindow, lives, missCount, score, finishGame]);

  // Pause / Resume Handlers
  const handlePause = () => {
    if (status === 'playing') {
      pauseTimeRef.current = performance.now();
      setStatus('paused');
    }
  };

  const handleResume = () => {
    if (status === 'paused') {
      const pausedDuration = performance.now() - pauseTimeRef.current;
      songStartTimeRef.current += pausedDuration;
      setStatus('playing');
    }
  };

  // Accuracy Calculation
  const totalJudgements = perfectCount + goodCount + missCount;
  const accuracy = totalJudgements > 0
    ? Math.round(((perfectCount * 1.0 + goodCount * 0.5) / totalJudgements) * 100)
    : 100;

  const currentBestScore = (bestScores[activeSong.id] && bestScores[activeSong.id][difficulty]) || 0;

  return (
    <div className="relative w-full max-w-md mx-auto flex flex-col items-center select-none bg-[#020d1c] rounded-3xl overflow-hidden border-2 border-[#0B3B70] shadow-2xl min-h-[620px]">
      
      {/* 1. TOP HEADER HUD */}
      <div className="w-full bg-gradient-to-r from-[#0B3B70] via-[#05234A] to-[#0B3B70] px-4 py-2.5 border-b border-[#0B3B70] flex items-center justify-between z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-violet-500 via-indigo-500 to-[#70C922] flex items-center justify-center text-white font-black shadow-md">
            <Music className="w-4 h-4" />
          </div>
          <div>
            <div className="text-white font-extrabold text-sm tracking-wide flex items-center gap-1.5">
              <span>Pop Piano</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded font-black tracking-wider uppercase ${
                difficulty === 'HARD' 
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' 
                  : difficulty === 'NORMAL'
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              }`}>
                {difficulty}
              </span>
            </div>
            <div className="text-[10px] text-slate-300 font-medium truncate max-w-[120px]">
              {activeSong.title}
            </div>
          </div>
        </div>

        {/* Action Controls & Hearts */}
        <div className="flex items-center gap-2">
          {status === 'playing' && (
            <div className="flex items-center gap-1 bg-slate-900/70 px-2 py-1 rounded-full border border-slate-700/50">
              {[1, 2, 3].map((h) => (
                <Heart
                  key={h}
                  className={`w-3.5 h-3.5 transition-all ${
                    h <= lives
                      ? 'text-rose-500 fill-rose-500 drop-shadow-[0_0_4px_rgba(244,63,94,0.6)]'
                      : 'text-slate-600 fill-transparent opacity-40'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Audio toggle */}
          <button
            onClick={() => setMuted(!muted)}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
            title={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Pause */}
          {status === 'playing' && (
            <button
              onClick={handlePause}
              className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
              title="Pause"
            >
              <Pause className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Exit */}
          <button
            onClick={onExit}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-500/30 text-slate-300 hover:text-rose-300 transition-colors cursor-pointer"
            title="Exit Game"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. STATS & ACCURACY BAR (Score, Combo, Accuracy) */}
      {status === 'playing' && (
        <div className="w-full bg-[#05234A]/80 border-b border-[#0B3B70] px-4 py-1.5 grid grid-cols-3 gap-2 text-center text-xs z-20">
          <div className="bg-slate-900/60 rounded-xl py-1 px-2 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase font-semibold">Score</div>
            <div className="text-white font-black font-mono text-xs">{score.toLocaleString()}</div>
          </div>

          <div className="bg-slate-900/60 rounded-xl py-1 px-2 border border-slate-800">
            <div className="text-[9px] text-amber-400 uppercase font-semibold flex items-center justify-center gap-1">
              <Flame className="w-2.5 h-2.5 fill-current" />
              <span>Combo</span>
            </div>
            <div className={`font-black font-mono text-xs ${combo > 3 ? 'text-amber-300 animate-pulse' : 'text-white'}`}>
              {combo}x
            </div>
          </div>

          <div className="bg-slate-900/60 rounded-xl py-1 px-2 border border-slate-800">
            <div className="text-[9px] text-cyan-400 uppercase font-semibold flex items-center justify-center gap-1">
              <Target className="w-2.5 h-2.5" />
              <span>Accuracy</span>
            </div>
            <div className="text-white font-black font-mono text-xs">{accuracy}%</div>
          </div>
        </div>
      )}

      {/* 3. SONG PROGRESS BAR */}
      {status === 'playing' && (
        <div className="w-full h-1.5 bg-slate-900 relative overflow-hidden z-20">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-[#70C922] to-amber-400 transition-all duration-75 ease-linear rounded-r-full"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      )}

      {/* =========================================================================
          MAIN GAME BODY ROUTING
         ========================================================================= */}

      {/* 4. TRACK & DIFFICULTY SELECTION MENU */}
      {status === 'menu' && (
        <div className="w-full flex-1 flex flex-col items-center justify-between p-5 text-center animate-in fade-in overflow-y-auto max-h-[540px]">
          <div>
            {/* Animated Hero Icon */}
            <div className="relative mb-3 mt-1 inline-block">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-violet-600 via-indigo-500 to-[#70C922] p-1 shadow-[0_0_25px_rgba(139,92,246,0.4)] animate-pulse">
                <div className="w-full h-full bg-[#020d1c] rounded-[22px] flex items-center justify-center">
                  <Music className="w-10 h-10 text-violet-400" />
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-black text-white tracking-tight mb-1">
              POP PIANO
            </h2>
            <p className="text-xs text-slate-300 max-w-xs mb-4">
              Tap descending glowing piano tiles in perfect rhythm to original acoustic melodies!
            </p>
          </div>

          {/* Track Selection Cards */}
          <div className="w-full space-y-2 mb-4 text-left">
            <div className="text-[11px] uppercase tracking-widest text-slate-400 font-bold px-1">
              Select Melody:
            </div>
            {ORIGINAL_SONGS.map((song, idx) => {
              const isSelected = selectedSongIndex === idx;
              const songBest = (bestScores[song.id] && bestScores[song.id][difficulty]) || 0;

              return (
                <button
                  key={song.id}
                  onClick={() => setSelectedSongIndex(idx)}
                  className={`w-full p-3 rounded-2xl border-2 flex items-center justify-between transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-[#0B3B70]/90 border-[#70C922] shadow-[0_0_15px_rgba(112,201,34,0.3)]'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs text-slate-950 shadow-md"
                      style={{ backgroundColor: song.themeColor }}
                    >
                      {idx + 1}
                    </div>
                    <div>
                      <div className="text-white font-extrabold text-sm leading-tight flex items-center gap-1.5">
                        <span>{song.title}</span>
                      </div>
                      <div className="text-[10px] text-slate-300 font-medium">
                        {song.subtitle} • {song.bpm} BPM
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[9px] text-slate-400 uppercase font-semibold">Best</div>
                    <div className="text-white font-mono font-bold text-xs">{songBest.toLocaleString()}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Difficulty Selector Tabs */}
          <div className="w-full mb-4">
            <div className="text-[11px] uppercase tracking-widest text-slate-400 font-bold px-1 mb-1.5 text-left">
              Difficulty:
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-900/80 rounded-2xl border border-slate-800">
              {(['EASY', 'NORMAL', 'HARD'] as PianoDifficulty[]).map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    difficulty === d
                      ? d === 'HARD'
                        ? 'bg-rose-500 text-white shadow-md'
                        : d === 'NORMAL'
                        ? 'bg-amber-400 text-slate-950 shadow-md'
                        : 'bg-[#70C922] text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Start Match Button */}
          <button
            onClick={() => handleStartGame(selectedSongIndex, difficulty)}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-violet-500 via-indigo-500 to-[#70C922] hover:opacity-95 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl transition-transform active:scale-95 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Play {activeSong.title} ({difficulty})</span>
          </button>
        </div>
      )}

      {/* 5. ACTIVE PLAYING CANVAS / 4-LANE VERTICAL PLAY AREA */}
      {status === 'playing' && (
        <div className="relative w-full flex-1 flex flex-col justify-between overflow-hidden bg-slate-950 min-h-[460px]">
          
          {/* Background Ambient Grid Glow */}
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/20 via-slate-950 to-slate-950 pointer-events-none" />

          {/* 4 Vertical Lanes Grid */}
          <div className="absolute inset-0 grid grid-cols-4 divide-x divide-slate-800/80 pointer-events-none">
            {[0, 1, 2, 3].map((lane) => {
              const flash = activeLaneFlashes[lane];
              return (
                <div
                  key={lane}
                  className={`relative h-full transition-colors duration-100 ${
                    flash === 'hit'
                      ? 'bg-[#70C922]/20'
                      : flash === 'miss'
                      ? 'bg-rose-500/25'
                      : 'bg-transparent'
                  }`}
                >
                  {/* Subtle lane guideline */}
                  <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white/5 to-transparent pointer-events-none" />
                </div>
              );
            })}
          </div>

          {/* HIT ZONE / BASELINE (Placed at Y = 82%) */}
          <div className="absolute inset-x-0 top-[82%] h-1 bg-gradient-to-r from-violet-400 via-[#70C922] to-cyan-400 shadow-[0_0_12px_#70C922] z-10 pointer-events-none flex items-center justify-around">
            {[0, 1, 2, 3].map((lane) => (
              <div
                key={lane}
                className="w-12 h-6 -translate-y-2.5 rounded-lg border border-[#70C922]/60 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center text-[10px] font-mono font-bold text-slate-300"
              >
                {['D', 'F', 'J', 'K'][lane]}
              </div>
            ))}
          </div>

          {/* FALLING PIANO TILES */}
          <div className="absolute inset-0 pointer-events-none z-10">
            {notesState.map((note) => {
              if (note.isHit) return null;

              // Calculate dynamic Y position based on current elapsed time and scroll duration
              const timeUntilHitMs = note.targetTimeMs - elapsedMsRef.current;
              // If it's too far in the future to show, skip
              if (timeUntilHitMs > scrollDuration) return null;

              // Y percentage: At timeUntilHitMs = 0, y = 82%
              const progressFraction = 1 - (timeUntilHitMs / scrollDuration);
              const yPercent = progressFraction * 82; // 0% at top to 82% at hit line

              // Left percentage by lane
              const leftPercent = note.lane * 25;

              return (
                <div
                  key={note.id}
                  className="absolute w-[23.5%] h-14 rounded-2xl shadow-lg border-2 border-white/80 flex flex-col items-center justify-center overflow-hidden transition-none"
                  style={{
                    left: `calc(${leftPercent}% + 0.75%)`,
                    top: `${yPercent}%`,
                    transform: 'translateY(-50%)',
                    background: `linear-gradient(135deg, ${activeSong.themeColor}, #02142B)`,
                    boxShadow: `0 4px 15px ${activeSong.themeColor}66`,
                  }}
                >
                  {/* Gloss Highlight bar */}
                  <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />
                  
                  {/* Note Pitch Name */}
                  <span className="relative z-10 text-white font-mono font-black text-xs tracking-wider drop-shadow-md">
                    {note.pitch}
                  </span>
                </div>
              );
            })}
          </div>

          {/* HIT PARTICLES (Sparkles / Bursts) */}
          <div className="absolute inset-0 pointer-events-none z-30">
            {burstParticles.map((p) => (
              <div
                key={p.id}
                className="absolute rounded-full pointer-events-none"
                style={{
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  width: `${p.size}px`,
                  height: `${p.size}px`,
                  backgroundColor: p.color,
                  opacity: p.alpha,
                  boxShadow: `0 0 8px ${p.color}`,
                  transform: 'translate(-50%, -50%)',
                }}
              />
            ))}
          </div>

          {/* FLOATING HIT JUDGEMENT POPUPS (PERFECT / GOOD / MISS) */}
          <div className="absolute inset-0 pointer-events-none z-30">
            {hitEffects.map((e) => (
              <div
                key={e.id}
                className="absolute -translate-x-1/2 text-center pointer-events-none font-mono font-black animate-in fade-in zoom-in-50 duration-150"
                style={{
                  left: `${e.x}%`,
                  top: `${e.y}%`,
                }}
              >
                <div
                  className={`text-xs sm:text-sm uppercase tracking-wider px-2 py-0.5 rounded-full border shadow-lg ${
                    e.type === 'PERFECT'
                      ? 'bg-[#70C922]/30 border-[#70C922] text-[#70C922] drop-shadow-[0_0_10px_#70C922]'
                      : e.type === 'GOOD'
                      ? 'bg-amber-400/30 border-amber-400 text-amber-300'
                      : 'bg-rose-500/30 border-rose-500 text-rose-400'
                  }`}
                >
                  {e.text} {e.points > 0 ? `+${e.points}` : ''}
                </div>
              </div>
            ))}
          </div>

          {/* TOUCH / CLICK INTERACTIVE HIT PADDLES AT BOTTOM */}
          <div className="relative z-20 w-full grid grid-cols-4 gap-1.5 p-2 bg-gradient-to-t from-[#05234A] to-transparent mt-auto">
            {[0, 1, 2, 3].map((lane) => (
              <button
                key={lane}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleLanePress(lane as 0 | 1 | 2 | 3);
                }}
                className="h-16 rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-900/90 border-2 border-slate-700 hover:border-[#70C922] active:scale-95 active:bg-[#70C922]/20 flex flex-col items-center justify-center transition-transform cursor-pointer shadow-md"
              >
                <span className="text-white font-mono font-black text-sm">
                  {['D', 'F', 'J', 'K'][lane]}
                </span>
                <span className="text-[9px] text-slate-400 font-semibold">
                  Lane {lane + 1}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 6. PAUSE OVERLAY MODAL */}
      {status === 'paused' && (
        <div className="absolute inset-0 z-40 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
          <div className="w-16 h-16 rounded-3xl bg-[#0B3B70] border-2 border-[#70C922] flex items-center justify-center text-[#70C922] mb-4 shadow-xl">
            <Pause className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-black text-white mb-1">Match Paused</h3>
          <p className="text-xs text-slate-300 mb-6">
            Current Score: {score.toLocaleString()} • Combo: {combo}x
          </p>

          <div className="w-full max-w-xs space-y-3">
            <button
              onClick={handleResume}
              className="w-full py-3.5 rounded-2xl bg-[#70C922] hover:bg-[#5ea81b] text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-95 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Resume Play</span>
            </button>

            <button
              onClick={() => handleStartGame(selectedSongIndex, difficulty)}
              className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restart Song</span>
            </button>

            <button
              onClick={() => setStatus('menu')}
              className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm transition-colors cursor-pointer"
            >
              Choose Another Song
            </button>

            <button
              onClick={onExit}
              className="w-full py-2 text-xs text-rose-400 hover:text-rose-300 font-semibold cursor-pointer"
            >
              Exit to Arcade
            </button>
          </div>
        </div>
      )}

      {/* 7. FINAL RESULTS / GAME OVER SCREEN */}
      {(status === 'completed' || status === 'game_over') && (
        <div className="absolute inset-0 z-40 bg-gradient-to-b from-[#0B3B70] via-[#05234A] to-[#020d1c] flex flex-col items-center justify-center p-6 text-center animate-in zoom-in-95">
          
          {/* Header Badge */}
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2 border ${
            status === 'completed'
              ? 'bg-[#70C922]/20 border-[#70C922]/50 text-[#70C922]'
              : 'bg-rose-500/20 border-rose-500/50 text-rose-400'
          }`}>
            {status === 'completed' ? <Award className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            <span>{status === 'completed' ? 'Song Completed!' : 'Out of Lives!'}</span>
          </div>

          {score >= currentBestScore && score > 0 && (
            <div className="mb-2 px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300 font-black text-xs flex items-center gap-1.5 animate-pulse">
              <Sparkles className="w-3.5 h-3.5" />
              <span>NEW PERSONAL HIGH SCORE!</span>
            </div>
          )}

          {/* Final Score */}
          <div className="text-4xl sm:text-5xl font-black text-white font-mono tracking-tight mb-1">
            {score.toLocaleString()}
          </div>
          <div className="text-xs text-slate-300 uppercase tracking-widest font-semibold mb-4">
            {activeSong.title} ({difficulty})
          </div>

          {/* Judgement Breakdown & Analytics Matrix */}
          <div className="w-full max-w-xs grid grid-cols-3 gap-2 mb-3 text-center">
            {/* Perfect */}
            <div className="bg-slate-900/80 rounded-2xl p-2 border border-[#70C922]/40">
              <div className="text-[9px] text-[#70C922] uppercase font-bold">Perfect</div>
              <div className="text-white font-black font-mono text-sm">{perfectCount}</div>
            </div>

            {/* Good */}
            <div className="bg-slate-900/80 rounded-2xl p-2 border border-amber-400/40">
              <div className="text-[9px] text-amber-400 uppercase font-bold">Good</div>
              <div className="text-white font-black font-mono text-sm">{goodCount}</div>
            </div>

            {/* Miss */}
            <div className="bg-slate-900/80 rounded-2xl p-2 border border-rose-500/40">
              <div className="text-[9px] text-rose-400 uppercase font-bold">Miss</div>
              <div className="text-white font-black font-mono text-sm">{missCount}</div>
            </div>
          </div>

          <div className="w-full max-w-xs grid grid-cols-2 gap-2 mb-5 text-left">
            <div className="bg-slate-900/80 rounded-2xl p-2.5 border border-slate-800">
              <div className="text-[9px] text-cyan-400 uppercase font-bold">Accuracy</div>
              <div className="text-cyan-300 font-black font-mono text-base">{accuracy}%</div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-2.5 border border-slate-800">
              <div className="text-[9px] text-amber-400 uppercase font-bold">Max Combo</div>
              <div className="text-amber-300 font-black font-mono text-base">{maxCombo}x</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full max-w-xs space-y-2">
            <button
              onClick={() => handleStartGame(selectedSongIndex, difficulty)}
              className="w-full py-3.5 rounded-2xl bg-[#70C922] hover:bg-[#5ea81b] text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl transition-transform active:scale-95 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Play Again</span>
            </button>

            <button
              onClick={() => setStatus('menu')}
              className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors cursor-pointer"
            >
              Song & Difficulty Menu
            </button>

            <button
              onClick={onExit}
              className="w-full py-1.5 text-xs text-slate-400 hover:text-white font-semibold cursor-pointer"
            >
              Back to Games Portal
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
