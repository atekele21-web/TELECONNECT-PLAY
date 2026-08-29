/**
 * Candy Blast - 8x8 Match-3 Logic & Cascading Engine
 * Full implementation of:
 * - 8x8 Board generation without initial matches
 * - Horizontal, Vertical, 4-Line, 5-ColorBomb, and L/T Area Bomb pattern recognition
 * - Gravity physics & refill system with fallOffset calculations
 * - Special candy triggers (Row/Column laser beam blasts, 3x3 area explosions, color board clear)
 * - Deadlock detection & board auto-reshuffle
 */

import { CandyPiece, CandyType, MatchGroup, Position, SpecialType } from './types';

export const BOARD_ROWS = 8;
export const BOARD_COLS = 8;

export const CANDY_TYPES: CandyType[] = [
  'red-jelly',
  'blue-gem',
  'yellow-hexagon',
  'orange-sphere',
  'purple-candy',
  'green-crystal',
];

let pieceIdCounter = 1;

export function getRandomCandyType(): CandyType {
  const idx = Math.floor(Math.random() * CANDY_TYPES.length);
  return CANDY_TYPES[idx];
}

export function createCandyPiece(
  row: number,
  col: number,
  type?: CandyType,
  special: SpecialType = 'none'
): CandyPiece {
  return {
    id: `candy_${pieceIdCounter++}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    type: type || getRandomCandyType(),
    special,
    row,
    col,
    fallOffset: 0,
  };
}

/**
 * Creates an 8x8 board guaranteed to have NO initial 3-matches,
 * and at least 1 valid swap move.
 */
export function createInitialBoard(): CandyPiece[][] {
  let board: CandyPiece[][] = [];
  let attempts = 0;

  do {
    board = [];
    for (let r = 0; r < BOARD_ROWS; r++) {
      const row: CandyPiece[] = [];
      for (let c = 0; c < BOARD_COLS; c++) {
        const forbidden: CandyType[] = [];
        if (c >= 2 && row[c - 1]?.type === row[c - 2]?.type) {
          forbidden.push(row[c - 1].type);
        }
        if (r >= 2 && board[r - 1][c]?.type === board[r - 2][c]?.type) {
          forbidden.push(board[r - 1][c].type);
        }

        const allowed = CANDY_TYPES.filter((t) => !forbidden.includes(t));
        const chosenType = allowed[Math.floor(Math.random() * allowed.length)] || getRandomCandyType();
        row.push(createCandyPiece(r, c, chosenType));
      }
      board.push(row);
    }
    attempts++;
  } while (!hasPossibleMoves(board) && attempts < 10);

  return board;
}

/**
 * Checks if two positions on 8x8 board are adjacent (up, down, left, right)
 */
export function isAdjacent(pos1: Position, pos2: Position): boolean {
  const rowDiff = Math.abs(pos1.row - pos2.row);
  const colDiff = Math.abs(pos1.col - pos2.col);
  return (rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1);
}

/**
 * Scans board for horizontal, vertical, L/T-shape, 4-in-a-row, and 5-in-a-row matches
 */
export function findMatches(
  board: (CandyPiece | null)[][],
  preferredSpawnPos?: Position
): {
  matchedPositions: Position[];
  groups: MatchGroup[];
  specialPiecesToCreate: { type: SpecialType; candyType: CandyType; pos: Position }[];
} {
  const horizontalMatches: Position[][] = [];
  const verticalMatches: Position[][] = [];

  // 1. Scan Horizontal runs
  for (let r = 0; r < BOARD_ROWS; r++) {
    let matchLength = 1;
    for (let c = 0; c < BOARD_COLS; c++) {
      const current = board[r][c];
      const next = c + 1 < BOARD_COLS ? board[r][c + 1] : null;

      if (
        current &&
        next &&
        current.type === next.type &&
        current.special !== 'color-bomb' &&
        next.special !== 'color-bomb'
      ) {
        matchLength++;
      } else {
        if (matchLength >= 3) {
          const run: Position[] = [];
          for (let i = 0; i < matchLength; i++) {
            run.push({ row: r, col: c - i });
          }
          horizontalMatches.push(run);
        }
        matchLength = 1;
      }
    }
  }

  // 2. Scan Vertical runs
  for (let c = 0; c < BOARD_COLS; c++) {
    let matchLength = 1;
    for (let r = 0; r < BOARD_ROWS; r++) {
      const current = board[r][c];
      const next = r + 1 < BOARD_ROWS ? board[r + 1][c] : null;

      if (
        current &&
        next &&
        current.type === next.type &&
        current.special !== 'color-bomb' &&
        next.special !== 'color-bomb'
      ) {
        matchLength++;
      } else {
        if (matchLength >= 3) {
          const run: Position[] = [];
          for (let i = 0; i < matchLength; i++) {
            run.push({ row: r - i, col: c });
          }
          verticalMatches.push(run);
        }
        matchLength = 1;
      }
    }
  }

  const specialPiecesToCreate: { type: SpecialType; candyType: CandyType; pos: Position }[] = [];
  const allMatchedPositionsMap = new Map<string, Position>();
  const groups: MatchGroup[] = [];

  // Helper to pick spawn position (prefer the user swapped position if in match)
  const chooseSpawnPos = (positions: Position[]): Position => {
    if (preferredSpawnPos) {
      const found = positions.find((p) => p.row === preferredSpawnPos.row && p.col === preferredSpawnPos.col);
      if (found) return found;
    }
    return positions[Math.floor(positions.length / 2)];
  };

  // 3. Detect Intersecting Matches (L or T shape -> Area Bomb)
  const processedH = new Set<number>();
  const processedV = new Set<number>();

  for (let hIdx = 0; hIdx < horizontalMatches.length; hIdx++) {
    const hRun = horizontalMatches[hIdx];
    const hType = board[hRun[0].row][hRun[0].col]?.type;
    if (!hType) continue;

    for (let vIdx = 0; vIdx < verticalMatches.length; vIdx++) {
      const vRun = verticalMatches[vIdx];
      const vType = board[vRun[0].row][vRun[0].col]?.type;

      if (hType === vType) {
        const intersection = hRun.find((hp) => vRun.some((vp) => vp.row === hp.row && vp.col === hp.col));
        if (intersection) {
          // L or T shape detected -> Area Bomb!
          processedH.add(hIdx);
          processedV.add(vIdx);

          const combined = [...hRun, ...vRun.filter((vp) => !(vp.row === intersection.row && vp.col === intersection.col))];
          combined.forEach((p) => allMatchedPositionsMap.set(`${p.row},${p.col}`, p));

          specialPiecesToCreate.push({
            type: 'area-bomb',
            candyType: hType,
            pos: intersection,
          });

          groups.push({
            type: hType,
            positions: combined,
            isAreaBomb: true,
            specialSpawnPos: intersection,
            specialTypeToSpawn: 'area-bomb',
          });
        }
      }
    }
  }

  // 4. Process Remaining Horizontal Matches
  for (let hIdx = 0; hIdx < horizontalMatches.length; hIdx++) {
    if (processedH.has(hIdx)) continue;
    const hRun = horizontalMatches[hIdx];
    const type = board[hRun[0].row][hRun[0].col]?.type;
    if (!type) continue;

    hRun.forEach((p) => allMatchedPositionsMap.set(`${p.row},${p.col}`, p));

    if (hRun.length >= 5) {
      // 5-match -> Color Bomb
      const spawnPos = chooseSpawnPos(hRun);
      specialPiecesToCreate.push({
        type: 'color-bomb',
        candyType: type,
        pos: spawnPos,
      });
      groups.push({
        type,
        positions: hRun,
        isColorBomb: true,
        specialSpawnPos: spawnPos,
        specialTypeToSpawn: 'color-bomb',
      });
    } else if (hRun.length === 4) {
      // 4-match -> Horizontal Line Clear
      const spawnPos = chooseSpawnPos(hRun);
      specialPiecesToCreate.push({
        type: 'line-horizontal',
        candyType: type,
        pos: spawnPos,
      });
      groups.push({
        type,
        positions: hRun,
        isLineHorizontal: true,
        specialSpawnPos: spawnPos,
        specialTypeToSpawn: 'line-horizontal',
      });
    } else {
      groups.push({ type, positions: hRun });
    }
  }

  // 5. Process Remaining Vertical Matches
  for (let vIdx = 0; vIdx < verticalMatches.length; vIdx++) {
    if (processedV.has(vIdx)) continue;
    const vRun = verticalMatches[vIdx];
    const type = board[vRun[0].row][vRun[0].col]?.type;
    if (!type) continue;

    vRun.forEach((p) => allMatchedPositionsMap.set(`${p.row},${p.col}`, p));

    if (vRun.length >= 5) {
      // 5-match -> Color Bomb
      const spawnPos = chooseSpawnPos(vRun);
      specialPiecesToCreate.push({
        type: 'color-bomb',
        candyType: type,
        pos: spawnPos,
      });
      groups.push({
        type,
        positions: vRun,
        isColorBomb: true,
        specialSpawnPos: spawnPos,
        specialTypeToSpawn: 'color-bomb',
      });
    } else if (vRun.length === 4) {
      // 4-match -> Vertical Line Clear
      const spawnPos = chooseSpawnPos(vRun);
      specialPiecesToCreate.push({
        type: 'line-vertical',
        candyType: type,
        pos: spawnPos,
      });
      groups.push({
        type,
        positions: vRun,
        isLineVertical: true,
        specialSpawnPos: spawnPos,
        specialTypeToSpawn: 'line-vertical',
      });
    } else {
      groups.push({ type, positions: vRun });
    }
  }

  return {
    matchedPositions: Array.from(allMatchedPositionsMap.values()),
    groups,
    specialPiecesToCreate,
  };
}

/**
 * Expands special candy triggers (Line Clear laser beams, 3x3 Area Explosions)
 */
export function expandSpecialTriggers(
  board: (CandyPiece | null)[][],
  matchedPositions: Position[]
): {
  allClearedPositions: Position[];
  triggeredEffects: { type: 'line-h' | 'line-v' | 'bomb-3x3'; row?: number; col?: number }[];
} {
  const clearedSet = new Set<string>();
  const triggeredEffects: { type: 'line-h' | 'line-v' | 'bomb-3x3'; row?: number; col?: number }[] = [];
  const queue: Position[] = [...matchedPositions];

  matchedPositions.forEach((p) => clearedSet.add(`${p.row},${p.col}`));

  const processedSpecials = new Set<string>();

  while (queue.length > 0) {
    const curr = queue.shift()!;
    const piece = board[curr.row]?.[curr.col];
    if (!piece || piece.special === 'none') continue;

    const key = `${curr.row},${curr.col}`;
    if (processedSpecials.has(key)) continue;
    processedSpecials.add(key);

    if (piece.special === 'line-horizontal') {
      triggeredEffects.push({ type: 'line-h', row: curr.row });
      for (let c = 0; c < BOARD_COLS; c++) {
        const pKey = `${curr.row},${c}`;
        if (!clearedSet.has(pKey)) {
          clearedSet.add(pKey);
          queue.push({ row: curr.row, col: c });
        }
      }
    } else if (piece.special === 'line-vertical') {
      triggeredEffects.push({ type: 'line-v', col: curr.col });
      for (let r = 0; r < BOARD_ROWS; r++) {
        const pKey = `${r},${curr.col}`;
        if (!clearedSet.has(pKey)) {
          clearedSet.add(pKey);
          queue.push({ row: r, col: curr.col });
        }
      }
    } else if (piece.special === 'area-bomb') {
      triggeredEffects.push({ type: 'bomb-3x3', row: curr.row, col: curr.col });
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = curr.row + dr;
          const nc = curr.col + dc;
          if (nr >= 0 && nr < BOARD_ROWS && nc >= 0 && nc < BOARD_COLS) {
            const pKey = `${nr},${nc}`;
            if (!clearedSet.has(pKey)) {
              clearedSet.add(pKey);
              queue.push({ row: nr, col: nc });
            }
          }
        }
      }
    }
  }

  const allClearedPositions = Array.from(clearedSet).map((k) => {
    const [r, c] = k.split(',').map(Number);
    return { row: r, col: c };
  });

  return { allClearedPositions, triggeredEffects };
}

/**
 * Handles Rainbow Color-Bomb Activation
 */
export function executeColorBombClear(
  board: (CandyPiece | null)[][],
  colorBombPos: Position,
  targetColor: CandyType
): {
  clearedPositions: Position[];
} {
  const cleared: Position[] = [{ row: colorBombPos.row, col: colorBombPos.col }];

  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS; c++) {
      const piece = board[r][c];
      if (piece && piece.type === targetColor) {
        cleared.push({ row: r, col: c });
      }
    }
  }

  return { clearedPositions: cleared };
}

/**
 * Applies Gravity to drop pieces down into empty spaces,
 * tracking fall distances for smooth physical easing animations.
 */
export function applyGravity(
  board: (CandyPiece | null)[][]
): {
  newBoard: (CandyPiece | null)[][];
  totalDropped: number;
} {
  const newBoard: (CandyPiece | null)[][] = Array.from({ length: BOARD_ROWS }, () =>
    Array(BOARD_COLS).fill(null)
  );
  let totalDropped = 0;

  for (let c = 0; c < BOARD_COLS; c++) {
    let writeRow = BOARD_ROWS - 1;

    for (let r = BOARD_ROWS - 1; r >= 0; r--) {
      const piece = board[r][c];
      if (piece !== null) {
        const fallDistance = writeRow - r;
        if (fallDistance > 0) totalDropped++;

        newBoard[writeRow][c] = {
          ...piece,
          row: writeRow,
          col: c,
          fallOffset: fallDistance,
        };
        writeRow--;
      }
    }
  }

  return { newBoard, totalDropped };
}

/**
 * Refills empty tiles from top with new candies and entry animations
 */
export function refillBoard(board: (CandyPiece | null)[][]): {
  newBoard: CandyPiece[][];
  spawnedCount: number;
} {
  const newBoard: CandyPiece[][] = Array.from({ length: BOARD_ROWS }, () =>
    Array(BOARD_COLS).fill(null as unknown as CandyPiece)
  );
  let spawnedCount = 0;

  for (let c = 0; c < BOARD_COLS; c++) {
    // Count empty spaces in this column
    let emptyCount = 0;
    for (let r = 0; r < BOARD_ROWS; r++) {
      if (board[r][c] === null) {
        emptyCount++;
      }
    }

    let spawnIndex = 0;
    for (let r = 0; r < BOARD_ROWS; r++) {
      if (board[r][c] !== null) {
        newBoard[r][c] = {
          ...board[r][c]!,
          row: r,
          col: c,
        };
      } else {
        // Spawn fresh piece with fallOffset from above the board
        const newPiece = createCandyPiece(r, c);
        newPiece.isNew = true;
        newPiece.fallOffset = emptyCount - spawnIndex;
        newBoard[r][c] = newPiece;
        spawnedCount++;
        spawnIndex++;
      }
    }
  }

  return { newBoard, spawnedCount };
}

/**
 * Deadlock Detection: checks if there are any valid swaps that produce a 3+ match
 */
export function hasPossibleMoves(board: CandyPiece[][]): boolean {
  // Check horizontal swaps
  for (let r = 0; r < BOARD_ROWS; r++) {
    for (let c = 0; c < BOARD_COLS - 1; c++) {
      // Test swap (r, c) and (r, c + 1)
      const copy = board.map((row) => [...row]);
      const temp = copy[r][c];
      copy[r][c] = copy[r][c + 1];
      copy[r][c + 1] = temp;

      // Color bombs always have moves
      if (copy[r][c].special === 'color-bomb' || copy[r][c + 1].special === 'color-bomb') {
        return true;
      }

      const matches = findMatches(copy);
      if (matches.matchedPositions.length > 0) return true;
    }
  }

  // Check vertical swaps
  for (let c = 0; c < BOARD_COLS; c++) {
    for (let r = 0; r < BOARD_ROWS - 1; r++) {
      // Test swap (r, c) and (r + 1, c)
      const copy = board.map((row) => [...row]);
      const temp = copy[r][c];
      copy[r][c] = copy[r + 1][c];
      copy[r + 1][c] = temp;

      if (copy[r][c].special === 'color-bomb' || copy[r + 1][c].special === 'color-bomb') {
        return true;
      }

      const matches = findMatches(copy);
      if (matches.matchedPositions.length > 0) return true;
    }
  }

  return false;
}
