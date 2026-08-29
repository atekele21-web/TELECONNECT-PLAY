/**
 * Archery Strike - Types and Interfaces
 */

export type RingType = 'BULLSEYE' | 'GOLD' | 'RED' | 'BLUE' | 'BLACK' | 'WHITE' | 'MISS';

export interface ShotResult {
  arrowNumber: number; // 1 to 10
  distanceMeters: number;
  windSpeed: number; // m/s (-5 to +5)
  windAngle: number; // radians
  ring: RingType;
  score: number;
  hitX: number; // normalized target offset (-1 to 1)
  hitY: number;
  timestamp: number;
}

export interface ArrowFlight {
  active: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  currentZ: number; // 0 = at bow, 1 = at target
  vx: number;
  vy: number;
  vz: number;
  angle: number;
  progress: number; // 0.0 to 1.0
  trail: { x: number; y: number; z: number; alpha: number }[];
}

export interface WindCondition {
  speed: number; // m/s (e.g. 1.2 to 6.5)
  directionDegrees: number; // 0 to 360
  label: string;
}

export interface TargetState {
  distanceMeters: number;
  radiusPx: number;
  offsetX: number;
  offsetY: number;
  moveSpeed: number;
  movePhase: number;
}
