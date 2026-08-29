/**
 * Candy Blast - Types & Interfaces
 * 8x8 Grid Match-3 Data Models, Piece Definitions, and Special Combos
 */

export type CandyType = 
  | 'red-jelly'       // 1. Red Jelly
  | 'blue-gem'        // 2. Blue Gem
  | 'yellow-hexagon'  // 3. Yellow Hexagon
  | 'orange-sphere'   // 4. Orange Sphere
  | 'purple-candy'    // 5. Purple Candy
  | 'green-crystal';  // 6. Green Crystal

export type SpecialType = 
  | 'none'
  | 'line-horizontal'  // 4-match horizontal (clears entire row)
  | 'line-vertical'    // 4-match vertical (clears entire column)
  | 'area-bomb'        // L or T shape (3x3 explosive blast)
  | 'color-bomb';      // 5-match (destroys all candies of matched/swapped color)

export interface CandyPiece {
  id: string;
  type: CandyType;
  special: SpecialType;
  row: number;
  col: number;
  isMatched?: boolean;
  isNew?: boolean;
  isSelected?: boolean;
  isSwapping?: boolean;
  isClearing?: boolean;
  isSpecialTriggered?: boolean;
  fallOffset?: number; // Number of rows falling for smooth animation
}

export interface Position {
  row: number;
  col: number;
}

export interface MatchGroup {
  type: CandyType | 'color-bomb';
  positions: Position[];
  isLineHorizontal?: boolean;
  isLineVertical?: boolean;
  isAreaBomb?: boolean;
  isColorBomb?: boolean;
  specialSpawnPos?: Position;
  specialTypeToSpawn?: SpecialType;
}

export interface FloatingScore {
  id: string;
  points: number;
  x: number;
  y: number;
  isCombo?: boolean;
  label?: string;
}

export interface BlastEffect {
  id: string;
  type: 'line-h' | 'line-v' | 'bomb-3x3' | 'color-rainbow';
  row?: number;
  col?: number;
}
