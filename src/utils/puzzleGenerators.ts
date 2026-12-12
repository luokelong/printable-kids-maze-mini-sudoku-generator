import type {
  DifficultyLevel,
  GeneratedPuzzle,
  MazePoint,
  MazePuzzleData,
  MazeSegment,
  PuzzleType,
  PuzzlesPerPage,
  SudokuPuzzleData,
} from '../types/print';

/**
 * Deterministic 32-bit PRNG (Mulberry32) so worksheets remain identical across
 * reloads, zoom changes, paper switches, and Page 2 toggles until the user
 * clicks "Generate New Puzzle".
 */
function createSeededRandom(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleInPlace<T>(items: T[], rand: () => number): T[] {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}

export function createRandomSeed(): number {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return (buf[0] % 899999999) + 100000000;
  }
  return Math.floor(Math.random() * 899999999) + 100000000;
}

/**
 * Adaptive maze dimensions keep corridors comfortable for a child's pencil
 * across 1 Large, 2 Medium, and 4 Mini page densities.
 */
function getMazeDimensions(
  difficulty: DifficultyLevel,
  puzzlesPerPage: PuzzlesPerPage
): { cols: number; rows: number } {
  if (puzzlesPerPage === 1) {
    if (difficulty === 'easy') return { cols: 10, rows: 10 };
    if (difficulty === 'medium') return { cols: 15, rows: 15 };
    return { cols: 21, rows: 21 };
  }
  if (puzzlesPerPage === 2) {
    if (difficulty === 'easy') return { cols: 12, rows: 6 };
    if (difficulty === 'medium') return { cols: 16, rows: 8 };
    return { cols: 22, rows: 11 };
  }
  // 4 Mini
  if (difficulty === 'easy') return { cols: 7, rows: 7 };
  if (difficulty === 'medium') return { cols: 10, rows: 10 };
  return { cols: 13, rows: 13 };
}

/**
 * Iterative Recursive Backtracker (depth-first carve) producing a perfect maze
 * with merged collinear SVG <line> wall segments and an exact BFS solution path.
 */
export function generateMazePuzzle(
  cols: number,
  rows: number,
  seed: number
): MazePuzzleData {
  const rand = createSeededRandom(seed);

  // Horizontal walls: (rows + 1) x cols. hWalls[r][c] is the top wall of cell (r, c).
  const hWalls: boolean[][] = Array.from({ length: rows + 1 }, () =>
    Array.from({ length: cols }, () => true)
  );
  // Vertical walls: rows x (cols + 1). vWalls[r][c] is the left wall of cell (r, c).
  const vWalls: boolean[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols + 1 }, () => true)
  );

  const visited: boolean[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => false)
  );

  const stack: Array<{ r: number; c: number }> = [{ r: 0, c: 0 }];
  visited[0][0] = true;

  const directions: Array<{ dr: number; dc: number }> = [
    { dr: -1, dc: 0 },
    { dr: 0, dc: 1 },
    { dr: 1, dc: 0 },
    { dr: 0, dc: -1 },
  ];

  while (stack.length > 0) {
    const current = stack[stack.length - 1];
    const unvisitedNeighbors: Array<{ r: number; c: number; dr: number; dc: number }> = [];

    for (const dir of directions) {
      const nr = current.r + dir.dr;
      const nc = current.c + dir.dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc]) {
        unvisitedNeighbors.push({ r: nr, c: nc, dr: dir.dr, dc: dir.dc });
      }
    }

    if (unvisitedNeighbors.length === 0) {
      stack.pop();
      continue;
    }

    const pick = unvisitedNeighbors[Math.floor(rand() * unvisitedNeighbors.length)];

    // Knock down the wall between current and pick
    if (pick.dr === -1) {
      hWalls[current.r][current.c] = false;
    } else if (pick.dr === 1) {
      hWalls[current.r + 1][current.c] = false;
    } else if (pick.dc === -1) {
      vWalls[current.r][current.c] = false;
    } else if (pick.dc === 1) {
      vWalls[current.r][current.c + 1] = false;
    }

    visited[pick.r][pick.c] = true;
    stack.push({ r: pick.r, c: pick.c });
  }

  // Open start entrance (left edge of top-left cell) and finish exit (right edge of bottom-right cell)
  vWalls[0][0] = false;
  vWalls[rows - 1][cols] = false;

  // Merge contiguous collinear wall segments into crisp <line> primitives
  const walls: MazeSegment[] = [];

  for (let r = 0; r <= rows; r += 1) {
    let runStart: number | null = null;
    for (let c = 0; c <= cols; c += 1) {
      const hasWall = c < cols && hWalls[r][c];
      if (hasWall && runStart === null) {
        runStart = c;
      } else if (!hasWall && runStart !== null) {
        walls.push({ x1: runStart, y1: r, x2: c, y2: r });
        runStart = null;
      }
    }
  }

  for (let c = 0; c <= cols; c += 1) {
    let runStart: number | null = null;
    for (let r = 0; r <= rows; r += 1) {
      const hasWall = r < rows && vWalls[r][c];
      if (hasWall && runStart === null) {
        runStart = r;
      } else if (!hasWall && runStart !== null) {
        walls.push({ x1: c, y1: runStart, x2: c, y2: r });
        runStart = null;
      }
    }
  }

  // BFS shortest path from (0, 0) to (rows - 1, cols - 1)
  const parent = new Int32Array(rows * cols).fill(-1);
  const seen = new Uint8Array(rows * cols);
  const queue: number[] = [0];
  seen[0] = 1;
  const targetIdx = (rows - 1) * cols + (cols - 1);

  for (let head = 0; head < queue.length; head += 1) {
    const idx = queue[head];
    if (idx === targetIdx) break;
    const r = Math.floor(idx / cols);
    const c = idx % cols;

    // Up
    if (r > 0 && !hWalls[r][c]) {
      const nIdx = (r - 1) * cols + c;
      if (!seen[nIdx]) {
        seen[nIdx] = 1;
        parent[nIdx] = idx;
        queue.push(nIdx);
      }
    }
    // Right
    if (c < cols - 1 && !vWalls[r][c + 1]) {
      const nIdx = r * cols + (c + 1);
      if (!seen[nIdx]) {
        seen[nIdx] = 1;
        parent[nIdx] = idx;
        queue.push(nIdx);
      }
    }
    // Down
    if (r < rows - 1 && !hWalls[r + 1][c]) {
      const nIdx = (r + 1) * cols + c;
      if (!seen[nIdx]) {
        seen[nIdx] = 1;
        parent[nIdx] = idx;
        queue.push(nIdx);
      }
    }
    // Left
    if (c > 0 && !vWalls[r][c]) {
      const nIdx = r * cols + (c - 1);
      if (!seen[nIdx]) {
        seen[nIdx] = 1;
        parent[nIdx] = idx;
        queue.push(nIdx);
      }
    }
  }

  const cellPath: MazePoint[] = [];
  let cursor = targetIdx;
  while (cursor !== -1) {
    const r = Math.floor(cursor / cols);
    const c = cursor % cols;
    cellPath.push({ x: c + 0.5, y: r + 0.5 });
    cursor = parent[cursor];
  }
  cellPath.reverse();

  // Add short entry/exit lead lines through the open outer gates
  const solutionPath: MazePoint[] = [
    { x: -0.25, y: 0.5 },
    ...cellPath,
    { x: cols + 0.25, y: rows - 0.5 },
  ];

  return {
    kind: 'maze',
    cols,
    rows,
    walls,
    solutionPath,
  };
}

function isPlacementValid(
  board: number[][],
  size: number,
  boxRows: number,
  boxCols: number,
  row: number,
  col: number,
  val: number
): boolean {
  for (let i = 0; i < size; i += 1) {
    if (board[row][i] === val || board[i][col] === val) {
      return false;
    }
  }
  const startRow = Math.floor(row / boxRows) * boxRows;
  const startCol = Math.floor(col / boxCols) * boxCols;
  for (let r = startRow; r < startRow + boxRows; r += 1) {
    for (let c = startCol; c < startCol + boxCols; c += 1) {
      if (board[r][c] === val) {
        return false;
      }
    }
  }
  return true;
}

function fillSudokuBoard(
  board: number[][],
  size: number,
  boxRows: number,
  boxCols: number,
  rand: () => number
): boolean {
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (board[r][c] === 0) {
        const digits = Array.from({ length: size }, (_, i) => i + 1);
        shuffleInPlace(digits, rand);
        for (const val of digits) {
          if (isPlacementValid(board, size, boxRows, boxCols, r, c, val)) {
            board[r][c] = val;
            if (fillSudokuBoard(board, size, boxRows, boxCols, rand)) {
              return true;
            }
            board[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

/**
 * Fast MRV backtracking solver that stops as soon as `limit` solutions are found.
 */
function countSudokuSolutions(
  board: number[][],
  size: number,
  boxRows: number,
  boxCols: number,
  limit: number
): number {
  let bestRow = -1;
  let bestCol = -1;
  let bestCandidates: number[] | null = null;

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (board[r][c] === 0) {
        const candidates: number[] = [];
        for (let val = 1; val <= size; val += 1) {
          if (isPlacementValid(board, size, boxRows, boxCols, r, c, val)) {
            candidates.push(val);
          }
        }
        if (candidates.length === 0) {
          return 0;
        }
        if (bestCandidates === null || candidates.length < bestCandidates.length) {
          bestRow = r;
          bestCol = c;
          bestCandidates = candidates;
          if (candidates.length === 1) break;
        }
      }
    }
    if (bestCandidates !== null && bestCandidates.length === 1) break;
  }

  if (bestCandidates === null) {
    return 1;
  }

  let total = 0;
  for (const val of bestCandidates) {
    board[bestRow][bestCol] = val;
    total += countSudokuSolutions(board, size, boxRows, boxCols, limit - total);
    board[bestRow][bestCol] = 0;
    if (total >= limit) {
      return total;
    }
  }

  return total;
}

function getSudokuTargetClues(size: 4 | 6, difficulty: DifficultyLevel): number {
  if (size === 4) {
    if (difficulty === 'easy') return 10;
    if (difficulty === 'medium') return 8;
    return 6;
  }
  // 6x6 Junior Sudoku (36 cells)
  if (difficulty === 'easy') return 22;
  if (difficulty === 'medium') return 17;
  return 13;
}

/**
 * Generates a uniquely solvable 4x4 (2x2 boxes) or 6x6 (2x3 boxes) Sudoku puzzle.
 */
export function generateSudokuPuzzle(
  size: 4 | 6,
  difficulty: DifficultyLevel,
  seed: number
): SudokuPuzzleData {
  const rand = createSeededRandom(seed);
  const boxRows = 2 as const;
  const boxCols = (size === 4 ? 2 : 3) as 2 | 3;

  const solution: number[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => 0)
  );
  fillSudokuBoard(solution, size, boxRows, boxCols, rand);

  const clues: number[][] = solution.map((row) => [...row]);
  const targetClues = getSudokuTargetClues(size, difficulty);
  let remainingClues = size * size;

  const cellOrder = Array.from({ length: size * size }, (_, idx) => idx);
  shuffleInPlace(cellOrder, rand);

  for (const idx of cellOrder) {
    if (remainingClues <= targetClues) break;
    const r = Math.floor(idx / size);
    const c = idx % size;
    const backup = clues[r][c];
    clues[r][c] = 0;

    // Verify exact unique solvability
    const testBoard = clues.map((row) => [...row]);
    const solutionsFound = countSudokuSolutions(testBoard, size, boxRows, boxCols, 2);
    if (solutionsFound === 1) {
      remainingClues -= 1;
    } else {
      clues[r][c] = backup;
    }
  }

  return {
    kind: 'sudoku',
    size,
    boxRows,
    boxCols,
    clues,
    solution,
  };
}

/**
 * Generates the complete batch of puzzles for the worksheet deterministically
 * from (seed, puzzleType, difficulty, puzzlesPerPage).
 */
export function generatePuzzleBatch(
  puzzleType: PuzzleType,
  difficulty: DifficultyLevel,
  puzzlesPerPage: PuzzlesPerPage,
  seed: number
): GeneratedPuzzle[] {
  const puzzles: GeneratedPuzzle[] = [];

  for (let i = 0; i < puzzlesPerPage; i += 1) {
    // Mix per-slot index and configuration into independent sub-seeds
    const slotSeed =
      ((seed ^ ((i + 1) * 0x9e3779b1)) + (puzzlesPerPage * 131 + i * 17)) >>> 0;

    if (puzzleType === 'maze') {
      const { cols, rows } = getMazeDimensions(difficulty, puzzlesPerPage);
      puzzles.push(generateMazePuzzle(cols, rows, slotSeed));
    } else if (puzzleType === 'sudoku-4x4') {
      puzzles.push(generateSudokuPuzzle(4, difficulty, slotSeed));
    } else {
      puzzles.push(generateSudokuPuzzle(6, difficulty, slotSeed));
    }
  }

  return puzzles;
}
