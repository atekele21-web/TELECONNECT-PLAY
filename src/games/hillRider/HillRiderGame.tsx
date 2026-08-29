/**
 * HILL RIDER - Original 2D Physics Hill-Climb Driving Game
 * 
 * Features:
 * - 2-wheel + chassis physics with realistic gravity, terrain slope normal reaction, wheel suspension and torque
 * - Airborne pitch torque, front/back flip detection, airtime tracking, and landing impact damping
 * - Continuous undulating highland terrain with procedural elevation, rocky ridges, and valleys
 * - Fuel depletion & Jerrycan replenishment system
 * - Collectible gold coins and large bonus medallions
 * - Stunt score multiplier engine (Air Time, Front Flip, Back Flip, Wheelie)
 * - 4-Module Upgrade System: Engine, Grip, Suspension, and Fuel Tank with real physics changes
 * - Full local persistence for coins, upgrades, and best distance records
 * - Responsive on-screen pedals (Gas / Brake) + keyboard controls (Left/Right, A/D)
 * - Dynamic 60fps HTML5 Canvas with smooth camera tracking & particle exhaust
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameDefinition } from '../../types';
import { VehicleUpgrades, HillRiderStorage, Collectible, StuntEvent, Particle } from './types';
import {
  getTerrainHeight,
  getTerrainSlope,
  generateTrackCollectibles,
  getUpgradeMultipliers,
  getUpgradeCost,
  CHASSIS_HALF_WIDTH,
  WHEEL_RADIUS,
  GRAVITY,
} from './physics';
import { HillRiderAudio } from './audio';
import {
  Gauge,
  Zap,
  Shield,
  Fuel,
  Award,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Coins,
  ChevronRight,
  TrendingUp,
  Flame,
  Check,
  AlertCircle
} from 'lucide-react';

interface HillRiderGameProps {
  game: GameDefinition;
  onGameOver: (score: number, durationSeconds: number) => void;
  onExit: () => void;
  isAudioEnabled?: boolean;
}

const STORAGE_KEY = 'teleplay_hill_rider_data_v1';

const DEFAULT_STORAGE: HillRiderStorage = {
  coins: 100, // starting bonus for quick first upgrade
  bestDistance: 0,
  highScore: 0,
  upgrades: {
    engine: 1,
    grip: 1,
    suspension: 1,
    fuelTank: 1,
  },
  totalRuns: 0,
};

export const HillRiderGame: React.FC<HillRiderGameProps> = ({
  game,
  onGameOver,
  onExit,
  isAudioEnabled = true,
}) => {
  // Navigation & Game State
  const [gameState, setGameState] = useState<'menu' | 'garage' | 'playing' | 'game_over'>('menu');
  const [muted, setMuted] = useState(!isAudioEnabled);

  // Persistent User Data (Coins & Upgrades)
  const [userData, setUserData] = useState<HillRiderStorage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_STORAGE;
  });

  // Active Run Live Metrics
  const [currentDistance, setCurrentDistance] = useState(0);
  const [currentCoins, setCurrentCoins] = useState(0);
  const [currentFuel, setCurrentFuel] = useState(100);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [stuntScore, setStuntScore] = useState(0);
  const [activeStunts, setActiveStunts] = useState<StuntEvent[]>([]);
  const [crashReason, setCrashReason] = useState<'flipped' | 'out_of_fuel' | null>(null);

  // Controls State
  const gasPressedRef = useRef(false);
  const brakePressedRef = useRef(false);

  // Canvas & Physics Loop Refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  // Dynamic In-Game Physics State Refs
  const posXRef = useRef(40);
  const posYRef = useRef(300);
  const velXRef = useRef(0);
  const velYRef = useRef(0);
  const angleRef = useRef(0);
  const angularVelRef = useRef(0);
  const fuelRef = useRef(100);
  const coinsCollectedRef = useRef(0);
  const stuntScoreRef = useRef(0);
  const airTimeRef = useRef(0);
  const rotationAccumRef = useRef(0);
  const wheelSpinAngleRef = useRef(0);
  const collectiblesRef = useRef<Collectible[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const outOfFuelTimerRef = useRef(0);

  // Audio Sync
  useEffect(() => {
    HillRiderAudio.setMuted(muted);
  }, [muted]);

  // Persist User Data Helper
  const saveUserData = useCallback((updater: (prev: HillRiderStorage) => HillRiderStorage) => {
    setUserData((prev) => {
      const updated = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {}
      return updated;
    });
  }, []);

  /**
   * Purchase an Upgrade
   */
  const handlePurchaseUpgrade = (moduleKey: keyof VehicleUpgrades) => {
    const currentLvl = userData.upgrades[moduleKey];
    if (currentLvl >= 10) return;

    const cost = getUpgradeCost(currentLvl);
    if (userData.coins < cost) return;

    saveUserData((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      upgrades: {
        ...prev.upgrades,
        [moduleKey]: currentLvl + 1,
      },
    }));

    HillRiderAudio.playCoinCollect();
  };

  /**
   * Spawn Stunt Popup Notification
   */
  const triggerStunt = (name: string, points: number) => {
    const id = `stunt_${Date.now()}_${Math.random()}`;
    stuntScoreRef.current += points;
    setStuntScore(stuntScoreRef.current);
    setActiveStunts((prev) => [...prev, { id, name, points, createdAt: Date.now() }]);
    HillRiderAudio.playStuntCheer();

    setTimeout(() => {
      setActiveStunts((prev) => prev.filter((s) => s.id !== id));
    }, 1800);
  };

  /**
   * Conclude Run & Trigger Game Over
   */
  const finishRun = useCallback((reason: 'flipped' | 'out_of_fuel') => {
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    HillRiderAudio.stopEngine();
    if (reason === 'flipped') {
      HillRiderAudio.playCrash();
    }

    const finalDistanceMeters = Math.max(0, Math.round(posXRef.current / 10));
    const runCoins = coinsCollectedRef.current;
    const runStuntPts = stuntScoreRef.current;
    const finalScore = finalDistanceMeters * 10 + runCoins * 50 + runStuntPts;

    setCrashReason(reason);
    setGameState('game_over');

    // Update Persistent Records
    saveUserData((prev) => ({
      ...prev,
      coins: prev.coins + runCoins,
      bestDistance: Math.max(prev.bestDistance, finalDistanceMeters),
      highScore: Math.max(prev.highScore, finalScore),
      totalRuns: prev.totalRuns + 1,
    }));

    const durationSeconds = Math.max(1, Math.round((performance.now() - startTimeRef.current) / 1000));
    onGameOver(finalScore, durationSeconds);
  }, [onGameOver, saveUserData]);

  /**
   * Start a New Driving Run
   */
  const handleStartGame = () => {
    const multipliers = getUpgradeMultipliers(userData.upgrades);

    posXRef.current = 40;
    posYRef.current = getTerrainHeight(40) - WHEEL_RADIUS - 10;
    velXRef.current = 0;
    velYRef.current = 0;
    angleRef.current = 0;
    angularVelRef.current = 0;
    fuelRef.current = multipliers.fuelCapacity;
    coinsCollectedRef.current = 0;
    stuntScoreRef.current = 0;
    airTimeRef.current = 0;
    rotationAccumRef.current = 0;
    wheelSpinAngleRef.current = 0;
    outOfFuelTimerRef.current = 0;
    collectiblesRef.current = generateTrackCollectibles(12000);
    particlesRef.current = [];

    setCurrentDistance(0);
    setCurrentCoins(0);
    setCurrentFuel(100);
    setCurrentSpeed(0);
    setStuntScore(0);
    setActiveStunts([]);
    setCrashReason(null);

    startTimeRef.current = performance.now();
    setGameState('playing');
    HillRiderAudio.init();
    HillRiderAudio.startEngine();
  };

  /**
   * Keyboard Controls (ArrowLeft/Right, A/D)
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'playing') return;
      const key = e.key.toLowerCase();
      if (key === 'arrowright' || key === 'd') {
        gasPressedRef.current = true;
      } else if (key === 'arrowleft' || key === 'a') {
        brakePressedRef.current = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'arrowright' || key === 'd') {
        gasPressedRef.current = false;
      } else if (key === 'arrowleft' || key === 'a') {
        brakePressedRef.current = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState]);

  /**
   * Core 2D Physics & Canvas Render Loop
   */
  useEffect(() => {
    if (gameState !== 'playing') {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      HillRiderAudio.stopEngine();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const multipliers = getUpgradeMultipliers(userData.upgrades);
    let isRunning = true;

    const loop = () => {
      if (!isRunning) return;

      // -------------------------------------------------------------
      // 1. PHYSICS UPDATE STEP
      // -------------------------------------------------------------
      const gas = gasPressedRef.current && fuelRef.current > 0;
      const brake = brakePressedRef.current;

      // Fuel consumption
      if (fuelRef.current > 0) {
        let drain = multipliers.fuelDrainRate;
        if (gas) drain *= 1.8;
        fuelRef.current = Math.max(0, fuelRef.current - drain);
        setCurrentFuel(Math.round((fuelRef.current / multipliers.fuelCapacity) * 100));
      }

      // Check Out of Fuel stop condition
      if (fuelRef.current <= 0) {
        if (Math.abs(velXRef.current) < 0.15) {
          outOfFuelTimerRef.current += 1;
          if (outOfFuelTimerRef.current > 60) {
            finishRun('out_of_fuel');
            return;
          }
        }
      }

      // Apply Gravity
      velYRef.current += GRAVITY;

      // Wheel Positions based on Chassis Center & Angle
      const cosA = Math.cos(angleRef.current);
      const sinA = Math.sin(angleRef.current);

      const rearWheelX = posXRef.current - cosA * CHASSIS_HALF_WIDTH;
      const rearWheelY = posYRef.current - sinA * CHASSIS_HALF_WIDTH + 10;

      const frontWheelX = posXRef.current + cosA * CHASSIS_HALF_WIDTH;
      const frontWheelY = posYRef.current + sinA * CHASSIS_HALF_WIDTH + 10;

      // Ground Heights at wheel contacts
      const rearGroundY = getTerrainHeight(rearWheelX);
      const frontGroundY = getTerrainHeight(frontWheelX);

      const rearDistToGround = rearGroundY - (rearWheelY + WHEEL_RADIUS);
      const frontDistToGround = frontGroundY - (frontWheelY + WHEEL_RADIUS);

      const rearGrounded = rearDistToGround <= 0;
      const frontGrounded = frontDistToGround <= 0;
      const anyGrounded = rearGrounded || frontGrounded;

      // Ground Contact & Spring Suspension Response
      if (rearGrounded) {
        const penetration = Math.abs(rearDistToGround);
        const springForce = penetration * multipliers.suspensionStiffness;
        velYRef.current -= springForce;
        angularVelRef.current += springForce * 0.015;

        // Ground slope & traction
        const slope = getTerrainSlope(rearWheelX);
        if (gas) {
          velXRef.current += Math.cos(slope) * multipliers.enginePower * multipliers.gripFactor;
          velYRef.current += Math.sin(slope) * multipliers.enginePower * multipliers.gripFactor;
        }
        if (brake) {
          velXRef.current *= 0.92;
        }
      }

      if (frontGrounded) {
        const penetration = Math.abs(frontDistToGround);
        const springForce = penetration * multipliers.suspensionStiffness;
        velYRef.current -= springForce;
        angularVelRef.current -= springForce * 0.015;

        if (brake) {
          velXRef.current *= 0.92;
        }
      }

      // Airborne Dynamics & Pitch Torque Controls
      if (!anyGrounded) {
        airTimeRef.current += 1;
        if (gas) {
          angularVelRef.current += 0.0075; // Clockwise tilt / front pitch
        }
        if (brake) {
          angularVelRef.current -= 0.0075; // Counter-clockwise tilt / back pitch
        }

        // Track Stunt Rotations (Flips)
        rotationAccumRef.current += angularVelRef.current;
        if (rotationAccumRef.current >= Math.PI * 2) {
          triggerStunt('FRONT FLIP!', 500);
          rotationAccumRef.current -= Math.PI * 2;
        } else if (rotationAccumRef.current <= -Math.PI * 2) {
          triggerStunt('BACK FLIP!', 800);
          rotationAccumRef.current += Math.PI * 2;
        }
      } else {
        // Just landed!
        if (airTimeRef.current > 45) {
          const airSecs = (airTimeRef.current / 60).toFixed(1);
          triggerStunt(`AIR TIME (${airSecs}s)`, Math.round(airTimeRef.current * 4));
        }
        airTimeRef.current = 0;
        rotationAccumRef.current = 0;
      }

      // Natural alignment on ground + rotational damping
      if (anyGrounded) {
        const groundSlope = getTerrainSlope(posXRef.current);
        const angleDiff = groundSlope - angleRef.current;
        angularVelRef.current += angleDiff * 0.12;
        angularVelRef.current *= 0.72; // heavy damping on ground
        velXRef.current *= 0.992; // rolling resistance
      } else {
        angularVelRef.current *= 0.985; // air resistance
        velXRef.current *= 0.998;
      }

      // Speed Clamp
      velXRef.current = Math.min(multipliers.topSpeed, Math.max(-4, velXRef.current));

      // Update positions
      posXRef.current += velXRef.current;
      posYRef.current += velYRef.current;
      angleRef.current += angularVelRef.current;

      // Wheel Spin animation
      wheelSpinAngleRef.current += velXRef.current * 0.18;

      // Crash / Flip Detection: Upside down and hitting terrain
      const currentChassisY = posYRef.current;
      const groundAtCenter = getTerrainHeight(posXRef.current);
      const isUpsideDown = Math.abs(angleRef.current) > 1.85 || Math.abs(angleRef.current) < -1.85;

      if (isUpsideDown && currentChassisY + 5 >= groundAtCenter) {
        finishRun('flipped');
        return;
      }

      // Collectibles Check
      collectiblesRef.current.forEach((item) => {
        if (!item.collected) {
          const dx = item.x - posXRef.current;
          const dy = item.y - posYRef.current;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 36) {
            item.collected = true;
            if (item.type === 'fuel') {
              fuelRef.current = multipliers.fuelCapacity;
              setCurrentFuel(100);
              HillRiderAudio.playFuelRefill();
              triggerStunt('FUEL FULL!', 150);
            } else {
              coinsCollectedRef.current += item.value;
              setCurrentCoins(coinsCollectedRef.current);
              HillRiderAudio.playCoinCollect();
            }
          }
        }
      });

      // Exhaust Particles when driving
      if (gas && Math.random() < 0.6) {
        particlesRef.current.push({
          id: `p_${Date.now()}_${Math.random()}`,
          x: posXRef.current - cosA * 28 - sinA * 5,
          y: posYRef.current - sinA * 28 + cosA * 5,
          vx: -velXRef.current * 0.3 + (Math.random() - 0.5) * 1.2,
          vy: -1.5 - Math.random() * 1.5,
          size: Math.random() * 4 + 3,
          alpha: 0.8,
          color: Math.random() > 0.4 ? '#94a3b8' : '#cbd5e1',
        });
      }

      // Update Audio Engine
      HillRiderAudio.updateEngine(gas ? 1 : brake ? -0.5 : 0, velXRef.current);

      // Update UI Distance & Speed
      const distMeters = Math.max(0, Math.round(posXRef.current / 10));
      setCurrentDistance(distMeters);
      setCurrentSpeed(Math.round(Math.abs(velXRef.current) * 4.2));

      // -------------------------------------------------------------
      // 2. CANVAS RENDERING STEP (Smooth Camera Tracking)
      // -------------------------------------------------------------
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const cameraX = posXRef.current - 140; // keep vehicle centered horizontally
      const cameraY = posYRef.current - 240;

      ctx.save();
      ctx.translate(-cameraX, -cameraY);

      // A. Distant Mountain Silhouettes (Parallax)
      ctx.fillStyle = '#05234A';
      ctx.beginPath();
      ctx.moveTo(cameraX - 100, cameraY + 400);
      for (let mx = cameraX - 100; mx <= cameraX + canvas.width + 100; mx += 150) {
        const my = 280 + Math.sin(mx * 0.001) * 70 + Math.cos(mx * 0.002) * 40;
        ctx.lineTo(mx, my);
      }
      ctx.lineTo(cameraX + canvas.width + 100, cameraY + 600);
      ctx.lineTo(cameraX - 100, cameraY + 600);
      ctx.fill();

      // B. Foreground Rolling Highland Terrain
      ctx.beginPath();
      ctx.moveTo(cameraX - 50, cameraY + canvas.height + 100);
      for (let tx = cameraX - 50; tx <= cameraX + canvas.width + 50; tx += 8) {
        ctx.lineTo(tx, getTerrainHeight(tx));
      }
      ctx.lineTo(cameraX + canvas.width + 50, cameraY + canvas.height + 200);
      ctx.lineTo(cameraX - 50, cameraY + canvas.height + 200);

      // Grass & Dirt Gradient
      const groundGrad = ctx.createLinearGradient(0, 300, 0, 700);
      groundGrad.addColorStop(0, '#70C922'); // Lush highland grass top
      groundGrad.addColorStop(0.08, '#4d8a17');
      groundGrad.addColorStop(0.25, '#854d0e'); // Rich highland soil
      groundGrad.addColorStop(1, '#1e293b'); // Rocky bedrock
      ctx.fillStyle = groundGrad;
      ctx.fill();

      // Grass Blade Edge Stroke
      ctx.strokeStyle = '#a3e635';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Distance Markers every 100 meters (1000 px)
      const firstMarker = Math.floor((cameraX - 100) / 1000) * 1000;
      for (let mx = firstMarker; mx < cameraX + canvas.width + 100; mx += 1000) {
        if (mx > 0) {
          const my = getTerrainHeight(mx);
          ctx.fillStyle = '#0B3B70';
          ctx.fillRect(mx - 3, my - 35, 6, 35);
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(mx - 15, my - 55, 30, 20);
          ctx.fillStyle = '#020d1c';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`${mx / 10}m`, mx, my - 41);
        }
      }

      // C. Render Collectibles (Coins & Fuel Cans)
      collectiblesRef.current.forEach((item) => {
        if (item.collected) return;
        if (item.x < cameraX - 50 || item.x > cameraX + canvas.width + 50) return;

        if (item.type === 'fuel') {
          // Red Jerrycan with Fuel text
          ctx.save();
          ctx.translate(item.x, item.y);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-12, -14, 24, 28);
          ctx.fillStyle = '#b91c1c';
          ctx.fillRect(-10, -12, 20, 4);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('GAS', 0, 4);
          // Handle
          ctx.strokeStyle = '#991b1b';
          ctx.lineWidth = 3;
          ctx.strokeRect(-8, -18, 16, 6);
          ctx.restore();
        } else {
          // Gold Coin
          ctx.save();
          ctx.translate(item.x, item.y);
          const isLarge = item.type === 'coin_large';
          const radius = isLarge ? 12 : 9;
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#78350f';
          ctx.font = `bold ${isLarge ? 11 : 9}px monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('$', 0, 1);
          ctx.restore();
        }
      });

      // D. Exhaust Particles
      particlesRef.current.forEach((p, idx) => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.025;
        if (p.alpha <= 0) {
          particlesRef.current.splice(idx, 1);
          return;
        }
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      // E. Render Vehicle & Wheels
      ctx.save();
      ctx.translate(posXRef.current, posYRef.current);
      ctx.rotate(angleRef.current);

      // Chassis Body (Original Highland Rover)
      ctx.fillStyle = '#0B3B70'; // Brand Navy
      ctx.beginPath();
      ctx.roundRect(-CHASSIS_HALF_WIDTH - 4, -14, CHASSIS_HALF_WIDTH * 2 + 8, 20, 6);
      ctx.fill();
      ctx.strokeStyle = '#70C922'; // Green Accent
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Roll Cage Bars & Cockpit
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-16, -14);
      ctx.lineTo(-4, -30);
      ctx.lineTo(16, -30);
      ctx.lineTo(24, -14);
      ctx.stroke();

      // Driver Helmet & Visor
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(4, -22, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#020d1c';
      ctx.fillRect(5, -24, 6, 4); // Visor

      // Rear Spoiler & Exhaust
      ctx.fillStyle = '#70C922';
      ctx.fillRect(-CHASSIS_HALF_WIDTH - 6, -26, 8, 14);
      ctx.fillStyle = '#475569';
      ctx.fillRect(-CHASSIS_HALF_WIDTH - 2, 0, 6, 4);

      // Suspension Springs & Rear/Front Wheels
      const drawWheel = (wx: number, wy: number) => {
        ctx.save();
        ctx.translate(wx, wy);
        ctx.rotate(wheelSpinAngleRef.current);

        // Tire
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(0, 0, WHEEL_RADIUS, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Knobby Treads
        for (let i = 0; i < 6; i++) {
          const treadA = (Math.PI * 2 * i) / 6;
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(Math.cos(treadA) * (WHEEL_RADIUS - 3) - 2, Math.sin(treadA) * (WHEEL_RADIUS - 3) - 2, 4, 4);
        }

        // Rim
        ctx.fillStyle = '#70C922';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      };

      drawWheel(-CHASSIS_HALF_WIDTH, 10);
      drawWheel(CHASSIS_HALF_WIDTH, 10);

      ctx.restore(); // Restore vehicle transformation

      ctx.restore(); // Restore camera transformation

      rafIdRef.current = requestAnimationFrame(loop);
    };

    rafIdRef.current = requestAnimationFrame(loop);

    return () => {
      isRunning = false;
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [gameState, finishRun, userData.upgrades]);

  return (
    <div className="relative w-full max-w-md mx-auto flex flex-col items-center select-none bg-[#020d1c] rounded-3xl overflow-hidden border-2 border-[#0B3B70] shadow-2xl min-h-[620px]">
      
      {/* 1. TOP HEADER HUD */}
      <div className="w-full bg-gradient-to-r from-[#0B3B70] via-[#05234A] to-[#0B3B70] px-4 py-2.5 border-b border-[#0B3B70] flex items-center justify-between z-20">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#0B3B70] to-[#70C922] flex items-center justify-center text-white font-black shadow-md">
            <Gauge className="w-4 h-4" />
          </div>
          <div>
            <div className="text-white font-extrabold text-sm tracking-wide flex items-center gap-1.5">
              <span>Hill Rider</span>
            </div>
            <div className="text-[10px] text-slate-300 font-medium flex items-center gap-1">
              <Coins className="w-3 h-3 text-amber-400" />
              <span>{userData.coins.toLocaleString()} Total Coins</span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMuted(!muted)}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
            title={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {gameState === 'playing' && (
            <button
              onClick={() => finishRun('out_of_fuel')}
              className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 transition-colors text-xs font-bold px-2.5"
            >
              End Run
            </button>
          )}

          <button
            onClick={onExit}
            className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-rose-500/30 text-slate-300 hover:text-rose-300 transition-colors cursor-pointer"
            title="Exit Game"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. PLAYING STATS & FUEL GAUGE */}
      {gameState === 'playing' && (
        <div className="w-full bg-[#05234A]/90 border-b border-[#0B3B70] px-4 py-2 flex flex-col gap-1.5 z-20">
          <div className="grid grid-cols-4 gap-2 text-center text-xs">
            {/* Distance */}
            <div className="bg-slate-900/70 rounded-xl py-1 px-1.5 border border-slate-800">
              <div className="text-[9px] text-slate-400 uppercase font-semibold">Distance</div>
              <div className="text-[#70C922] font-black font-mono text-xs">{currentDistance}m</div>
            </div>

            {/* Run Coins */}
            <div className="bg-slate-900/70 rounded-xl py-1 px-1.5 border border-slate-800">
              <div className="text-[9px] text-amber-400 uppercase font-semibold flex items-center justify-center gap-0.5">
                <Coins className="w-2.5 h-2.5" />
                <span>Coins</span>
              </div>
              <div className="text-amber-300 font-black font-mono text-xs">+{currentCoins}</div>
            </div>

            {/* Speed */}
            <div className="bg-slate-900/70 rounded-xl py-1 px-1.5 border border-slate-800">
              <div className="text-[9px] text-cyan-400 uppercase font-semibold">Speed</div>
              <div className="text-white font-black font-mono text-xs">{currentSpeed} km/h</div>
            </div>

            {/* Best */}
            <div className="bg-slate-900/70 rounded-xl py-1 px-1.5 border border-slate-800">
              <div className="text-[9px] text-slate-400 uppercase font-semibold">Record</div>
              <div className="text-slate-200 font-black font-mono text-xs">{userData.bestDistance}m</div>
            </div>
          </div>

          {/* Fuel Bar */}
          <div className="w-full flex items-center gap-2">
            <Fuel className={`w-3.5 h-3.5 ${currentFuel < 25 ? 'text-rose-500 animate-pulse' : 'text-amber-400'}`} />
            <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-700">
              <div
                className={`h-full transition-all duration-75 ${
                  currentFuel > 50
                    ? 'bg-gradient-to-r from-[#70C922] to-emerald-400'
                    : currentFuel > 25
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                    : 'bg-rose-500 animate-pulse'
                }`}
                style={{ width: `${currentFuel}%` }}
              />
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-300 w-8 text-right">
              {currentFuel}%
            </span>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW ROUTING (MENU, GARAGE, PLAYING CANVAS, GAME OVER)
         ========================================================================= */}

      {/* 3. MENU SCREEN */}
      {gameState === 'menu' && (
        <div className="w-full flex-1 flex flex-col items-center justify-between p-5 text-center animate-in fade-in overflow-y-auto max-h-[540px]">
          <div>
            <div className="relative mb-3 mt-2 inline-block">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-[#0B3B70] via-[#05234A] to-[#70C922] p-1 shadow-[0_0_25px_rgba(112,201,34,0.4)]">
                <div className="w-full h-full bg-[#020d1c] rounded-[22px] flex items-center justify-center">
                  <Gauge className="w-10 h-10 text-[#70C922]" />
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-black text-white tracking-tight mb-1">
              HILL RIDER
            </h2>
            <p className="text-xs text-slate-300 max-w-xs mb-4">
              Master steep Ethiopian highland ridges, collect fuel canisters & perform airborne stunts!
            </p>
          </div>

          {/* Record Stats Matrix */}
          <div className="w-full grid grid-cols-2 gap-2 mb-4 text-left">
            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">Best Distance</div>
              <div className="text-[#70C922] font-black font-mono text-lg">{userData.bestDistance}m</div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-3 border border-slate-800">
              <div className="text-[10px] text-slate-400 uppercase font-semibold">High Score</div>
              <div className="text-white font-black font-mono text-lg">{userData.highScore.toLocaleString()}</div>
            </div>
          </div>

          {/* Upgrades Preview Bar */}
          <div className="w-full bg-slate-900/70 p-3 rounded-2xl border border-slate-800 mb-4 text-left">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-300 uppercase">Rover Tuning Level</span>
              <span className="text-xs text-[#70C922] font-bold">
                {userData.upgrades.engine + userData.upgrades.grip + userData.upgrades.suspension + userData.upgrades.fuelTank} / 40
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(['engine', 'grip', 'suspension', 'fuelTank'] as (keyof VehicleUpgrades)[]).map((k) => (
                <div key={k} className="bg-slate-950 p-1.5 rounded-xl text-center border border-slate-800">
                  <div className="text-[8px] uppercase text-slate-400 font-bold truncate">{k}</div>
                  <div className="text-white font-black text-xs">Lv.{userData.upgrades[k]}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full space-y-2.5">
            <button
              onClick={handleStartGame}
              className="w-full py-3.5 rounded-2xl bg-[#70C922] hover:bg-[#5ea81b] text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl transition-transform active:scale-95 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Drive Now</span>
            </button>

            <button
              onClick={() => setGameState('garage')}
              className="w-full py-3 rounded-2xl bg-[#0B3B70] hover:bg-[#082a52] text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer border border-[#70C922]/30"
            >
              <Zap className="w-4 h-4 text-[#70C922]" />
              <span>Upgrade Garage</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. UPGRADE GARAGE SCREEN */}
      {gameState === 'garage' && (
        <div className="w-full flex-1 flex flex-col justify-between p-5 animate-in fade-in overflow-y-auto max-h-[540px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-black text-white">UPGRADE GARAGE</h3>
                <p className="text-xs text-slate-400">Tune your rover to climb steeper hills</p>
              </div>
              <div className="flex items-center gap-1 bg-amber-500/20 px-3 py-1.5 rounded-full border border-amber-500/40 text-amber-300 font-black text-xs">
                <Coins className="w-3.5 h-3.5" />
                <span>{userData.coins.toLocaleString()}</span>
              </div>
            </div>

            {/* Upgrade Cards List */}
            <div className="space-y-2.5 mb-4">
              {[
                { key: 'engine' as const, title: 'Engine Power', desc: 'Increases hill climb acceleration & top speed', icon: Zap },
                { key: 'grip' as const, title: 'Tire Grip', desc: 'Improves traction on steep mountain slopes', icon: Shield },
                { key: 'suspension' as const, title: 'Suspension', desc: 'Dampens rough landing shock & stabilizes pitch', icon: TrendingUp },
                { key: 'fuelTank' as const, title: 'Fuel Tank', desc: 'Expands fuel canister capacity & reduces drain', icon: Fuel },
              ].map((item) => {
                const currentLevel = userData.upgrades[item.key];
                const isMax = currentLevel >= 10;
                const cost = getUpgradeCost(currentLevel);
                const canAfford = userData.coins >= cost && !isMax;
                const IconComp = item.icon;

                return (
                  <div
                    key={item.key}
                    className="p-3 bg-slate-900/80 rounded-2xl border border-slate-800 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#0B3B70] flex items-center justify-center text-[#70C922]">
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-white font-extrabold text-xs flex items-center gap-1.5">
                          <span>{item.title}</span>
                          <span className="text-[10px] text-[#70C922] font-mono">Lv.{currentLevel}/10</span>
                        </div>
                        <div className="text-[10px] text-slate-400">{item.desc}</div>
                        {/* Progress Pips */}
                        <div className="flex gap-1 mt-1.5">
                          {Array.from({ length: 10 }).map((_, i) => (
                            <div
                              key={i}
                              className={`h-1.5 w-3 rounded-full ${
                                i < currentLevel ? 'bg-[#70C922]' : 'bg-slate-800'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      {isMax ? (
                        <div className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-400 font-bold text-xs">
                          MAX
                        </div>
                      ) : (
                        <button
                          onClick={() => handlePurchaseUpgrade(item.key)}
                          disabled={!canAfford}
                          className={`px-3 py-1.5 rounded-xl font-black text-xs flex items-center gap-1 transition-all cursor-pointer ${
                            canAfford
                              ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md active:scale-95'
                              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          }`}
                        >
                          <Coins className="w-3 h-3" />
                          <span>{cost}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <button
              onClick={handleStartGame}
              className="w-full py-3 rounded-2xl bg-[#70C922] hover:bg-[#5ea81b] text-slate-950 font-black text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Test Drive</span>
            </button>
            <button
              onClick={() => setGameState('menu')}
              className="w-full py-2 text-xs text-slate-400 hover:text-white font-semibold cursor-pointer"
            >
              Back to Main Menu
            </button>
          </div>
        </div>
      )}

      {/* 5. ACTIVE DRIVING CANVAS & TOUCH PEDALS */}
      {gameState === 'playing' && (
        <div className="relative w-full flex-1 flex flex-col justify-between overflow-hidden bg-slate-950 min-h-[460px]">
          {/* HTML5 Canvas */}
          <canvas
            ref={canvasRef}
            width={440}
            height={360}
            className="w-full h-[360px] block bg-[#020d1c]"
          />

          {/* Stunt Popups Overlay */}
          <div className="absolute top-4 left-0 right-0 pointer-events-none flex flex-col items-center gap-1 z-30">
            {activeStunts.map((stunt) => (
              <div
                key={stunt.id}
                className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black font-mono text-xs shadow-lg animate-in zoom-in-75 duration-150 flex items-center gap-1"
              >
                <Flame className="w-3.5 h-3.5 fill-current" />
                <span>{stunt.name} +{stunt.points}</span>
              </div>
            ))}
          </div>

          {/* ON-SCREEN TOUCH / CLICK PEDALS */}
          <div className="relative z-20 w-full grid grid-cols-2 gap-3 p-3 bg-gradient-to-t from-[#05234A] to-transparent">
            {/* BRAKE / TILT BACK */}
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                brakePressedRef.current = true;
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                brakePressedRef.current = false;
              }}
              onPointerLeave={() => {
                brakePressedRef.current = false;
              }}
              className="h-16 rounded-2xl bg-gradient-to-b from-rose-900/80 to-slate-900/90 border-2 border-rose-600/60 active:scale-95 active:bg-rose-600/40 flex flex-col items-center justify-center transition-transform cursor-pointer shadow-lg select-none touch-none"
            >
              <span className="text-white font-black text-sm uppercase tracking-wider">
                BRAKE / TILT
              </span>
              <span className="text-[9px] text-rose-300 font-mono font-semibold">
                [LEFT / A]
              </span>
            </button>

            {/* GAS / ACCELERATE */}
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                gasPressedRef.current = true;
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                gasPressedRef.current = false;
              }}
              onPointerLeave={() => {
                gasPressedRef.current = false;
              }}
              className="h-16 rounded-2xl bg-gradient-to-b from-emerald-900/80 to-slate-900/90 border-2 border-[#70C922] active:scale-95 active:bg-[#70C922]/40 flex flex-col items-center justify-center transition-transform cursor-pointer shadow-lg select-none touch-none"
            >
              <span className="text-white font-black text-sm uppercase tracking-wider">
                GAS / ACCEL
              </span>
              <span className="text-[9px] text-emerald-300 font-mono font-semibold">
                [RIGHT / D]
              </span>
            </button>
          </div>
        </div>
      )}

      {/* 6. GAME OVER / RESULTS MODAL */}
      {gameState === 'game_over' && (
        <div className="absolute inset-0 z-40 bg-gradient-to-b from-[#0B3B70] via-[#05234A] to-[#020d1c] flex flex-col items-center justify-center p-6 text-center animate-in zoom-in-95">
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2 border bg-rose-500/20 border-rose-500/50 text-rose-400">
            <AlertCircle className="w-4 h-4" />
            <span>{crashReason === 'flipped' ? 'Vehicle Flipped Over!' : 'Out of Fuel!'}</span>
          </div>

          {currentDistance >= userData.bestDistance && currentDistance > 0 && (
            <div className="mb-2 px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-500/50 text-amber-300 font-black text-xs flex items-center gap-1.5 animate-pulse">
              <Award className="w-3.5 h-3.5" />
              <span>NEW DISTANCE RECORD!</span>
            </div>
          )}

          {/* Distance */}
          <div className="text-4xl sm:text-5xl font-black text-white font-mono tracking-tight mb-1">
            {currentDistance}m
          </div>
          <div className="text-xs text-slate-300 uppercase tracking-widest font-semibold mb-4">
            Distance Traveled
          </div>

          {/* Breakdown Matrix */}
          <div className="w-full max-w-xs grid grid-cols-2 gap-2 mb-4 text-left">
            <div className="bg-slate-900/80 rounded-2xl p-2.5 border border-slate-800">
              <div className="text-[9px] text-amber-400 uppercase font-bold flex items-center gap-1">
                <Coins className="w-3 h-3" />
                <span>Coins Collected</span>
              </div>
              <div className="text-amber-300 font-black font-mono text-base">+{currentCoins}</div>
            </div>

            <div className="bg-slate-900/80 rounded-2xl p-2.5 border border-slate-800">
              <div className="text-[9px] text-[#70C922] uppercase font-bold flex items-center gap-1">
                <Flame className="w-3 h-3" />
                <span>Stunt Points</span>
              </div>
              <div className="text-[#70C922] font-black font-mono text-base">+{stuntScore}</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="w-full max-w-xs space-y-2">
            <button
              onClick={handleStartGame}
              className="w-full py-3.5 rounded-2xl bg-[#70C922] hover:bg-[#5ea81b] text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-xl transition-transform active:scale-95 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Drive Again</span>
            </button>

            <button
              onClick={() => setGameState('garage')}
              className="w-full py-2.5 rounded-2xl bg-[#0B3B70] hover:bg-[#082a52] text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer border border-[#70C922]/30"
            >
              <Zap className="w-3.5 h-3.5 text-[#70C922]" />
              <span>Upgrade Garage ({userData.coins} Coins)</span>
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
