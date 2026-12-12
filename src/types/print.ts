export type PaperSize = 'letter' | 'a4';

export interface PaperConfig {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

export type ThemeId = 'ink-saver' | 'adventure-map' | 'cute-animals' | 'space-explorer';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isPro: boolean;
  swatchClasses: [string, string, string];
}

export type PuzzleType = 'maze' | 'sudoku-4x4' | 'sudoku-6x6';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type PuzzlesPerPage = 1 | 2 | 4;

export interface MazeSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface MazePoint {
  x: number;
  y: number;
}

export interface MazePuzzleData {
  kind: 'maze';
  cols: number;
  rows: number;
  walls: MazeSegment[];
  solutionPath: MazePoint[];
}

export interface SudokuPuzzleData {
  kind: 'sudoku';
  size: 4 | 6;
  boxRows: 2;
  boxCols: 2 | 3;
  clues: number[][];
  solution: number[][];
}

export type GeneratedPuzzle = MazePuzzleData | SudokuPuzzleData;

export type HostTier = 'free' | 'pro';

export interface HostContext {
  tier: HostTier;
  remainingQuota: number;
}

export interface ExportMeta {
  pageSize: PaperSize;
  widthPt: number;
  heightPt: number;
  filename: string;
  isProTheme: boolean;
}

export interface ExportPayload extends ExportMeta {
  svgs: string[];
}

export type ExportMode = 'ios' | 'android' | 'iframe' | 'standalone';

export interface ExportResult {
  mode: ExportMode;
  pageCount: number;
  totalBytes: number;
  payload: ExportPayload;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'error';
}
