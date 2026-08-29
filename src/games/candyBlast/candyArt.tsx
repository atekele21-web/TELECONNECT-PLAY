/**
 * Candy Blast - Original 6 Candy Vector Graphics & Special Effect Shaders
 * Commercial Mobile-Game Quality Vector Artworks with Dimensional Shading,
 * Specular Shines, Gloss Highlights, Edge Polishing & Contact Shadows.
 */

import React from 'react';
import { CandyType, SpecialType } from './types';

interface CandyGraphicProps {
  type: CandyType;
  special?: SpecialType;
  size?: number;
  isSelected?: boolean;
  isMatched?: boolean;
  isClearing?: boolean;
  className?: string;
}

export const CandyGraphic: React.FC<CandyGraphicProps> = ({
  type,
  special = 'none',
  size = 48,
  isSelected = false,
  isMatched = false,
  isClearing = false,
  className = '',
}) => {
  return (
    <div
      className={`relative flex items-center justify-center select-none transition-all duration-200 ${
        isClearing
          ? 'scale-0 opacity-0 rotate-12 transition-transform duration-200 ease-in'
          : isMatched
          ? 'scale-115 brightness-125 transition-transform duration-150'
          : isSelected
          ? 'scale-110 animate-pulse drop-shadow-[0_0_10px_rgba(255,255,255,0.9)]'
          : 'hover:scale-105 active:scale-95'
      } ${className}`}
      style={{ width: `${size}px`, height: `${size}px` }}
    >
      {/* 1. Base Candy SVG Shader */}
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)] overflow-visible"
      >
        <defs>
          {/* 1. RED JELLY GRADIENTS */}
          <radialGradient id="redJellyGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ff7b90" />
            <stop offset="35%" stopColor="#f43f5e" />
            <stop offset="75%" stopColor="#be123c" />
            <stop offset="100%" stopColor="#881337" />
          </radialGradient>
          <linearGradient id="redJellyRim" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffe4e6" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#9f1239" stopOpacity="0.4" />
          </linearGradient>

          {/* 2. BLUE GEM GRADIENTS */}
          <linearGradient id="blueGemFacetTop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#bae6fd" />
            <stop offset="40%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <linearGradient id="blueGemFacetBottom" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="70%" stopColor="#0369a1" />
            <stop offset="100%" stopColor="#082f49" />
          </linearGradient>
          <linearGradient id="blueGemTable" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e0f2fe" />
            <stop offset="100%" stopColor="#7dd3fc" />
          </linearGradient>

          {/* 3. YELLOW HEXAGON GRADIENTS */}
          <radialGradient id="yellowHexGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="40%" stopColor="#eab308" />
            <stop offset="80%" stopColor="#ca8a04" />
            <stop offset="100%" stopColor="#713f12" />
          </radialGradient>
          <linearGradient id="yellowHexRim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="100%" stopColor="#a16207" />
          </linearGradient>

          {/* 4. ORANGE SPHERE GRADIENTS */}
          <radialGradient id="orangeSphereGrad" cx="32%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#ffedd5" />
            <stop offset="25%" stopColor="#fb923c" />
            <stop offset="65%" stopColor="#ea580c" />
            <stop offset="90%" stopColor="#c2410c" />
            <stop offset="100%" stopColor="#7c2d12" />
          </radialGradient>

          {/* 5. PURPLE CANDY GRADIENTS */}
          <radialGradient id="purpleCandyGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#f5d0fe" />
            <stop offset="35%" stopColor="#c084fc" />
            <stop offset="75%" stopColor="#9333ea" />
            <stop offset="100%" stopColor="#581c87" />
          </radialGradient>
          <linearGradient id="purpleSwirlRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fae8ff" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#e879f9" stopOpacity="0.3" />
          </linearGradient>

          {/* 6. GREEN CRYSTAL GRADIENTS */}
          <linearGradient id="greenCrystalGradL" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#a7f3d0" />
            <stop offset="40%" stopColor="#10b981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
          <linearGradient id="greenCrystalGradR" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="50%" stopColor="#059669" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>

          {/* 7. RAINBOW COLOR BOMB GRADIENT */}
          <radialGradient id="rainbowBombGrad" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="25%" stopColor="#f472b6" />
            <stop offset="50%" stopColor="#a855f7" />
            <stop offset="75%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#22c55e" />
          </radialGradient>
        </defs>

        {/* 1. RED JELLY: Plump Translucent Gumdrop with Specular Dome Highlight */}
        {type === 'red-jelly' && (
          <g>
            {/* Base Drop Shadow within SVG */}
            <ellipse cx="50" cy="86" rx="34" ry="8" fill="#000" opacity="0.25" />
            {/* Jelly Body */}
            <path
              d="M 50 14 C 74 14, 88 40, 88 68 C 88 84, 72 88, 50 88 C 28 88, 12 84, 12 68 C 12 40, 26 14, 50 14 Z"
              fill="url(#redJellyGrad)"
              stroke="url(#redJellyRim)"
              strokeWidth="2.5"
            />
            {/* Inner Refraction Glow */}
            <path
              d="M 24 70 C 32 82, 68 82, 76 70"
              fill="none"
              stroke="#fda4af"
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.6"
            />
            {/* Primary Curved Specular Highlight */}
            <ellipse cx="40" cy="32" rx="14" ry="7" transform="rotate(-30 40 32)" fill="white" opacity="0.75" />
            {/* Secondary Glint */}
            <circle cx="64" cy="46" r="3.5" fill="white" opacity="0.6" />
          </g>
        )}

        {/* 2. BLUE GEM: Faceted Brilliant Cut Sapphire */}
        {type === 'blue-gem' && (
          <g>
            <ellipse cx="50" cy="88" rx="32" ry="7" fill="#000" opacity="0.25" />
            {/* Lower Pavillion */}
            <polygon points="50,90 14,38 86,38" fill="url(#blueGemFacetBottom)" stroke="#38bdf8" strokeWidth="1.5" />
            {/* Upper Crown Facets */}
            <polygon points="14,38 30,14 50,38" fill="url(#blueGemFacetTop)" stroke="#7dd3fc" strokeWidth="1.5" />
            <polygon points="86,38 70,14 50,38" fill="url(#blueGemFacetBottom)" stroke="#7dd3fc" strokeWidth="1.5" />
            <polygon points="30,14 70,14 50,38" fill="url(#blueGemTable)" stroke="#bae6fd" strokeWidth="1.5" />
            {/* Lower Facet Cuts */}
            <polygon points="14,38 50,38 50,90" fill="#0369a1" opacity="0.4" />
            <polygon points="86,38 50,38 50,90" fill="#0c4a6e" opacity="0.3" />
            {/* Specular Table Glint */}
            <polygon points="38,18 52,18 45,28 32,28" fill="white" opacity="0.75" />
            <circle cx="50" cy="38" r="3" fill="white" opacity="0.85" />
          </g>
        )}

        {/* 3. YELLOW HEXAGON: Dimensional Beveled Honeycomb Bonbon */}
        {type === 'yellow-hexagon' && (
          <g>
            <ellipse cx="50" cy="88" rx="34" ry="8" fill="#000" opacity="0.25" />
            {/* Outer Hexagon */}
            <polygon
              points="50,10 86,30 86,70 50,90 14,70 14,30"
              fill="url(#yellowHexGrad)"
              stroke="url(#yellowHexRim)"
              strokeWidth="2.5"
            />
            {/* Beveled Facet Triangles */}
            <polygon points="50,10 86,30 50,50" fill="#fef08a" opacity="0.35" />
            <polygon points="86,30 86,70 50,50" fill="#ca8a04" opacity="0.4" />
            <polygon points="86,70 50,90 50,50" fill="#854d0e" opacity="0.5" />
            <polygon points="50,90 14,70 50,50" fill="#a16207" opacity="0.4" />
            <polygon points="14,70 14,30 50,50" fill="#eab308" opacity="0.3" />
            <polygon points="14,30 50,10 50,50" fill="#fef9c3" opacity="0.6" />
            {/* Inner Inset Hexagon */}
            <polygon
              points="50,22 76,37 76,63 50,78 24,63 24,37"
              fill="url(#yellowHexGrad)"
              stroke="#fef08a"
              strokeWidth="1.5"
            />
            {/* Highlight Crescent */}
            <ellipse cx="38" cy="32" rx="10" ry="5" transform="rotate(-25 38 32)" fill="white" opacity="0.8" />
          </g>
        )}

        {/* 4. ORANGE SPHERE: 3D Glossy Citrus Sphere */}
        {type === 'orange-sphere' && (
          <g>
            <ellipse cx="50" cy="88" rx="32" ry="7" fill="#000" opacity="0.25" />
            {/* Main Ball */}
            <circle
              cx="50"
              cy="50"
              r="38"
              fill="url(#orangeSphereGrad)"
              stroke="#ffedd5"
              strokeWidth="2"
            />
            {/* Equatorial Accent Ring */}
            <ellipse
              cx="50"
              cy="50"
              rx="34"
              ry="12"
              fill="none"
              stroke="#fed7aa"
              strokeWidth="2.5"
              strokeDasharray="8 5"
              opacity="0.6"
              transform="rotate(-18 50 50)"
            />
            {/* 3D Top Highlight Arc */}
            <ellipse cx="38" cy="32" rx="12" ry="6" transform="rotate(-30 38 32)" fill="white" opacity="0.8" />
            <circle cx="56" cy="24" r="3.5" fill="white" opacity="0.65" />
          </g>
        )}

        {/* 5. PURPLE CANDY: Wrapped Swirl Bonbon Lozenge */}
        {type === 'purple-candy' && (
          <g>
            <ellipse cx="50" cy="88" rx="34" ry="7" fill="#000" opacity="0.25" />
            {/* Pill Body */}
            <rect
              x="16"
              y="22"
              width="68"
              height="56"
              rx="28"
              fill="url(#purpleCandyGrad)"
              stroke="#f3e8ff"
              strokeWidth="2.5"
            />
            {/* S-Swirl Sugar Ribbon */}
            <path
              d="M 26 50 C 40 30, 60 70, 74 50"
              fill="none"
              stroke="url(#purpleSwirlRibbon)"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Gloss Highlight */}
            <ellipse cx="40" cy="32" rx="14" ry="5" transform="rotate(-15 40 32)" fill="white" opacity="0.75" />
            <circle cx="68" cy="40" r="3.5" fill="white" opacity="0.6" />
          </g>
        )}

        {/* 6. GREEN CRYSTAL: Faceted Octahedron Emerald Crystal */}
        {type === 'green-crystal' && (
          <g>
            <ellipse cx="50" cy="88" rx="30" ry="7" fill="#000" opacity="0.25" />
            {/* Left Facet */}
            <polygon points="50,10 14,50 50,90" fill="url(#greenCrystalGradL)" stroke="#a7f3d0" strokeWidth="1.5" />
            {/* Right Facet */}
            <polygon points="50,10 86,50 50,90" fill="url(#greenCrystalGradR)" stroke="#6ee7b7" strokeWidth="1.5" />
            {/* Horizontal Center Ridge */}
            <line x1="14" y1="50" x2="86" y2="50" stroke="#d1fae5" strokeWidth="2" opacity="0.8" />
            {/* Vertical Center Spine */}
            <line x1="50" y1="10" x2="50" y2="90" stroke="#ecfdf5" strokeWidth="2.5" />
            {/* Star Sparkle In Core */}
            <polygon points="50,38 53,47 62,50 53,53 50,62 47,53 38,50 47,47" fill="white" opacity="0.8" />
            {/* Top Gloss Glint */}
            <ellipse cx="42" cy="28" rx="6" ry="3" transform="rotate(-30 42 28)" fill="white" opacity="0.85" />
          </g>
        )}

        {/* =========================================================
            SPECIAL PIECE OVERLAYS & POWERUP EFFECTS
           ========================================================= */}

        {/* A. 4-MATCH HORIZONTAL LINE CLEAR */}
        {special === 'line-horizontal' && (
          <g className="animate-pulse">
            <line x1="6" y1="44" x2="94" y2="44" stroke="white" strokeWidth="4" strokeLinecap="round" />
            <line x1="6" y1="56" x2="94" y2="56" stroke="white" strokeWidth="4" strokeLinecap="round" />
            <circle cx="50" cy="50" r="9" fill="white" stroke="#facc15" strokeWidth="2" />
          </g>
        )}

        {/* B. 4-MATCH VERTICAL LINE CLEAR */}
        {special === 'line-vertical' && (
          <g className="animate-pulse">
            <line x1="44" y1="6" x2="44" y2="94" stroke="white" strokeWidth="4" strokeLinecap="round" />
            <line x1="56" y1="6" x2="56" y2="94" stroke="white" strokeWidth="4" strokeLinecap="round" />
            <circle cx="50" cy="50" r="9" fill="white" stroke="#facc15" strokeWidth="2" />
          </g>
        )}

        {/* C. L/T-MATCH AREA BOMB (Wrapped Explosive Core) */}
        {special === 'area-bomb' && (
          <g>
            <rect
              x="20"
              y="20"
              width="60"
              height="60"
              rx="14"
              fill="none"
              stroke="#fef08a"
              strokeWidth="3.5"
              strokeDasharray="6 3"
              className="animate-spin origin-center"
            />
            <path d="M 50 12 L 50 88 M 12 50 L 88 50" stroke="#fde047" strokeWidth="3" opacity="0.9" />
            <circle cx="50" cy="50" r="11" fill="#facc15" stroke="white" strokeWidth="2.5" />
            <path d="M 45 45 L 55 55 M 55 45 L 45 55" stroke="#713f12" strokeWidth="2" />
          </g>
        )}

        {/* D. 5-MATCH COLOR BOMB (Rainbow Prismatic Core) */}
        {special === 'color-bomb' && (
          <g>
            <circle cx="50" cy="50" r="40" fill="url(#rainbowBombGrad)" stroke="white" strokeWidth="3.5" />
            {/* Prismatic Star Burst */}
            <path
              d="M 50 16 Q 50 50 84 50 Q 50 50 50 84 Q 50 50 16 50 Q 50 50 50 16 Z"
              fill="white"
              opacity="0.9"
            />
            <circle cx="50" cy="50" r="8" fill="#facc15" stroke="white" strokeWidth="1.5" />
          </g>
        )}
      </svg>
    </div>
  );
};
