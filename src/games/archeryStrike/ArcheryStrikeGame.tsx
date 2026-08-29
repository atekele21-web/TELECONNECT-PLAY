/**
 * ARCHERY STRIKE - Original Ballistic Precision Archery Game
 * 
 * Features:
 * - 10 Arrows per session across escalating distances (20m to 75m)
 * - Dynamic aerodynamic wind system with real-time compass direction & m/s velocity
 * - Touch & Mouse drag pullback bow mechanics with dynamic power & angle sights
 * - Realistic ballistic physics (gravity drop, launch velocity, wind drift)
 * - Visual 3D perspective arrow flight animation with speed trails & impact wobble
 * - 10-Ring scoring system (Bullseye 100, Gold 90, Red 70-80, Blue 50-60, Black 30-40, White 10-20, Miss 0)
 * - Detailed score card, accuracy percentage, bullseye count, and local high score persistence
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameDefinition } from '../../types';
import { RingType, ShotResult, ArrowFlight, WindCondition } from './types';
import { ArcheryAudio } from './audio';
import {
  Target,
  Wind,
  Compass,
  Award,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Sparkles,
  ChevronRight,
  Flame,
  CheckCircle2,
  AlertTriangle,
  Eye,
  Crosshair
} from 'lucide-react';

interface ArcheryStrikeGameProps {
  game: GameDefinition;
  onGameOver: (score: number, durationSeconds: number) => void;
  onExit: () => void;
  isAudioEnabled?: boolean;
}

const STORAGE_KEY = 'teleplay_archery_strike_best';

export const ArcheryStrikeGame: React.FC<ArcheryStrikeGameProps> = ({
  game,
  onGameOver,
  onExit,
  isAudioEnabled = true,
}) => {
  // Game Status
  const [status, setStatus] = useState<'menu' | 'aiming' | 'flying' | 'impact' | 'completed'>('menu');
  const [muted, setMuted] = useState(!isAudioEnabled);
  const [currentArrow, setCurrentArrow] = useState(1); // 1 to 10
  const [totalScore, setTotalScore] = useState(0);
  const [bullseyeCount, setBullseyeCount] = useState(0);
  const [shotHistory, setShotHistory] = useState<ShotResult[]>([]);
  const [lastPopup, setLastPopup] = useState<{ text: string; score: number; type: RingType } | null>(null);

  // Persistent High Score
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? parseInt(saved, 10) : 0;
    } catch {
      return 0;
    }
  });

  // Pullback & Aim State
  const [isPulling, setIsPulling] = useState(false);
  const [pullPower, setPullPower] = useState(0); // 0.0 to 1.0
  const [aimAngle, setAimAngle] = useState(0); // radians (-0.4 to 0.4)
  const [elevation, setElevation] = useState(0); // vertical aim adjustment (-0.3 to 0.3)
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  // Target & Wind Configuration for Current Arrow
  const [wind, setWind] = useState<WindCondition>({ speed: 1.2, directionDegrees: 45, label: 'Gentle Breeze' });
  const [targetDistance, setTargetDistance] = useState(20); // meters
  const [targetMotionPhase, setTargetMotionPhase] = useState(0);

  // Canvas & Flight Loop Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flightRafRef = useRef<number | null>(null);
  const flightStateRef = useRef<ArrowFlight>({
    active: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    currentZ: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    angle: 0,
    progress: 0,
    trail: [],
  });

  const sessionStartTimeRef = useRef<number>(0);
  const targetWobbleRef = useRef<number>(0);
  const embeddedArrowsRef = useRef<{ x: number; y: number; angle: number }[]>([]);

  // Synchronize audio mute
  useEffect(() => {
    ArcheryAudio.setMuted(muted);
  }, [muted]);

  /**
   * Compute Distance & Wind for a given arrow number (1 to 10)
   */
  const getRoundConditions = (arrowNum: number): { distance: number; wind: WindCondition } => {
    // Distance progression (20m -> 30m -> 45m -> 60m -> 75m)
    let dist = 20;
    if (arrowNum <= 2) dist = 20;
    else if (arrowNum <= 4) dist = 30;
    else if (arrowNum <= 6) dist = 45;
    else if (arrowNum <= 8) dist = 60;
    else dist = 75;

    // Wind generation
    const windSpeed = parseFloat((0.8 + (arrowNum / 10) * 5.2 + (Math.random() * 1.5 - 0.75)).toFixed(1));
    const windDeg = Math.round(Math.random() * 360);
    const label =
      windSpeed < 2.0
        ? 'Light Air'
        : windSpeed < 4.0
        ? 'Gentle Breeze'
        : windSpeed < 6.0
        ? 'Fresh Wind'
        : 'Championship Gusts';

    return {
      distance: dist,
      wind: { speed: windSpeed, directionDegrees: windDeg, label },
    };
  };

  /**
   * Initialize a new 10-arrow session
   */
  const handleStartGame = () => {
    setCurrentArrow(1);
    setTotalScore(0);
    setBullseyeCount(0);
    setShotHistory([]);
    setLastPopup(null);
    embeddedArrowsRef.current = [];

    const firstRound = getRoundConditions(1);
    setTargetDistance(firstRound.distance);
    setWind(firstRound.wind);

    sessionStartTimeRef.current = performance.now();
    setStatus('aiming');
    ArcheryAudio.init();
  };

  /**
   * Conclude Match & Save Record
   */
  const finishGame = useCallback((finalScore: number, bullseyes: number) => {
    setStatus('completed');

    if (finalScore > bestScore) {
      setBestScore(finalScore);
      try {
        localStorage.setItem(STORAGE_KEY, finalScore.toString());
      } catch {}
    }

    const durationSeconds = Math.max(1, Math.round((performance.now() - sessionStartTimeRef.current) / 1000));
    onGameOver(finalScore, durationSeconds);
  }, [bestScore, onGameOver]);

  /**
   * Pointer Down (Start Bow Draw)
   */
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (status !== 'aiming') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    dragStartRef.current = { x, y };
    setIsPulling(true);
    ArcheryAudio.playBowPull(0.3);
  };

  /**
   * Pointer Move (Aim & Pull Distance)
   */
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPulling || !dragStartRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const currentX = e.clientX - rect.left;
    const currentY = e.clientY - rect.top;

    const dx = dragStartRef.current.x - currentX;
    const dy = currentY - dragStartRef.current.y; // pulling down increases power

    const pullDist = Math.sqrt(dx * dx + dy * dy);
    const maxPull = 120;
    const power = Math.min(1.0, Math.max(0.1, pullDist / maxPull));
    setPullPower(power);

    // Aim angles
    const rawAngle = Math.atan2(-dx, dy); // left/right yaw
    setAimAngle(Math.max(-0.45, Math.min(0.45, rawAngle)));

    const rawElevation = (dy / maxPull) * 0.35;
    setElevation(Math.max(-0.25, Math.min(0.35, rawElevation)));
  };

  /**
   * Pointer Up / Release Bow -> Loose Arrow!
   */
  const handlePointerUp = () => {
    if (!isPulling || status !== 'aiming') return;
    setIsPulling(false);
    dragStartRef.current = null;

    if (pullPower < 0.25) {
      // Pull was too weak / cancelled
      setPullPower(0);
      return;
    }

    // Launch the arrow!
    setStatus('flying');
    ArcheryAudio.playBowRelease();

    // Wind Vector calculation (convert polar wind to Cartesian drift)
    const windRad = (wind.directionDegrees * Math.PI) / 180;
    const windForceX = Math.cos(windRad) * wind.speed;
    const windForceY = Math.sin(windRad) * wind.speed;

    // Flight configuration
    const flightDurationMs = 700 + targetDistance * 10;
    const flightStartTime = performance.now();

    // Target moving oscillation for later rounds
    const targetMovement = currentArrow >= 7 ? Math.sin(targetMotionPhase) * 25 : 0;

    flightStateRef.current = {
      active: true,
      startX: 220,
      startY: 420,
      currentX: 220,
      currentY: 420,
      currentZ: 0,
      vx: aimAngle * 220,
      vy: -elevation * 200,
      vz: 1.0,
      angle: aimAngle,
      progress: 0,
      trail: [],
    };

    let animationId: number;

    const animateFlight = (now: number) => {
      const elapsed = now - flightStartTime;
      const progress = Math.min(1.0, elapsed / flightDurationMs);

      // Parabolic flight trajectory
      const gravityDrop = Math.pow(progress, 2) * (targetDistance * 1.8) * (1.1 - pullPower * 0.4);
      const windDriftX = windForceX * progress * (targetDistance * 0.85);
      const windDriftY = windForceY * progress * (targetDistance * 0.4);

      // Interpolate 3D position
      const curX = 220 + (aimAngle * 300 * progress) + windDriftX;
      const curY = 420 - (progress * 260) + gravityDrop - windDriftY;
      const curZ = progress; // 0 (front) to 1 (at target)

      flightStateRef.current.currentX = curX;
      flightStateRef.current.currentY = curY;
      flightStateRef.current.currentZ = curZ;
      flightStateRef.current.progress = progress;

      // Add to flight trail
      flightStateRef.current.trail.push({ x: curX, y: curY, z: curZ, alpha: 1.0 });

      if (progress < 1.0) {
        animationId = requestAnimationFrame(animateFlight);
      } else {
        // IMPACT!
        handleArrowImpact(curX, curY, targetMovement);
      }
    };

    animationId = requestAnimationFrame(animateFlight);
  };

  /**
   * Handle Arrow Impact with Target
   */
  const handleArrowImpact = (arrowX: number, arrowY: number, targetShiftX: number) => {
    setStatus('impact');

    // Target Center is at (220 + targetShiftX, 160)
    const targetCenterX = 220 + targetShiftX;
    const targetCenterY = 160;

    // Target visual radius scales down with distance (e.g. 65px at 20m, 32px at 75m)
    const targetRadius = Math.max(28, 70 - (targetDistance - 20) * 0.65);

    const deltaX = arrowX - targetCenterX;
    const deltaY = arrowY - targetCenterY;
    const impactDistance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    // Evaluate concentric rings
    const ringFraction = impactDistance / targetRadius;

    let ring: RingType = 'MISS';
    let points = 0;

    if (ringFraction <= 0.12) {
      ring = 'BULLSEYE';
      points = 100;
    } else if (ringFraction <= 0.25) {
      ring = 'GOLD';
      points = 90;
    } else if (ringFraction <= 0.42) {
      ring = 'RED';
      points = 80;
    } else if (ringFraction <= 0.58) {
      ring = 'RED';
      points = 70;
    } else if (ringFraction <= 0.72) {
      ring = 'BLUE';
      points = 60;
    } else if (ringFraction <= 0.85) {
      ring = 'BLACK';
      points = 40;
    } else if (ringFraction <= 1.0) {
      ring = 'WHITE';
      points = 20;
    } else {
      ring = 'MISS';
      points = 0;
    }

    const isBull = ring === 'BULLSEYE';
    ArcheryAudio.playTargetHit(isBull);
    if (ring === 'MISS') {
      ArcheryAudio.playMissThud();
    }

    // Embed arrow on target
    if (ring !== 'MISS') {
      embeddedArrowsRef.current.push({
        x: deltaX,
        y: deltaY,
        angle: aimAngle,
      });
      targetWobbleRef.current = 10;
    }

    const nextScore = totalScore + points;
    const nextBullseyes = bullseyeCount + (isBull ? 1 : 0);
    setTotalScore(nextScore);
    setBullseyeCount(nextBullseyes);

    const shotRecord: ShotResult = {
      arrowNumber: currentArrow,
      distanceMeters: targetDistance,
      windSpeed: wind.speed,
      windAngle: wind.directionDegrees,
      ring,
      score: points,
      hitX: deltaX / targetRadius,
      hitY: deltaY / targetRadius,
      timestamp: Date.now(),
    };

    setShotHistory((prev) => [...prev, shotRecord]);

    setLastPopup({
      text: ring === 'BULLSEYE' ? 'BULLSEYE!' : ring === 'MISS' ? 'MISS' : `${ring} RING`,
      score: points,
      type: ring,
    });

    // Advance to next arrow or complete game after brief pause
    setTimeout(() => {
      if (currentArrow >= 10) {
        finishGame(nextScore, nextBullseyes);
      } else {
        const nextArrowNum = currentArrow + 1;
        setCurrentArrow(nextArrowNum);
        const nextConditions = getRoundConditions(nextArrowNum);
        setTargetDistance(nextConditions.distance);
        setWind(nextConditions.wind);
        setPullPower(0);
        setStatus('aiming');
        setLastPopup(null);
      }
    }, 1500);
  };

  /**
   * Main Visual Canvas Render Loop
   */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isRunning = true;

    const render = () => {
      if (!isRunning) return;

      // Clear Canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Highland Archery Range Background
      const skyGrad = ctx.createLinearGradient(0, 0, 0, 240);
      skyGrad.addColorStop(0, '#05234A');
      skyGrad.addColorStop(0.7, '#0B3B70');
      skyGrad.addColorStop(1, '#70C922');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, canvas.width, 240);

      // Green Grass Range Field
      const fieldGrad = ctx.createLinearGradient(0, 240, 0, canvas.height);
      fieldGrad.addColorStop(0, '#365314');
      fieldGrad.addColorStop(0.3, '#4d7c0f');
      fieldGrad.addColorStop(1, '#15803d');
      ctx.fillStyle = fieldGrad;
      ctx.fillRect(0, 240, canvas.width, canvas.height - 240);

      // 2. Target Stand & Board
      const targetRadius = Math.max(28, 70 - (targetDistance - 20) * 0.65);
      const targetShiftX = currentArrow >= 7 ? Math.sin(targetMotionPhase) * 25 : 0;
      const targetX = 220 + targetShiftX;
      const targetY = 160;

      // Stand Legs
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(targetX - targetRadius * 0.8, targetY + targetRadius * 0.8);
      ctx.lineTo(targetX - targetRadius * 1.2, targetY + targetRadius * 2.2);
      ctx.moveTo(targetX + targetRadius * 0.8, targetY + targetRadius * 0.8);
      ctx.lineTo(targetX + targetRadius * 1.2, targetY + targetRadius * 2.2);
      ctx.moveTo(targetX, targetY);
      ctx.lineTo(targetX, targetY + targetRadius * 2.4);
      ctx.stroke();

      // Target Board Wobble on hit
      ctx.save();
      ctx.translate(targetX, targetY);
      if (targetWobbleRef.current > 0) {
        ctx.rotate(Math.sin(Date.now() * 0.05) * (targetWobbleRef.current * 0.015));
        targetWobbleRef.current = Math.max(0, targetWobbleRef.current - 0.4);
      }

      // Draw Concentric Archery Target Rings
      const rings = [
        { r: 1.0, color: '#ffffff', border: '#cbd5e1' }, // White (1-2)
        { r: 0.85, color: '#0f172a', border: '#334155' }, // Black (3-4)
        { r: 0.68, color: '#0284c7', border: '#0369a1' }, // Blue (5-6)
        { r: 0.45, color: '#dc2626', border: '#b91c1c' }, // Red (7-8)
        { r: 0.22, color: '#fbbf24', border: '#d97706' }, // Gold (9-10)
        { r: 0.1, color: '#f59e0b', border: '#b45309' }, // X-Bullseye
      ];

      rings.forEach((ring) => {
        ctx.fillStyle = ring.color;
        ctx.beginPath();
        ctx.arc(0, 0, targetRadius * ring.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ring.border;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // Target Center Crosshair
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(4, 0);
      ctx.moveTo(0, -4);
      ctx.lineTo(0, 4);
      ctx.stroke();

      // Embedded Arrows from previous hits
      embeddedArrowsRef.current.forEach((arrow) => {
        ctx.save();
        ctx.translate(arrow.x, arrow.y);
        ctx.rotate(arrow.angle);

        // Arrow Nock & Feathers sticking out
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-2, -2, 4, 16);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(-4, 14);
        ctx.lineTo(0, 8);
        ctx.lineTo(4, 14);
        ctx.fill();

        ctx.restore();
      });

      ctx.restore(); // restore target transform

      // 3. Trajectory Preview Arc (During aiming pull)
      if (isPulling && pullPower > 0.25) {
        ctx.strokeStyle = 'rgba(112, 201, 34, 0.7)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();

        const previewStart = { x: 220, y: 390 };
        ctx.moveTo(previewStart.x, previewStart.y);

        // Calculate dotted arc preview
        for (let t = 0.1; t <= 0.65; t += 0.08) {
          const px = 220 + aimAngle * 280 * t;
          const py = 390 - t * 240 + Math.pow(t, 2) * (targetDistance * 1.5);
          ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 4. Flying Arrow & Speed Trail
      const flight = flightStateRef.current;
      if (status === 'flying' && flight.active) {
        // Draw Trail
        flight.trail.forEach((p) => {
          ctx.fillStyle = `rgba(112, 201, 34, ${p.alpha * 0.5})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(1, (1 - p.z) * 3), 0, Math.PI * 2);
          ctx.fill();
        });

        // Draw Arrow
        ctx.save();
        ctx.translate(flight.currentX, flight.currentY);
        ctx.scale(1 - flight.currentZ * 0.6, 1 - flight.currentZ * 0.6); // Shrinks as it flies away

        // Arrow Shaft
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(0, 18);
        ctx.stroke();

        // Arrow Tip (Gold)
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.lineTo(-4, -14);
        ctx.lineTo(4, -14);
        ctx.fill();

        // Feathers (Red)
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(0, 14);
        ctx.lineTo(-5, 20);
        ctx.lineTo(5, 20);
        ctx.fill();

        ctx.restore();
      }

      // 5. Archer Bow Station & Riser (At bottom)
      ctx.save();
      ctx.translate(220, 420);

      // Bow Limb Curve
      ctx.strokeStyle = '#0B3B70';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, -10, 60, Math.PI * 0.75, Math.PI * 0.25, true);
      ctx.stroke();

      // Bowstring
      ctx.strokeStyle = isPulling ? '#70C922' : '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const stringPullY = isPulling ? pullPower * 45 : 0;
      ctx.moveTo(-42, -52);
      ctx.lineTo(aimAngle * 30, -52 + stringPullY);
      ctx.lineTo(42, -52);
      ctx.stroke();

      ctx.restore();

      // Update target oscillation phase
      setTargetMotionPhase((p) => p + 0.04);

      flightRafRef.current = requestAnimationFrame(render);
    };

    flightRafRef.current = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      if (flightRafRef.current) cancelAnimationFrame(flightRafRef.current);
    };
  }, [status, isPulling, pullPower, aimAngle, targetDistance, currentArrow]);

  // Accuracy calculation
  const totalPossible = shotHistory.length * 100;
  const accuracyPercent = totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : 100;

  return (
    <div className="relative w-full max-w-md mx-auto flex flex-col items-center select-none bg-[#020d1c] rounded-3xl overflow-hidden border-2 border-[#0B3B70] shadow-2xl min-h-[620px]">
      
      {/* 1. TOP HEADER HUD */}
      <div className="w-full bg-gradient-to-r from-[#0B3B70] via-[#05234A] to-[#0B3B70] px-4 py-2.5 border-b border-[#0B3B70] flex items-center justify-between z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#70C922] to-[#0B3B70] flex items-center justify-center text-slate-950 font-black shadow-md">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <div className="text-white font-extrabold text-sm tracking-wide flex items-center gap-1.5">
              <span>Archery Strike</span>
            </div>
            <div className="text-[10px] text-slate-300 font-medium">
              Target Distance: {targetDistance}m
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMuted(!muted)}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
            title={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={onExit}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-500/30 text-slate-300 hover:text-rose-300 transition-colors cursor-pointer"
            title="Exit Game"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. STATS BAR & WIND INDICATOR */}
      {status !== 'menu' && status !== 'completed' && (
        <div className="w-full bg-[#05234A]/90 border-b border-[#0B3B70] px-4 py-2 grid grid-cols-4 gap-2 text-center text-xs z-20">
          {/* Arrow Counter */}
          <div className="bg-slate-900/70 rounded-xl py-1 px-1 border border-slate-800">
            <div className="text-[8px] text-slate-400 uppercase font-semibold">Arrow</div>
            <div className="text-white font-black font-mono text-xs">{currentArrow} / 10</div>
          </div>

          {/* Score */}
          <div className="bg-slate-900/70 rounded-xl py-1 px-1 border border-slate-800">
            <div className="text-[8px] text-[#70C922] uppercase font-semibold">Score</div>
            <div className="text-[#70C922] font-black font-mono text-xs">{totalScore}</div>
          </div>

          {/* Accuracy */}
          <div className="bg-slate-900/70 rounded-xl py-1 px-1 border border-slate-800">
            <div className="text-[8px] text-cyan-400 uppercase font-semibold">Accuracy</div>
            <div className="text-cyan-300 font-black font-mono text-xs">{accuracyPercent}%</div>
          </div>

          {/* Real-time Wind Gauge */}
          <div className="bg-slate-900/70 rounded-xl py-1 px-1 border border-slate-800 flex flex-col items-center justify-center">
            <div className="text-[8px] text-amber-400 uppercase font-semibold flex items-center gap-0.5">
              <Wind className="w-2.5 h-2.5" />
              <span>Wind</span>
            </div>
            <div className="flex items-center gap-1 font-mono font-bold text-amber-300 text-[11px]">
              <span>{wind.speed}m/s</span>
              <div
                className="w-3 h-3 flex items-center justify-center transition-transform"
                style={{ transform: `rotate(${wind.directionDegrees}deg)` }}
              >
                ↑
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW ROUTING
         ========================================================================= */}

      {/* 3. MENU SCREEN */}
      {status === 'menu' && (
        <div className="w-full flex-1 flex flex-col items-center justify-between p-5 text-center animate-in fade-in overflow-y-auto max-h-[540px]">
          <div>
            <div className="relative mb-3 mt-2 inline-block">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-[#0B3B70] via-[#05234A] to-[#70C922] p-1 shadow-[0_0_25px_rgba(112,201,34,0.4)]">
                <div className="w-full h-full bg-[#020d1c] rounded-[22px] flex items-center justify-center">
                  <Target className="w-10 h-10 text-[#70C922]" />
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-black text-white tracking-tight mb-1">
              ARCHERY STRIKE
            </h2>
            <p className="text-xs text-slate-300 max-w-xs mb-4">
              Draw your bow, factor in crosswinds, and hit precision 10-ring bullseyes!
            </p>
          </div>

          {/* Record Matrix */}
          <div className="w-full grid grid-cols-2 gap-2 mb-4 text-left">
            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Best Session</div>
              <div className="text-[#70C922] font-black font-mono text-lg">{bestScore} / 1000</div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Session Length</div>
              <div className="text-white font-black font-mono text-lg">10 Arrows</div>
            </div>
          </div>

          {/* Scoring Chart */}
          <div className="w-full bg-slate-900/70 p-3 rounded-2xl border border-slate-800 mb-4 text-left">
            <div className="text-[11px] font-bold text-slate-300 uppercase mb-2">Target Scoring Chart</div>
            <div className="grid grid-cols-3 gap-1.5 text-center text-xs font-mono">
              <div className="bg-amber-500/20 text-amber-300 p-1.5 rounded-xl border border-amber-500/40">
                <div className="text-[9px] uppercase font-bold">Bullseye</div>
                <div className="font-black">100 Pts</div>
              </div>
              <div className="bg-red-500/20 text-red-300 p-1.5 rounded-xl border border-red-500/40">
                <div className="text-[9px] uppercase font-bold">Red Ring</div>
                <div className="font-black">70-80 Pts</div>
              </div>
              <div className="bg-blue-500/20 text-blue-300 p-1.5 rounded-xl border border-blue-500/40">
                <div className="text-[9px] uppercase font-bold">Blue Ring</div>
                <div className="font-black">50-60 Pts</div>
              </div>
            </div>
          </div>

          {/* Start Button */}
          <button
            onClick={handleStartGame}
            className="w-full py-3.5 rounded-2xl bg-[#70C922] hover:bg-[#5ea81b] text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl transition-transform active:scale-95 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Enter Archery Range</span>
          </button>
        </div>
      )}

      {/* 4. ACTIVE RANGE PLAY AREA & TOUCH DRAG AIM ZONE */}
      {(status === 'aiming' || status === 'flying' || status === 'impact') && (
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative w-full flex-1 flex flex-col justify-between overflow-hidden bg-slate-950 min-h-[460px] cursor-crosshair touch-none select-none"
        >
          {/* HTML5 Canvas */}
          <canvas
            ref={canvasRef}
            width={440}
            height={440}
            className="w-full h-[440px] block bg-[#020d1c]"
          />

          {/* Aim Guidance Indicator */}
          {status === 'aiming' && !isPulling && (
            <div className="absolute inset-x-0 bottom-14 flex justify-center pointer-events-none">
              <div className="px-4 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-sm border border-slate-700 text-slate-300 text-xs font-semibold animate-pulse flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5 text-[#70C922]" />
                <span>Drag back on the bow & release to loose arrow</span>
              </div>
            </div>
          )}

          {/* Power Meter Overlay during pull */}
          {isPulling && (
            <div className="absolute top-4 left-4 right-4 flex items-center gap-2 bg-slate-900/80 px-3 py-1.5 rounded-2xl border border-slate-700 pointer-events-none">
              <span className="text-[10px] uppercase font-bold text-slate-300">Draw Power</span>
              <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-yellow-400 via-[#70C922] to-emerald-400 transition-all duration-75"
                  style={{ width: `${pullPower * 100}%` }}
                />
              </div>
              <span className="text-xs font-mono font-black text-white">{Math.round(pullPower * 100)}%</span>
            </div>
          )}

          {/* Shot Impact Popup Notification */}
          {lastPopup && (
            <div className="absolute inset-x-0 top-24 flex justify-center pointer-events-none z-30 animate-in zoom-in-75">
              <div
                className={`px-4 py-2 rounded-2xl font-mono font-black text-sm shadow-2xl border ${
                  lastPopup.type === 'BULLSEYE'
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.6)]'
                    : lastPopup.type === 'MISS'
                    ? 'bg-rose-500/90 text-white border-rose-400'
                    : 'bg-[#70C922] text-slate-950 border-[#70C922]'
                }`}
              >
                {lastPopup.text} {lastPopup.score > 0 ? `+${lastPopup.score}` : ''}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 5. FINAL RESULTS SCREEN */}
      {status === 'completed' && (
        <div className="absolute inset-0 z-40 bg-gradient-to-b from-[#0B3B70] via-[#05234A] to-[#020d1c] flex flex-col items-center justify-between p-6 text-center animate-in zoom-in-95 overflow-y-auto">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2 border bg-[#70C922]/20 border-[#70C922]/50 text-[#70C922]">
              <Award className="w-4 h-4" />
              <span>Session Completed!</span>
            </div>

            {totalScore >= bestScore && totalScore > 0 && (
              <div className="mb-2 px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300 font-black text-xs flex items-center gap-1.5 animate-pulse">
                <Sparkles className="w-3.5 h-3.5" />
                <span>NEW SESSION RECORD!</span>
              </div>
            )}

            {/* Total Score */}
            <div className="text-5xl font-black text-white font-mono tracking-tight mb-1">
              {totalScore}
            </div>
            <div className="text-xs text-slate-300 uppercase tracking-widest font-semibold mb-4">
              Total Score (Out of 1000)
            </div>

            {/* Stats Breakdown */}
            <div className="w-full max-w-xs grid grid-cols-2 gap-2 mb-4 text-left">
              <div className="bg-slate-900/80 rounded-2xl p-2.5 border border-slate-800">
                <div className="text-[9px] text-cyan-400 uppercase font-bold">Accuracy</div>
                <div className="text-cyan-300 font-black font-mono text-base">{accuracyPercent}%</div>
              </div>

              <div className="bg-slate-900/80 rounded-2xl p-2.5 border border-slate-800">
                <div className="text-[9px] text-amber-400 uppercase font-bold">Bullseyes (10s)</div>
                <div className="text-amber-300 font-black font-mono text-base">{bullseyeCount}</div>
              </div>
            </div>

            {/* 10-Arrow Score Card Matrix */}
            <div className="w-full max-w-xs bg-slate-900/80 p-2.5 rounded-2xl border border-slate-800 mb-4">
              <div className="text-[10px] text-slate-400 uppercase font-bold mb-1.5 text-left">
                Shot Log (10 Arrows)
              </div>
              <div className="grid grid-cols-5 gap-1.5 text-center text-xs font-mono">
                {shotHistory.map((s, idx) => (
                  <div
                    key={idx}
                    className={`p-1 rounded-lg border font-bold ${
                      s.ring === 'BULLSEYE'
                        ? 'bg-amber-400/20 text-amber-300 border-amber-400/50'
                        : s.ring === 'MISS'
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                        : 'bg-slate-800 text-slate-200 border-slate-700'
                    }`}
                  >
                    <div className="text-[8px] text-slate-400">#{idx + 1}</div>
                    <div>{s.score}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full max-w-xs space-y-2">
            <button
              onClick={handleStartGame}
              className="w-full py-3.5 rounded-2xl bg-[#70C922] hover:bg-[#5ea81b] text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl transition-transform active:scale-95 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Shoot Again</span>
            </button>

            <button
              onClick={onExit}
              className="w-full py-2 text-xs text-slate-400 hover:text-white font-semibold cursor-pointer"
            >
              Back to Games Portal
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
