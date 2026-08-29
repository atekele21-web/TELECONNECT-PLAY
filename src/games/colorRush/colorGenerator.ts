/**
 * Color Rush - Procedural Progressive Color Generator
 * 
 * Internal dynamic difficulty scaling (No Easy/Normal/Hard customer UI):
 * - Rounds 1-5: 4 high-contrast cards, 4.0s timer, distinct hues
 * - Rounds 6-12: 4 cards with closer tones, 3.2s timer, slight shade delta
 * - Rounds 13-20: 6 cards with refined Delta-E variance, 2.5s timer
 * - Rounds 21+: 6 cards with micro Delta-E chromatic variance, 1.8s timer
 */

import { ColorItem } from './types';

// Convert HSL (0-360, 0-100, 0-100) to Hex code
export function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0, g = 0, b = 0;
  if (h >= 0 && h < 60) {
    r = c; g = x; b = 0;
  } else if (h >= 60 && h < 120) {
    r = x; g = c; b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0; g = c; b = x;
  } else if (h >= 180 && h < 240) {
    r = 0; g = x; b = c;
  } else if (h >= 240 && h < 300) {
    r = x; g = 0; b = c;
  } else {
    r = c; g = 0; b = x;
  }

  const toHex = (n: number) => {
    const hex = Math.round((n + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// 8 Vivid Palette Anchors
const PALETTES = [
  { name: 'Electric Crimson', hueRange: [345, 10] },
  { name: 'Solar Tangerine', hueRange: [20, 45] },
  { name: 'Golden Honey', hueRange: [48, 65] },
  { name: 'Neon Emerald', hueRange: [120, 160] },
  { name: 'Cyan Azure', hueRange: [175, 200] },
  { name: 'Sapphire Blue', hueRange: [210, 240] },
  { name: 'Royal Amethyst', hueRange: [265, 290] },
  { name: 'Magenta Orchid', hueRange: [300, 335] },
];

/**
 * Returns round time limit in milliseconds scaled progressively by round
 */
export function getProgressiveTimeLimit(round: number): number {
  if (round <= 5) {
    return Math.max(3500, 4200 - (round - 1) * 140);
  } else if (round <= 12) {
    return Math.max(2600, 3400 - (round - 5) * 110);
  } else if (round <= 20) {
    return Math.max(2000, 2600 - (round - 12) * 75);
  } else {
    return Math.max(1500, 2000 - (round - 20) * 40);
  }
}

/**
 * Generates progressive color challenge with 4 to 6 large touch targets
 */
export function generateProgressiveChallenge(round: number): {
  target: ColorItem;
  options: ColorItem[];
  timeLimitMs: number;
} {
  // 1. Pick random base anchor
  const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
  const [minH, maxH] = palette.hueRange;
  const baseHue = minH > maxH 
    ? (Math.random() > 0.5 ? Math.floor(Math.random() * (360 - minH) + minH) : Math.floor(Math.random() * maxH))
    : Math.floor(Math.random() * (maxH - minH) + minH);

  const baseSat = Math.floor(Math.random() * 20 + 80); // 80% - 100% saturation
  const baseLight = Math.floor(Math.random() * 18 + 42); // 42% - 60% lightness

  const targetHex = hslToHex(baseHue, baseSat, baseLight);
  const target: ColorItem = {
    id: `target_${Date.now()}_${Math.random()}`,
    hex: targetHex,
    name: palette.name,
    hsl: [baseHue, baseSat, baseLight],
    isCorrect: true,
  };

  // 2. Determine option count and Delta-E separation
  let optionCount = 4;
  let hueDeltaRange: [number, number] = [40, 75];
  let lightDeltaRange: [number, number] = [18, 30];

  if (round <= 5) {
    // Stage 1: 4 cards, broad hue differences
    optionCount = 4;
    hueDeltaRange = [45, 80];
    lightDeltaRange = [20, 32];
  } else if (round <= 12) {
    // Stage 2: 4 cards, medium hue differences
    optionCount = 4;
    const tighten = (round - 5) * 1.5;
    hueDeltaRange = [Math.max(22, 36 - tighten), Math.max(34, 52 - tighten)];
    lightDeltaRange = [14, 24];
  } else if (round <= 20) {
    // Stage 3: 6 cards, subtle hue differences
    optionCount = 6;
    const tighten = (round - 12) * 1.2;
    hueDeltaRange = [Math.max(14, 24 - tighten), Math.max(20, 32 - tighten)];
    lightDeltaRange = [8, 16];
  } else {
    // Stage 4: 6 cards, ultra-fine chromatic differences
    optionCount = 6;
    const tighten = Math.min((round - 20) * 0.8, 6);
    hueDeltaRange = [Math.max(8, 14 - tighten), Math.max(12, 20 - tighten)];
    lightDeltaRange = [5, 12];
  }

  // 3. Generate distractors
  const distractors: ColorItem[] = [];
  const usedOffsets = new Set<string>();

  for (let i = 0; i < optionCount - 1; i++) {
    let distractorHue = baseHue;
    let distractorSat = baseSat;
    let distractorLight = baseLight;

    const signH = (i % 2 === 0 ? 1 : -1) * (Math.random() > 0.35 ? 1 : -1);
    const signL = (i % 2 === 1 ? 1 : -1);

    const hOffset = Math.floor(Math.random() * (hueDeltaRange[1] - hueDeltaRange[0]) + hueDeltaRange[0]) * signH;
    const lOffset = Math.floor(Math.random() * (lightDeltaRange[1] - lightDeltaRange[0]) + lightDeltaRange[0]) * signL;

    const offsetKey = `${Math.sign(hOffset)}_${Math.round(Math.abs(hOffset) / 8)}_${Math.sign(lOffset)}`;
    if (usedOffsets.has(offsetKey)) {
      distractorHue = (baseHue + hOffset * 1.4 + (i + 1) * 16) % 360;
    } else {
      usedOffsets.add(offsetKey);
      distractorHue = (baseHue + hOffset) % 360;
    }

    distractorLight = Math.max(24, Math.min(78, baseLight + lOffset));
    distractorSat = Math.max(60, Math.min(100, baseSat + (Math.random() * 12 - 6)));

    const distHex = hslToHex(distractorHue, distractorSat, distractorLight);

    distractors.push({
      id: `dist_${i}_${Date.now()}_${Math.random()}`,
      hex: distHex,
      hsl: [distractorHue, distractorSat, distractorLight],
      isCorrect: false,
    });
  }

  // 4. Combine and shuffle options
  const correctOption: ColorItem = {
    ...target,
    id: `correct_${Date.now()}_${Math.random()}`,
  };

  const allOptions = [correctOption, ...distractors];
  for (let i = allOptions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allOptions[i], allOptions[j]] = [allOptions[j], allOptions[i]];
  }

  return {
    target,
    options: allOptions,
    timeLimitMs: getProgressiveTimeLimit(round),
  };
}
