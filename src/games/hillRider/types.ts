/**
 * Hill Rider - Types and Interfaces
 */

export interface VehicleUpgrades {
  engine: number; // 1 to 10
  grip: number; // 1 to 10
  suspension: number; // 1 to 10
  fuelTank: number; // 1 to 10
}

export interface HillRiderStorage {
  coins: number;
  bestDistance: number;
  highScore: number;
  upgrades: VehicleUpgrades;
  totalRuns: number;
}

export interface Collectible {
  id: string;
  type: 'coin' | 'coin_large' | 'fuel';
  x: number;
  y: number;
  collected: boolean;
  value: number; // score/fuel amount
}

export interface StuntEvent {
  id: string;
  name: string;
  points: number;
  createdAt: number;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

export interface VehicleState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number; // radians
  angularVelocity: number; // rad/s
  rearWheelY: number;
  frontWheelY: number;
  rearWheelGrounded: boolean;
  frontWheelGrounded: boolean;
  fuel: number; // 0 to 100
  maxFuel: number;
  distance: number; // meters traveled
  coinsCollected: number;
  airTimeMs: number;
  rotationAccumulator: number;
  isCrashed: boolean;
  crashReason: 'flipped' | 'out_of_fuel' | null;
}
