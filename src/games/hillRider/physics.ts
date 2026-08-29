/**
 * Hill Rider - Procedural Terrain & 2D Vehicle Physics Engine
 */

import { VehicleUpgrades, Collectible } from './types';

export const CHASSIS_HALF_WIDTH = 26;
export const WHEEL_RADIUS = 13;
export const GRAVITY = 0.42;

/**
 * Continuous Smooth Terrain Function
 * Generates natural undulating highland hills, ridges, and valleys.
 */
export function getTerrainHeight(x: number): number {
  if (x < 0) return 360;

  // Gentle flat runway at start (0 - 80px)
  if (x < 80) {
    return 360;
  }

  // Harmonic combination of undulating highland waves
  const wave1 = Math.sin(x * 0.0035) * 60;
  const wave2 = Math.sin(x * 0.008) * 35;
  const wave3 = Math.cos(x * 0.0018) * 90;
  const wave4 = Math.sin(x * 0.02) * 12;

  // Gradual elevation climb over distance
  const baseSlope = Math.sin(x * 0.0006) * 40;

  return 360 + wave1 + wave2 + wave3 + wave4 + baseSlope;
}

/**
 * Numeric derivative to compute terrain slope angle in radians
 */
export function getTerrainSlope(x: number): number {
  const delta = 2;
  const h1 = getTerrainHeight(x - delta);
  const h2 = getTerrainHeight(x + delta);
  return Math.atan2(h2 - h1, delta * 2);
}

/**
 * Generate Collectibles (Coins & Fuel Cans) along the track
 */
export function generateTrackCollectibles(maxDistance: number = 8000): Collectible[] {
  const items: Collectible[] = [];

  let nextFuelDistance = 450; // First fuel at ~450px
  let currentX = 250;

  while (currentX < maxDistance) {
    // Generate fuel canister every 350 - 550 px
    if (currentX >= nextFuelDistance) {
      const terrainY = getTerrainHeight(currentX);
      items.push({
        id: `fuel_${currentX}`,
        type: 'fuel',
        x: currentX,
        y: terrainY - 30,
        collected: false,
        value: 100, // full fuel refill
      });
      nextFuelDistance = currentX + 480 + Math.random() * 120;
      currentX += 80;
      continue;
    }

    // Generate cluster of 3 to 5 coins matching terrain curves
    const coinCount = Math.floor(Math.random() * 3) + 3;
    for (let c = 0; c < coinCount; c++) {
      const cx = currentX + c * 32;
      const cy = getTerrainHeight(cx) - 28 - Math.sin((c / (coinCount - 1)) * Math.PI) * 18;
      items.push({
        id: `coin_${cx}_${c}`,
        type: c === Math.floor(coinCount / 2) ? 'coin_large' : 'coin',
        x: cx,
        y: cy,
        collected: false,
        value: c === Math.floor(coinCount / 2) ? 25 : 10,
      });
    }

    currentX += coinCount * 32 + 100 + Math.random() * 90;
  }

  return items;
}

/**
 * Calculate Upgrade Multipliers
 */
export function getUpgradeMultipliers(upgrades: VehicleUpgrades) {
  return {
    enginePower: 0.38 + (upgrades.engine - 1) * 0.065,
    topSpeed: 14 + (upgrades.engine - 1) * 1.8,
    gripFactor: 0.82 + (upgrades.grip - 1) * 0.08,
    suspensionStiffness: 0.35 + (upgrades.suspension - 1) * 0.07,
    fuelCapacity: 100 + (upgrades.fuelTank - 1) * 20,
    fuelDrainRate: 0.048 * (10 / (9 + upgrades.fuelTank)),
  };
}

/**
 * Upgrade Cost Calculator
 */
export function getUpgradeCost(currentLevel: number): number {
  if (currentLevel >= 10) return 0;
  // Tiered upgrade pricing (50 -> 120 -> 220 -> 360 ...)
  return Math.round(50 * Math.pow(1.32, currentLevel - 1));
}
