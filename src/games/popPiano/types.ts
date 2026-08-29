/**
 * Pop Piano - Types & Interfaces
 */

export type PianoDifficulty = 'EASY' | 'NORMAL' | 'HARD';
export type JudgementType = 'PERFECT' | 'GOOD' | 'MISS';

export interface PianoNote {
  id: string;
  lane: 0 | 1 | 2 | 3; // 4 vertical lanes (0=Leftmost, 3=Rightmost)
  targetTimeMs: number; // Scheduled timestamp (ms) to reach the hit baseline
  pitch: string; // e.g. 'C4', 'E4', 'G4', 'C5'
  frequency: number; // in Hertz
  durationMs?: number; // for sustained notes (optional)
  isHit: boolean;
  judgement?: JudgementType;
  hitTimeOffsetMs?: number;
}

export interface HitEffect {
  id: string;
  lane: 0 | 1 | 2 | 3;
  type: JudgementType;
  points: number;
  text: string;
  x: number; // percentage across screen (12.5, 37.5, 62.5, 87.5)
  y: number; // percentage down screen (near hit baseline ~85%)
  createdAt: number;
}

export interface BurstParticle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
}

export interface SongDefinition {
  id: string;
  title: string;
  titleAmharic: string;
  subtitle: string;
  genre: string;
  bpm: number;
  durationMs: number;
  themeColor: string;
  accentColor: string;
  notes: Record<PianoDifficulty, PianoNote[]>;
}

export interface PopPianoState {
  status: 'menu' | 'playing' | 'paused' | 'game_over' | 'completed';
  difficulty: PianoDifficulty;
  selectedSongId: string;
  score: number;
  combo: number;
  maxCombo: number;
  perfectCount: number;
  goodCount: number;
  missCount: number;
  accuracy: number;
  progress: number; // 0.0 to 1.0
  elapsedMs: number;
  lives: number;
  maxLives: number;
  bestScores: Record<string, Record<PianoDifficulty, number>>;
}
