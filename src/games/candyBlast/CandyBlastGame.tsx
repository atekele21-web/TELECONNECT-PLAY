/**
 * Candy Blast - Commercial Mobile-Game Quality Match-3 Game
 * 
 * Features:
 * - 8x8 Grid with 6 Original pieces: Red Jelly, Blue Gem, Yellow Hexagon,
 *   Orange Sphere, Purple Candy, Green Crystal
 * - Tactile Touch & Gesture Swapping with Invalid Swap Spring-Back
 * - 4-Match Line Clears (Horizontal/Vertical), 5-Match Color Bombs, L/T 3x3 Area Bombs
 * - Smooth Multi-Stage Cascading Pipeline (Anticipation -> Match Burst -> Gravity Glide -> Refill -> Re-check)
 * - 60fps Physics-Inspired Drop Animations with Staggered Easing
 * - Top Game HUD: Level, Moves, Score, Pause, Sound (Clean, No VIP clutter)
 * - Game Result Modal: Final Score, Best Score, Tournament Rank, Play Again, Exit
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CandyPiece, Position, SpecialType, CandyType, FloatingScore, BlastEffect } from './types';
import { 
  BOARD_ROWS, 
  BOARD_COLS, 
  createInitialBoard, 
  createCandyPiece,
  isAdjacent, 
  findMatches, 
  expandSpecialTriggers, 
  executeColorBombClear,
  applyGravity, 
  refillBoard, 
  hasPossibleMoves 
} from './matchLogic';
import { CandyGraphic } from './candyArt';
import { SoundFX } from '../../engine/soundEffects';
import { GameDefinition } from '../../types';
import { 
  Pause, 
  Play, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Trophy, 
  Sparkles, 
  Award, 
  Flame, 
  Zap, 
  ArrowLeft,
  X
} from 'lucide-react';

interface CandyBlastGameProps {
  game: GameDefinition;
  onGameOver: (score: number, durationSeconds: number) => void;
  onExit: () => void;
  isAudioEnabled?: boolean;
}

export const CandyBlastGame: React.FC<CandyBlastGameProps> = ({
  game,
  onGameOver,
  onExit,
  isAudioEnabled = true,
}) => {
  // Game State
  const [board, setBoard] = useState<(CandyPiece | null)[][]>(() => createInitialBoard());
  const [selectedPos, setSelectedPos] = useState<Position | null>(null);
  const [swappingPositions, setSwappingPositions] = useState<{ from: Position; to: Position } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isReshuffling, setIsReshuffling] = useState(false);
  
  // Game Metrics & HUD
  const [score, setScore] = useState(0);
  const [level, setLevel] = useState(1);
  const [movesRemaining, setMovesRemaining] = useState(25);
  const [comboMultiplier, setComboMultiplier] = useState(1);
  const [maxCombo, setMaxCombo] = useState(1);
  const [status, setStatus] = useState<'playing' | 'paused' | 'game_over'>('playing');
  const [muted, setMuted] = useState(!isAudioEnabled);
  
  // FX Overlays
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [blastEffects, setBlastEffects] = useState<BlastEffect[]>([]);
  const [comboMessage, setComboMessage] = useState<{ text: string; multiplier: number } | null>(null);

  // Best Score Local Storage
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('teleplay_candy_blast_best');
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  const sessionStartTimeRef = useRef<number>(Date.now());
  const boardRef = useRef(board);
  boardRef.current = board;
  const isProcessingRef = useRef(isProcessing);
  isProcessingRef.current = isProcessing;

  // Sound sync
  useEffect(() => {
    SoundFX.setMuted(muted);
  }, [muted]);

  /**
   * Spawns a floating score popup over cleared tiles
   */
  const spawnFloatingScore = (points: number, row: number, col: number, label?: string, isCombo = false) => {
    const id = `score_${Date.now()}_${Math.random()}`;
    setFloatingScores((prev) => [...prev, { id, points, x: col, y: row, label, isCombo }]);
    setTimeout(() => {
      setFloatingScores((prev) => prev.filter((s) => s.id !== id));
    }, 950);
  };

  /**
   * Spawns special blast visual effects
   */
  const triggerBlastFX = (type: BlastEffect['type'], row?: number, col?: number) => {
    const id = `blast_${Date.now()}_${Math.random()}`;
    setBlastEffects((prev) => [...prev, { id, type, row, col }]);
    setTimeout(() => {
      setBlastEffects((prev) => prev.filter((b) => b.id !== id));
    }, 600);
  };

  /**
   * Triggers a combo message banner
   */
  const showComboBanner = (mult: number) => {
    const phrases = ['Sweet!', 'Delicious!', 'Super Cascade!', 'Sugar Rush!', 'Legendary!'];
    const text = phrases[Math.min(mult - 2, phrases.length - 1)] || 'Awesome!';
    setComboMessage({ text, multiplier: mult });
    setTimeout(() => {
      setComboMessage(null);
    }, 1200);
  };

  /**
   * Concludes the match and submits final scores
   */
  const handleEndGame = useCallback((finalScore: number) => {
    setStatus('game_over');
    SoundFX.playGameOver();

    // Update best score
    setBestScore((prev) => {
      if (finalScore > prev) {
        try {
          localStorage.setItem('teleplay_candy_blast_best', finalScore.toString());
        } catch {}
        return finalScore;
      }
      return prev;
    });

    const elapsedSeconds = Math.max(1, Math.round((Date.now() - sessionStartTimeRef.current) / 1000));
    onGameOver(finalScore, elapsedSeconds);
  }, [onGameOver]);

  /**
   * Smooth Multi-Stage Cascading Processor Pipeline
   */
  const processCascades = useCallback(
    async (
      currentBoard: (CandyPiece | null)[][],
      comboCount = 1,
      swappedPos?: Position
    ): Promise<(CandyPiece | null)[][]> => {
      // 1. Scan for matches
      const { matchedPositions, specialPiecesToCreate } = findMatches(currentBoard, swappedPos);

      if (matchedPositions.length === 0) {
        // Cascade finished. Check for level up or deadlocks
        if (!hasPossibleMoves(currentBoard as CandyPiece[][])) {
          setIsReshuffling(true);
          SoundFX.playSwap();
          await new Promise((r) => setTimeout(r, 700));
          const reshuffled = createInitialBoard();
          setBoard(reshuffled);
          setIsReshuffling(false);
          return reshuffled;
        }
        return currentBoard;
      }

      // 2. Expand special piece triggers
      const { allClearedPositions, triggeredEffects } = expandSpecialTriggers(currentBoard, matchedPositions);

      // Trigger FX & Audio
      triggeredEffects.forEach((fx) => {
        triggerBlastFX(fx.type, fx.row, fx.col);
        if (fx.type === 'line-h' || fx.type === 'line-v') SoundFX.playLineClear();
        else if (fx.type === 'bomb-3x3') SoundFX.playBombExplosion();
      });

      SoundFX.playMatch(comboCount);

      if (comboCount >= 2) {
        showComboBanner(comboCount);
      }

      // STAGE A: BRIEF ANTICIPATION HIGHLIGHT (120ms)
      const anticipationBoard = currentBoard.map((row) =>
        row.map((piece) => {
          if (!piece) return null;
          const isMatched = allClearedPositions.some((p) => p.row === piece.row && p.col === piece.col);
          return isMatched ? { ...piece, isMatched: true } : piece;
        })
      );
      setBoard(anticipationBoard);
      await new Promise((r) => setTimeout(r, 120));

      // STAGE B: PIECES DISAPPEAR / CLEAR (200ms scale down + glow burst)
      const clearingBoard = currentBoard.map((row) =>
        row.map((piece) => {
          if (!piece) return null;
          const isCleared = allClearedPositions.some((p) => p.row === piece.row && p.col === piece.col);
          return isCleared ? { ...piece, isClearing: true, isMatched: false } : piece;
        })
      );
      setBoard(clearingBoard);

      // Calculate score
      const basePoints = allClearedPositions.length * 60;
      const specialBonus = specialPiecesToCreate.length * 200 + triggeredEffects.length * 300;
      const totalPoints = (basePoints + specialBonus) * comboCount;

      setScore((s) => s + totalPoints);
      setComboMultiplier(comboCount);
      setMaxCombo((m) => Math.max(m, comboCount));

      // Spawn floating score over the center of match
      const centerTile = allClearedPositions[Math.floor(allClearedPositions.length / 2)] || { row: 3, col: 3 };
      spawnFloatingScore(
        totalPoints, 
        centerTile.row, 
        centerTile.col, 
        comboCount > 1 ? `x${comboCount} Combo!` : undefined, 
        comboCount > 1
      );

      await new Promise((r) => setTimeout(r, 200));

      // STAGE C: REMOVE MATCHED PIECES AND PLACE NEW SPECIALS
      const postClearBoard: (CandyPiece | null)[][] = currentBoard.map((row) =>
        row.map((piece) => {
          if (!piece) return null;
          const isCleared = allClearedPositions.some((p) => p.row === piece.row && p.col === piece.col);
          return isCleared ? null : piece;
        })
      );

      // Place newly created specials
      specialPiecesToCreate.forEach(({ type: sType, candyType, pos }) => {
        postClearBoard[pos.row][pos.col] = createCandyPiece(pos.row, pos.col, candyType, sType);
      });

      // STAGE D: GRAVITY PHYSICS (Smooth falling glide, 240ms)
      const { newBoard: gravityBoard } = applyGravity(postClearBoard);
      setBoard(gravityBoard);
      await new Promise((r) => setTimeout(r, 220));

      // STAGE E: TOP REFILL (Smooth slide-in, 200ms)
      const { newBoard: refilledBoard } = refillBoard(gravityBoard);
      setBoard(refilledBoard);
      await new Promise((r) => setTimeout(r, 200));

      // Check for progressive level progression
      setLevel((lvl) => {
        const targetForNext = lvl * 3000;
        if (score + totalPoints >= targetForNext) {
          SoundFX.playLevelComplete();
          return lvl + 1;
        }
        return lvl;
      });

      // STAGE F: RECURSIVE CASCADE CHECK
      return processCascades(refilledBoard, comboCount + 1);
    },
    [score]
  );

  /**
   * Handles user tapping on a piece to select or swap
   */
  const handlePieceClick = async (row: number, col: number) => {
    if (isProcessing || status !== 'playing') return;

    const clickedPiece = board[row][col];
    if (!clickedPiece) return;

    // 1. If no piece is currently selected: select this one
    if (!selectedPos) {
      setSelectedPos({ row, col });
      SoundFX.playTap();
      return;
    }

    // 2. If same piece is clicked again: deselect
    if (selectedPos.row === row && selectedPos.col === col) {
      setSelectedPos(null);
      return;
    }

    // 3. If clicked non-adjacent piece: switch selection
    if (!isAdjacent(selectedPos, { row, col })) {
      setSelectedPos({ row, col });
      SoundFX.playTap();
      return;
    }

    // 4. ADJACENT PIECE CLICKED -> PERFORM SWAP
    const pos1 = selectedPos;
    const pos2 = { row, col };
    setSelectedPos(null);
    setIsProcessing(true);

    const piece1 = board[pos1.row][pos1.col];
    const piece2 = board[pos2.row][pos2.col];
    if (!piece1 || !piece2) {
      setIsProcessing(false);
      return;
    }

    // Check for COLOR BOMB Swap Combo
    const isColorBomb1 = piece1.special === 'color-bomb';
    const isColorBomb2 = piece2.special === 'color-bomb';

    if (isColorBomb1 || isColorBomb2) {
      SoundFX.playSwap();
      setSwappingPositions({ from: pos1, to: pos2 });
      await new Promise((r) => setTimeout(r, 180));
      setSwappingPositions(null);

      // Decrement move
      const nextMoves = movesRemaining - 1;
      setMovesRemaining(nextMoves);

      // Activate color bomb!
      const bombPos = isColorBomb1 ? pos1 : pos2;
      const targetColor = isColorBomb1 ? piece2.type : piece1.type;
      
      SoundFX.playBombExplosion();
      triggerBlastFX('color-rainbow', bombPos.row, bombPos.col);

      const { clearedPositions } = executeColorBombClear(board, bombPos, targetColor);

      // Clear matched board
      const clearedBoard = board.map((rArr) =>
        rArr.map((p) => {
          if (!p) return null;
          return clearedPositions.some((cp) => cp.row === p.row && cp.col === p.col)
            ? { ...p, isClearing: true }
            : p;
        })
      );
      setBoard(clearedBoard);

      const pts = clearedPositions.length * 120;
      setScore((s) => s + pts);
      spawnFloatingScore(pts, bombPos.row, bombPos.col, 'RAINBOW BLAST!', true);

      await new Promise((r) => setTimeout(r, 260));

      const emptiedBoard = board.map((rArr) =>
        rArr.map((p) => {
          if (!p) return null;
          return clearedPositions.some((cp) => cp.row === p.row && cp.col === p.col) ? null : p;
        })
      );

      const { newBoard: gravityB } = applyGravity(emptiedBoard);
      setBoard(gravityB);
      await new Promise((r) => setTimeout(r, 220));

      const { newBoard: refilledB } = refillBoard(gravityB);
      setBoard(refilledB);
      await new Promise((r) => setTimeout(r, 200));

      await processCascades(refilledB, 2);

      setIsProcessing(false);

      if (nextMoves <= 0) {
        setTimeout(() => handleEndGame(score + pts), 400);
      }
      return;
    }

    // Standard Swap Simulation
    setSwappingPositions({ from: pos1, to: pos2 });
    SoundFX.playSwap();

    const swappedBoard = board.map((rArr) => [...rArr]);
    swappedBoard[pos1.row][pos1.col] = { ...piece2, row: pos1.row, col: pos1.col };
    swappedBoard[pos2.row][pos2.col] = { ...piece1, row: pos2.row, col: pos2.col };

    setBoard(swappedBoard);
    await new Promise((r) => setTimeout(r, 200));
    setSwappingPositions(null);

    // Verify if swap produced any 3+ matches
    const { matchedPositions } = findMatches(swappedBoard, pos2);

    if (matchedPositions.length === 0) {
      // INVALID SWAP: Spring back to original positions
      SoundFX.playLifeLost();
      const revertedBoard = board.map((rArr) => [...rArr]);
      setBoard(revertedBoard);
      await new Promise((r) => setTimeout(r, 200));
      setIsProcessing(false);
      return;
    }

    // VALID SWAP: Deduct 1 move and run cascade pipeline
    const nextMoves = movesRemaining - 1;
    setMovesRemaining(nextMoves);

    await processCascades(swappedBoard, 1, pos2);
    setIsProcessing(false);

    if (nextMoves <= 0) {
      setTimeout(() => handleEndGame(score), 400);
    }
  };

  /**
   * Restart the match
   */
  const handleRestart = () => {
    const freshBoard = createInitialBoard();
    setBoard(freshBoard);
    setScore(0);
    setLevel(1);
    setMovesRemaining(25);
    setComboMultiplier(1);
    setMaxCombo(1);
    setSelectedPos(null);
    setIsProcessing(false);
    setStatus('playing');
    sessionStartTimeRef.current = Date.now();
    SoundFX.playTap();
  };

  return (
    <div className="relative w-full max-w-lg mx-auto flex flex-col items-center select-none bg-[#02142B] rounded-3xl overflow-hidden border-2 border-[#0B3B70] shadow-2xl min-h-[590px]">
      
      {/* 1. TOP GAME HUD (Level, Moves, Score, Pause, Sound) - Clean & Focused */}
      <div className="w-full bg-gradient-to-r from-[#0B3B70] via-[#05234A] to-[#0B3B70] px-4 py-3 border-b border-[#0B3B70] flex items-center justify-between z-20">
        
        {/* Left: Level Pill */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1 rounded-xl bg-[#0B3B70] border border-[#70C922]/50 text-[#70C922] text-xs font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
            <Award className="w-4 h-4" />
            <span>LVL {level}</span>
          </div>

          <div className="flex flex-col">
            <span className="text-white font-extrabold text-xs tracking-wide">Candy Blast</span>
            <span className="text-[10px] text-slate-300 font-semibold">ኬንዲ ብላስት</span>
          </div>
        </div>

        {/* Center: Moves Counter & Combo */}
        <div className="flex items-center gap-2">
          <div className="px-3 py-1 bg-slate-900/90 rounded-xl border border-[#70C922]/30 text-center min-w-[70px] shadow-inner">
            <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Moves</div>
            <div className={`text-base font-black font-mono leading-none ${
              movesRemaining <= 5 ? 'text-rose-400 animate-pulse' : 'text-[#70C922]'
            }`}>
              {movesRemaining}
            </div>
          </div>

          {comboMultiplier > 1 && (
            <div className="px-2 py-1 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center gap-1 shadow-md animate-bounce">
              <Flame className="w-3.5 h-3.5 fill-current" />
              <span>x{comboMultiplier}</span>
            </div>
          )}
        </div>

        {/* Right: Sound & Pause Controls */}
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

      {/* 2. SCORE BAR */}
      <div className="w-full bg-[#05234A]/90 border-b border-[#0B3B70] px-4 py-2 flex items-center justify-between text-xs z-10">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Score:</span>
          <span className="text-white font-black font-mono text-base tracking-wide">{score.toLocaleString()}</span>
        </div>

        <div className="flex items-center gap-2 font-mono text-slate-300 text-xs">
          <span>Best:</span>
          <span className="text-amber-400 font-bold">{bestScore.toLocaleString()}</span>
        </div>
      </div>

      {/* 3. MAIN 8x8 MATCH-3 BOARD STAGE */}
      <div className="relative w-full flex-1 flex flex-col items-center justify-center p-3 sm:p-4 overflow-hidden">
        
        {/* Floating Score Indicators */}
        {floatingScores.map((fs) => (
          <div
            key={fs.id}
            className={`absolute z-30 pointer-events-none font-mono font-black animate-bounce text-center drop-shadow-[0_0_10px_rgba(0,0,0,0.8)] ${
              fs.isCombo ? 'text-amber-300 text-lg sm:text-xl' : 'text-white text-base sm:text-lg'
            }`}
            style={{
              left: `${(fs.x / BOARD_COLS) * 100 + 6}%`,
              top: `${(fs.y / BOARD_ROWS) * 100 + 4}%`,
            }}
          >
            +{fs.points.toLocaleString()}
            {fs.label && <div className="text-[10px] font-sans font-black text-[#70C922] uppercase tracking-wider">{fs.label}</div>}
          </div>
        ))}

        {/* Dynamic Combo Shoutout Banner */}
        {comboMessage && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 pointer-events-none animate-in zoom-in-75 fade-in duration-150">
            <div className="px-5 py-1.5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-slate-950 font-black text-sm sm:text-base tracking-wider uppercase shadow-2xl border-2 border-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-white animate-spin" />
              <span>{comboMessage.text}</span>
              <span className="text-xs bg-slate-950 text-amber-300 px-2 py-0.5 rounded-lg font-mono">
                {comboMessage.multiplier}x
              </span>
            </div>
          </div>
        )}

        {/* Laser Beam & Area Blast Effects */}
        {blastEffects.map((fx) => (
          <div key={fx.id} className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
            {fx.type === 'line-h' && fx.row !== undefined && (
              <div
                className="absolute inset-x-0 h-8 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse shadow-[0_0_20px_#38bdf8]"
                style={{ top: `${(fx.row / BOARD_ROWS) * 100 + 2}%` }}
              />
            )}
            {fx.type === 'line-v' && fx.col !== undefined && (
              <div
                className="absolute inset-y-0 w-8 bg-gradient-to-b from-transparent via-cyan-400 to-transparent animate-pulse shadow-[0_0_20px_#38bdf8]"
                style={{ left: `${(fx.col / BOARD_COLS) * 100 + 2}%` }}
              />
            )}
            {fx.type === 'bomb-3x3' && fx.row !== undefined && fx.col !== undefined && (
              <div
                className="absolute w-32 h-32 -translate-x-1/2 -translate-y-1/2 rounded-full bg-radial from-amber-300 via-orange-500 to-transparent animate-ping"
                style={{
                  left: `${(fx.col / BOARD_COLS) * 100 + 6}%`,
                  top: `${(fx.row / BOARD_ROWS) * 100 + 6}%`,
                }}
              />
            )}
            {fx.type === 'color-rainbow' && (
              <div className="absolute inset-0 bg-white/30 backdrop-blur-xs animate-in zoom-in-50 fade-out duration-500" />
            )}
          </div>
        ))}

        {/* 8x8 Grid Container */}
        <div className="relative bg-[#05234A]/80 p-2 sm:p-2.5 rounded-3xl border-2 border-[#0B3B70] shadow-inner max-w-sm sm:max-w-md w-full aspect-square flex flex-col justify-between">
          
          {/* Reshuffle Overlay */}
          {isReshuffling && (
            <div className="absolute inset-0 z-30 bg-slate-950/80 backdrop-blur-xs rounded-3xl flex flex-col items-center justify-center text-white animate-in fade-in">
              <Sparkles className="w-8 h-8 text-[#70C922] animate-spin mb-2" />
              <div className="font-black text-base tracking-wider uppercase">No Moves Left!</div>
              <div className="text-xs text-slate-300">Reshuffling candies...</div>
            </div>
          )}

          {/* Grid Rows */}
          {board.map((rowArr, r) => (
            <div key={`row_${r}`} className="flex-1 flex items-center justify-between gap-1">
              {rowArr.map((piece, c) => {
                const isSelected = selectedPos?.row === r && selectedPos?.col === c;
                const isSwapping = swappingPositions && (
                  (swappingPositions.from.row === r && swappingPositions.from.col === c) ||
                  (swappingPositions.to.row === r && swappingPositions.to.col === c)
                );

                return (
                  <div
                    key={piece ? piece.id : `empty_${r}_${c}`}
                    onClick={() => handlePieceClick(r, c)}
                    className={`flex-1 aspect-square rounded-2xl flex items-center justify-center transition-all duration-150 relative cursor-pointer ${
                      isSelected
                        ? 'bg-white/20 ring-2 ring-white shadow-[0_0_12px_rgba(255,255,255,0.8)] scale-105 z-10'
                        : 'hover:bg-white/5 active:scale-95'
                    }`}
                  >
                    {piece && (
                      <CandyGraphic
                        type={piece.type}
                        special={piece.special}
                        isSelected={isSelected}
                        isMatched={piece.isMatched}
                        isClearing={piece.isClearing}
                        size={42}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        {/* Bottom Hint */}
        <div className="mt-3 text-center text-xs text-slate-400 font-medium">
          Swap adjacent pieces to match 3 or more sweet candies!
        </div>
      </div>

      {/* 4. PAUSE OVERLAY MODAL */}
      {status === 'paused' && (
        <div className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-in fade-in">
          <div className="w-16 h-16 rounded-3xl bg-[#0B3B70] border-2 border-[#70C922] flex items-center justify-center text-[#70C922] mb-4 shadow-xl">
            <Pause className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-black text-white mb-2">Game Paused</h3>
          <p className="text-xs text-slate-300 mb-6">Score: {score.toLocaleString()} • Moves: {movesRemaining}</p>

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

      {/* 5. GAME OVER / RESULT SCREEN (Final Score, Best Score, Tournament Rank, Play Again, Exit) */}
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
            Final Candy Blast Score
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
                {score > 8000 ? 'Top 10 Tier' : score > 3000 ? 'Silver Tier' : 'Bronze Tier'}
              </div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Max Cascade</div>
              <div className="text-cyan-400 font-black font-mono text-base">{maxCombo}x Multiplier</div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Level Reached</div>
              <div className="text-white font-black font-mono text-base">Level {level}</div>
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
