/**
 * Color Rush - Types & Interfaces
 */

export type GameDifficulty = 'EASY' | 'NORMAL' | 'HARD';

export interface ColorItem {
  id: string;
  hex: string;
  name?: string;
  hsl: [number, number, number]; // [hue 0-360, sat 0-100, light 0-100]
  isCorrect: boolean;
}

export interface ColorRushState {
  difficulty: GameDifficulty;
  status: 'menu' | 'playing' | 'paused' | 'game_over';
  score: number;
  combo: number;
  maxCombo: number;
  lives: number;
  maxLives: number;
  round: number;
  totalTaps: number;
  correctTaps: number;
  targetColor: ColorItem | null;
  options: ColorItem[];
  roundTimeLimitMs: number;
  timeRemainingMs: number;
  bestScores: Record<GameDifficulty, number>;
}

export interface FloatingPoint {
  id: string;
  points: number;
  comboText?: string;
  x: number;
  y: number;
}
