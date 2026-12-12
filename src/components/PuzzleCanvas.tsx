import React from 'react';
import type {
  DifficultyLevel,
  GeneratedPuzzle,
  HostTier,
  MazePuzzleData,
  PaperConfig,
  PuzzleType,
  PuzzlesPerPage,
  SudokuPuzzleData,
  ThemeId,
  ThemeOption,
} from '../types/print';
import {
  CuteAnimalFace,
  MazeMarker,
  VectorCompassRose,
  VectorSpaceEmblem,
} from './PuzzleVectorIcons';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white lines for everyday home printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#666666]'],
  },
  {
    id: 'adventure-map',
    name: 'Adventure Map',
    description: 'Parchment-toned frame with a classic vector compass rose',
    isPro: true,
    swatchClasses: ['bg-[#FAF4E4]', 'bg-[#7A5630]', 'bg-[#9E2A2B]'],
  },
  {
    id: 'cute-animals',
    name: 'Cute Animals',
    description: 'Rounded colorful frames with friendly animal companions',
    isPro: true,
    swatchClasses: ['bg-[#FFFDF7]', 'bg-[#E06D53]', 'bg-[#2A9D8F]'],
  },
  {
    id: 'space-explorer',
    name: 'Space Explorer',
    description: 'Starlight sky frame with vector rocket, planets & stars',
    isPro: true,
    swatchClasses: ['bg-[#F4F7FC]', 'bg-[#1B2A4A]', 'bg-[#E89B2D]'],
  },
];

interface ThemeVectorPalette {
  pageFill: string;
  outerStroke: string;
  outerStrokeWidth: number;
  innerAccentStroke: string | null;
  dividerStroke: string;
  headingFill: string;
  subtitleFill: string;
  mutedTextFill: string;
  wallStroke: string;
  sudokuOuterStroke: string;
  sudokuInnerStroke: string;
  clueDigitFill: string;
  solutionAccentFill: string;
  titleFont: string;
  bodyFont: string;
  metaFont: string;
}

const THEME_PALETTES: Record<ThemeId, ThemeVectorPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    outerStroke: '#111111',
    outerStrokeWidth: 1,
    innerAccentStroke: null,
    dividerStroke: '#CCCCCC',
    headingFill: '#111111',
    subtitleFill: '#4A4A4A',
    mutedTextFill: '#666666',
    wallStroke: '#111111',
    sudokuOuterStroke: '#111111',
    sudokuInnerStroke: '#7A7A7A',
    clueDigitFill: '#111111',
    solutionAccentFill: '#DC2626',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
  'adventure-map': {
    pageFill: '#FAF4E4',
    outerStroke: '#7A5630',
    outerStrokeWidth: 1.5,
    innerAccentStroke: '#B5946B',
    dividerStroke: '#C8B08A',
    headingFill: '#442D17',
    subtitleFill: '#6E5032',
    mutedTextFill: '#7D6346',
    wallStroke: '#442D17',
    sudokuOuterStroke: '#442D17',
    sudokuInnerStroke: '#A78D6B',
    clueDigitFill: '#3B2511',
    solutionAccentFill: '#DC2626',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
    metaFont: '"Times", Georgia, serif',
  },
  'cute-animals': {
    pageFill: '#FFFDF7',
    outerStroke: '#2A9D8F',
    outerStrokeWidth: 1.5,
    innerAccentStroke: null,
    dividerStroke: '#E2D8C8',
    headingFill: '#1E293B',
    subtitleFill: '#475569',
    mutedTextFill: '#64748B',
    wallStroke: '#1E293B',
    sudokuOuterStroke: '#1E293B',
    sudokuInnerStroke: '#94A3B8',
    clueDigitFill: '#1E293B',
    solutionAccentFill: '#DC2626',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Helvetica", Arial, sans-serif',
  },
  'space-explorer': {
    pageFill: '#F4F7FC',
    outerStroke: '#1B2A4A',
    outerStrokeWidth: 1.5,
    innerAccentStroke: '#94A9CC',
    dividerStroke: '#CBD6E8',
    headingFill: '#1B2A4A',
    subtitleFill: '#3B5B9A',
    mutedTextFill: '#566A8A',
    wallStroke: '#1B2A4A',
    sudokuOuterStroke: '#1B2A4A',
    sudokuInnerStroke: '#8FA3C4',
    clueDigitFill: '#1B2A4A',
    solutionAccentFill: '#DC2626',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
};

interface CuteSlotAccent {
  stroke: string;
  bg: string;
  labelFill: string;
}

const CUTE_SLOT_ACCENTS: CuteSlotAccent[] = [
  { stroke: '#E06D53', bg: '#FFF6F3', labelFill: '#B84A32' },
  { stroke: '#2A9D8F', bg: '#F2FBF9', labelFill: '#1E7A6E' },
  { stroke: '#DF9B2D', bg: '#FFFBF0', labelFill: '#A66C11' },
  { stroke: '#4A89C7', bg: '#F3F8FE', labelFill: '#2C639B' },
];

const PUZZLE_TYPE_LABELS: Record<PuzzleType, string> = {
  maze: 'Kids Maze',
  'sudoku-4x4': '4×4 Kids Sudoku',
  'sudoku-6x6': '6×6 Junior Sudoku',
};

const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

const DENSITY_LABELS: Record<PuzzlesPerPage, string> = {
  1: '1 Large',
  2: '2 Medium',
  4: '4 Mini',
};

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

interface SlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function computePuzzleSlots(
  workX: number,
  workY: number,
  workW: number,
  workH: number,
  puzzlesPerPage: PuzzlesPerPage
): SlotRect[] {
  if (puzzlesPerPage === 1) {
    return [{ x: workX, y: workY, w: workW, h: workH }];
  }
  if (puzzlesPerPage === 2) {
    const gapY = 16;
    const slotH = (workH - gapY) / 2;
    return [
      { x: workX, y: workY, w: workW, h: slotH },
      { x: workX, y: workY + slotH + gapY, w: workW, h: slotH },
    ];
  }
  const gapX = 16;
  const gapY = 16;
  const slotW = (workW - gapX) / 2;
  const slotH = (workH - gapY) / 2;
  return [
    { x: workX, y: workY, w: slotW, h: slotH },
    { x: workX + slotW + gapX, y: workY, w: slotW, h: slotH },
    { x: workX, y: workY + slotH + gapY, w: slotW, h: slotH },
    { x: workX + slotW + gapX, y: workY + slotH + gapY, w: slotW, h: slotH },
  ];
}

function renderMazeSlot(
  maze: MazePuzzleData,
  slot: SlotRect,
  slotIndex: number,
  puzzlesPerPage: PuzzlesPerPage,
  themeId: ThemeId,
  palette: ThemeVectorPalette,
  isSolutionPage: boolean
) {
  const isCute = themeId === 'cute-animals';
  const cuteAccent = CUTE_SLOT_ACCENTS[slotIndex % CUTE_SLOT_ACCENTS.length];
  const showSlotTitle = puzzlesPerPage > 1;
  const padX = isCute ? 12 : 4;
  const padTop = isCute ? (showSlotTitle ? 26 : 16) : showSlotTitle ? 20 : 6;
  const padBottom = isCute ? 12 : 6;

  const contentX = slot.x + padX;
  const contentY = slot.y + padTop;
  const contentW = slot.w - padX * 2;
  const contentH = slot.h - padTop - padBottom;

  const markerBand = puzzlesPerPage === 1 ? 46 : puzzlesPerPage === 2 ? 40 : 28;
  const availW = Math.max(40, contentW - markerBand * 2);
  const availH = Math.max(40, contentH - 8);

  const cellSize = Math.min(availW / maze.cols, availH / maze.rows);
  const mazeW = cellSize * maze.cols;
  const mazeH = cellSize * maze.rows;
  const mazeX = contentX + (contentW - mazeW) / 2;
  const mazeY = contentY + (contentH - mazeH) / 2;

  const wallStrokeW = Number(Math.max(1.3, Math.min(2.6, cellSize * 0.1)).toFixed(2));
  const markerSize = puzzlesPerPage === 1 ? 26 : puzzlesPerPage === 2 ? 22 : 17;

  // Keep markers centered on entry/exit row while safely clamped inside slot bounds
  const startRawY = mazeY + cellSize * 0.5;
  const finishRawY = mazeY + mazeH - cellSize * 0.5;
  const minMarkerY = contentY + markerSize * 0.65;
  const maxMarkerY = contentY + contentH - markerSize * 0.85;
  const startY = Math.max(minMarkerY, Math.min(maxMarkerY, startRawY));
  const finishY = Math.max(minMarkerY, Math.min(maxMarkerY, finishRawY));

  const startX = mazeX - markerBand * 0.52;
  const finishX = mazeX + mazeW + markerBand * 0.52;

  const solutionPoints = isSolutionPage
    ? maze.solutionPath
        .map(
          (pt) =>
            `${(mazeX + pt.x * cellSize).toFixed(2)},${(mazeY + pt.y * cellSize).toFixed(2)}`
        )
        .join(' ')
    : '';

  const solutionStrokeW = Number(Math.max(1.6, Math.min(3.4, cellSize * 0.18)).toFixed(2));
  const dashOn = Number(Math.max(3, cellSize * 0.24).toFixed(1));
  const dashOff = Number(Math.max(2.4, cellSize * 0.18).toFixed(1));

  return (
    <g key={`maze-slot-${slotIndex}`}>
      {/* Cute Animals rounded colorful frame */}
      {isCute ? (
        <rect
          x={slot.x}
          y={slot.y}
          width={slot.w}
          height={slot.h}
          rx={14}
          fill={cuteAccent.bg}
          stroke={cuteAccent.stroke}
          strokeWidth={1.75}
        />
      ) : null}

      {/* Puzzle index label for multi-puzzle sheets */}
      {showSlotTitle ? (
        <text
          x={isCute ? slot.x + 14 : slot.x + 2}
          y={isCute ? slot.y + 18 : slot.y + 12}
          fill={isCute ? cuteAccent.labelFill : palette.subtitleFill}
          fontFamily={palette.titleFont}
          fontSize={puzzlesPerPage === 4 ? 9.5 : 10.5}
          fontWeight={700}
          dominantBaseline="alphabetic"
        >
          {`Puzzle ${slotIndex + 1}`}
        </text>
      ) : null}

      {/* Crisp white paper field behind maze corridors on tinted themes */}
      {themeId !== 'ink-saver' ? (
        <rect
          x={mazeX}
          y={mazeY}
          width={mazeW}
          height={mazeH}
          fill="#FFFFFF"
        />
      ) : null}

      {/* Red dashed solution path overlay (Page 2 Solutions) */}
      {isSolutionPage ? (
        <polyline
          points={solutionPoints}
          fill="none"
          stroke={palette.solutionAccentFill}
          strokeWidth={solutionStrokeW}
          strokeDasharray={`${dashOn} ${dashOff}`}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}

      {/* Pure vector <line> maze walls */}
      {maze.walls.map((seg, wIdx) => (
        <line
          key={wIdx}
          x1={Number((mazeX + seg.x1 * cellSize).toFixed(2))}
          y1={Number((mazeY + seg.y1 * cellSize).toFixed(2))}
          x2={Number((mazeX + seg.x2 * cellSize).toFixed(2))}
          y2={Number((mazeY + seg.y2 * cellSize).toFixed(2))}
          stroke={palette.wallStroke}
          strokeWidth={wallStrokeW}
          strokeLinecap="round"
        />
      ))}

      {/* Playful vector Start & Finish markers */}
      <MazeMarker
        themeId={themeId}
        role="start"
        cx={startX}
        cy={startY}
        size={markerSize}
        slotIndex={slotIndex}
        showLabel={puzzlesPerPage !== 4}
      />
      <MazeMarker
        themeId={themeId}
        role="finish"
        cx={finishX}
        cy={finishY}
        size={markerSize}
        slotIndex={slotIndex}
        showLabel={puzzlesPerPage !== 4}
      />
    </g>
  );
}

function renderSudokuSlot(
  sudoku: SudokuPuzzleData,
  slot: SlotRect,
  slotIndex: number,
  puzzlesPerPage: PuzzlesPerPage,
  themeId: ThemeId,
  palette: ThemeVectorPalette,
  isSolutionPage: boolean
) {
  const isCute = themeId === 'cute-animals';
  const cuteAccent = CUTE_SLOT_ACCENTS[slotIndex % CUTE_SLOT_ACCENTS.length];
  const showSlotTitle = puzzlesPerPage > 1;
  const padX = isCute ? 14 : 6;
  const padTop = isCute ? (showSlotTitle ? 28 : 22) : showSlotTitle ? 22 : 10;
  const padBottom = isCute ? 14 : 8;

  const contentX = slot.x + padX;
  const contentY = slot.y + padTop;
  const contentW = slot.w - padX * 2;
  const contentH = slot.h - padTop - padBottom;

  const maxSingleSize = sudoku.size === 4 ? 360 : 414;
  const boardSize =
    puzzlesPerPage === 1
      ? Math.min(contentW - 16, contentH - 16, maxSingleSize)
      : Math.min(contentW - 8, contentH - 8);
  const cellSize = boardSize / sudoku.size;
  const boardX = contentX + (contentW - boardSize) / 2;
  const boardY = contentY + (contentH - boardSize) / 2;

  const thinW = puzzlesPerPage === 4 ? 0.7 : 0.85;
  const boxW = puzzlesPerPage === 4 ? 1.9 : 2.3;
  const outerW = puzzlesPerPage === 4 ? 2.2 : 2.7;
  const digitFontSize = Number((cellSize * 0.56).toFixed(1));

  return (
    <g key={`sudoku-slot-${slotIndex}`}>
      {/* Cute Animals rounded colorful frame */}
      {isCute ? (
        <rect
          x={slot.x}
          y={slot.y}
          width={slot.w}
          height={slot.h}
          rx={14}
          fill={cuteAccent.bg}
          stroke={cuteAccent.stroke}
          strokeWidth={1.75}
        />
      ) : null}

      {/* Puzzle index label & cute mascot accent */}
      {showSlotTitle ? (
        <text
          x={isCute ? slot.x + 14 : boardX}
          y={isCute ? slot.y + 18 : slot.y + 13}
          fill={isCute ? cuteAccent.labelFill : palette.subtitleFill}
          fontFamily={palette.titleFont}
          fontSize={puzzlesPerPage === 4 ? 9.5 : 10.5}
          fontWeight={700}
          dominantBaseline="alphabetic"
        >
          {`Puzzle ${slotIndex + 1}`}
        </text>
      ) : null}

      {isCute ? (
        <CuteAnimalFace
          variant={slotIndex}
          cx={slot.x + slot.w - (puzzlesPerPage === 4 ? 20 : 26)}
          cy={slot.y + (puzzlesPerPage === 4 ? 19 : 24)}
          size={puzzlesPerPage === 4 ? 16 : 22}
        />
      ) : null}

      {themeId === 'space-explorer' && showSlotTitle ? (
        <polygon
          points={`${boardX + boardSize - 6},${slot.y + 4} ${boardX + boardSize - 4.4},${slot.y + 7.4} ${boardX + boardSize - 1},${slot.y + 9} ${boardX + boardSize - 4.4},${slot.y + 10.6} ${boardX + boardSize - 6},${slot.y + 14} ${boardX + boardSize - 7.6},${slot.y + 10.6} ${boardX + boardSize - 11},${slot.y + 9} ${boardX + boardSize - 7.6},${slot.y + 7.4}`}
          fill="#E89B2D"
        />
      ) : null}

      {/* Pure white puzzle board backing */}
      <rect
        x={boardX}
        y={boardY}
        width={boardSize}
        height={boardSize}
        fill="#FFFFFF"
      />

      {/* Internal thin cell grid lines */}
      {Array.from({ length: sudoku.size - 1 }, (_, i) => i + 1).map((lineIdx) => {
        const isRowBoxBoundary = lineIdx % sudoku.boxRows === 0;
        const isColBoxBoundary = lineIdx % sudoku.boxCols === 0;
        const pos = lineIdx * cellSize;
        return (
          <g key={`grid-line-${lineIdx}`}>
            {!isRowBoxBoundary ? (
              <line
                x1={boardX}
                y1={Number((boardY + pos).toFixed(2))}
                x2={boardX + boardSize}
                y2={Number((boardY + pos).toFixed(2))}
                stroke={palette.sudokuInnerStroke}
                strokeWidth={thinW}
              />
            ) : null}
            {!isColBoxBoundary ? (
              <line
                x1={Number((boardX + pos).toFixed(2))}
                y1={boardY}
                x2={Number((boardX + pos).toFixed(2))}
                y2={boardY + boardSize}
                stroke={palette.sudokuInnerStroke}
                strokeWidth={thinW}
              />
            ) : null}
          </g>
        );
      })}

      {/* Bold subgrid divider lines */}
      {Array.from({ length: sudoku.size - 1 }, (_, i) => i + 1).map((lineIdx) => {
        const isRowBoxBoundary = lineIdx % sudoku.boxRows === 0;
        const isColBoxBoundary = lineIdx % sudoku.boxCols === 0;
        const pos = lineIdx * cellSize;
        return (
          <g key={`box-line-${lineIdx}`}>
            {isRowBoxBoundary ? (
              <line
                x1={boardX}
                y1={Number((boardY + pos).toFixed(2))}
                x2={boardX + boardSize}
                y2={Number((boardY + pos).toFixed(2))}
                stroke={palette.sudokuOuterStroke}
                strokeWidth={boxW}
                strokeLinecap="square"
              />
            ) : null}
            {isColBoxBoundary ? (
              <line
                x1={Number((boardX + pos).toFixed(2))}
                y1={boardY}
                x2={Number((boardX + pos).toFixed(2))}
                y2={boardY + boardSize}
                stroke={palette.sudokuOuterStroke}
                strokeWidth={boxW}
                strokeLinecap="square"
              />
            ) : null}
          </g>
        );
      })}

      {/* Bold outer board frame */}
      <rect
        x={boardX}
        y={boardY}
        width={boardSize}
        height={boardSize}
        fill="none"
        stroke={palette.sudokuOuterStroke}
        strokeWidth={outerW}
      />

      {/* Centered digits: given clues in dark bold; Page 2 solved answers in crimson red */}
      {sudoku.solution.map((rowVals, r) =>
        rowVals.map((solvedVal, c) => {
          const clueVal = sudoku.clues[r][c];
          const isGiven = clueVal !== 0;
          if (!isSolutionPage && !isGiven) {
            return null;
          }
          const displayVal = isGiven ? clueVal : solvedVal;
          const cx = Number((boardX + (c + 0.5) * cellSize).toFixed(2));
          const cy = Number((boardY + (r + 0.5) * cellSize + digitFontSize * 0.04).toFixed(2));

          return (
            <text
              key={`cell-${r}-${c}`}
              x={cx}
              y={cy}
              fill={isGiven ? palette.clueDigitFill : palette.solutionAccentFill}
              fontFamily={palette.titleFont}
              fontSize={digitFontSize}
              fontWeight={700}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {displayVal}
            </text>
          );
        })
      )}
    </g>
  );
}

export interface PuzzleCanvasProps {
  title: string;
  showNameDate: boolean;
  puzzleType: PuzzleType;
  difficulty: DifficultyLevel;
  puzzlesPerPage: PuzzlesPerPage;
  includeSolutions: boolean;
  puzzles: GeneratedPuzzle[];
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function PuzzleCanvas({
  title,
  showNameDate,
  puzzleType,
  difficulty,
  puzzlesPerPage,
  includeSolutions,
  puzzles,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: PuzzleCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  // Conditional watermark rule: ONLY on Free tier AND Free theme; NEVER on Pro themes
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const contentX = innerX + 18;
  const contentW = innerW - 36;
  const centerX = widthPt / 2;

  const pageCount = includeSolutions ? 2 : 1;
  const pages = includeSolutions
    ? [
        { pageNumber: 1, isSolutionPage: false },
        { pageNumber: 2, isSolutionPage: true },
      ]
    : [{ pageNumber: 1, isSolutionPage: false }];

  const defaultTitle =
    puzzleType === 'maze'
      ? 'Kids Maze Adventure'
      : puzzleType === 'sudoku-4x4'
        ? '4×4 Kids Mini-Sudoku'
        : '6×6 Junior Sudoku';

  const displayTitle = clampText(title || defaultTitle, 44);
  const typeLabel = PUZZLE_TYPE_LABELS[puzzleType];
  const diffLabel = DIFFICULTY_LABELS[difficulty];
  const densityLabel = DENSITY_LABELS[puzzlesPerPage];

  const footerInstruction =
    puzzleType === 'maze'
      ? 'Trace a path from Start to Finish.'
      : puzzleType === 'sudoku-4x4'
        ? 'Fill 1–4 in each row, col & 2×2 box.'
        : 'Fill 1–6 in each row, col & 2×3 box.';

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  return (
    <>
      {pages.map(({ pageNumber, isSolutionPage }, pageIndex) => {
        const showStudentFields = !isSolutionPage && showNameDate;
        const headerBottomY = showStudentFields ? innerY + 90 : innerY + 66;
        const footerY = innerY + innerH - 14;

        const workX = contentX;
        const workY = headerBottomY + 14;
        const workW = contentW;
        const workH = footerY - 18 - workY;
        const slots = computePuzzleSlots(workX, workY, workW, workH, puzzlesPerPage);

        const maxHeaderTitleChars =
          themeId === 'adventure-map' || themeId === 'space-explorer' ? 36 : 44;
        const pageTitle = isSolutionPage
          ? `${clampText(displayTitle, maxHeaderTitleChars - 13)} — Answer Key`
          : clampText(displayTitle, maxHeaderTitleChars);
        const pageSubtitle = isSolutionPage
          ? `Solutions  ·  ${typeLabel}  ·  ${diffLabel}  ·  ${densityLabel}`
          : `${typeLabel}  ·  ${diffLabel}  ·  ${densityLabel}`;

        const nameLineEndX = contentX + contentW * 0.56;
        const dateLabelX = contentX + contentW * 0.62;
        const dateLineEndX = contentX + contentW;

        return (
          <div
            key={`${paper.id}-${pageNumber}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={`${pageTitle} - Page ${pageNumber} of ${pageCount}`}
            >
              {/* Full-bleed flat sheet background */}
              <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

              {/* Outer safe-margin frame */}
              <rect
                x={innerX}
                y={innerY}
                width={innerW}
                height={innerH}
                rx={themeId === 'cute-animals' ? 16 : themeId === 'space-explorer' ? 8 : 0}
                fill="none"
                stroke={palette.outerStroke}
                strokeWidth={palette.outerStrokeWidth}
              />

              {/* Space Explorer inner orbital dashed frame */}
              {themeId === 'space-explorer' && palette.innerAccentStroke ? (
                <rect
                  x={innerX + 5}
                  y={innerY + 5}
                  width={innerW - 10}
                  height={innerH - 10}
                  rx={5}
                  fill="none"
                  stroke={palette.innerAccentStroke}
                  strokeWidth={0.75}
                  strokeDasharray="3 3"
                />
              ) : null}

              {/* Adventure Map inner parchment frame & corner brackets */}
              {themeId === 'adventure-map' && palette.innerAccentStroke ? (
                <g>
                  <rect
                    x={innerX + 5}
                    y={innerY + 5}
                    width={innerW - 10}
                    height={innerH - 10}
                    fill="none"
                    stroke={palette.innerAccentStroke}
                    strokeWidth={0.75}
                    strokeDasharray="4 3"
                  />
                  {/* Subtle corner ticks */}
                  <polyline
                    points={`${innerX + 10},${innerY + 20} ${innerX + 10},${innerY + 10} ${innerX + 20},${innerY + 10}`}
                    fill="none"
                    stroke={palette.outerStroke}
                    strokeWidth={1.2}
                  />
                  <polyline
                    points={`${innerX + innerW - 20},${innerY + 10} ${innerX + innerW - 10},${innerY + 10} ${innerX + innerW - 10},${innerY + 20}`}
                    fill="none"
                    stroke={palette.outerStroke}
                    strokeWidth={1.2}
                  />
                  <polyline
                    points={`${innerX + 10},${innerY + innerH - 20} ${innerX + 10},${innerY + innerH - 10} ${innerX + 20},${innerY + innerH - 10}`}
                    fill="none"
                    stroke={palette.outerStroke}
                    strokeWidth={1.2}
                  />
                  <polyline
                    points={`${innerX + innerW - 20},${innerY + innerH - 10} ${innerX + innerW - 10},${innerY + innerH - 10} ${innerX + innerW - 10},${innerY + innerH - 20}`}
                    fill="none"
                    stroke={palette.outerStroke}
                    strokeWidth={1.2}
                  />
                </g>
              ) : null}

              {/* Sheet Header */}
              <g>
                <text
                  x={contentX}
                  y={innerY + 36}
                  fill={palette.headingFill}
                  fontFamily={palette.titleFont}
                  fontSize={isSolutionPage ? 17.5 : 20}
                  fontWeight={700}
                  dominantBaseline="alphabetic"
                >
                  {pageTitle}
                </text>

                <text
                  x={contentX}
                  y={innerY + 53}
                  fill={isSolutionPage ? palette.solutionAccentFill : palette.subtitleFill}
                  fontFamily={palette.bodyFont}
                  fontSize={9.5}
                  fontWeight={isSolutionPage ? 700 : 400}
                  dominantBaseline="alphabetic"
                >
                  {pageSubtitle}
                </text>

                {/* Adventure Map Vector Compass Rose in header right */}
                {themeId === 'adventure-map' ? (
                  <VectorCompassRose
                    cx={innerX + innerW - 38}
                    cy={innerY + 37}
                    r={22}
                    primaryColor="#442D17"
                    secondaryColor="#B5946B"
                    accentColor="#9E2A2B"
                  />
                ) : null}

                {/* Cute Animals small playful dots accent in header right */}
                {themeId === 'cute-animals' ? (
                  <g>
                    <circle cx={innerX + innerW - 56} cy={innerY + 34} r={4.5} fill="#E06D53" />
                    <circle cx={innerX + innerW - 42} cy={innerY + 34} r={4.5} fill="#DF9B2D" />
                    <circle cx={innerX + innerW - 28} cy={innerY + 34} r={4.5} fill="#2A9D8F" />
                  </g>
                ) : null}

                {/* Space Explorer ringed planet & stars emblem in header right */}
                {themeId === 'space-explorer' ? (
                  <VectorSpaceEmblem
                    cx={innerX + innerW - 42}
                    cy={innerY + 38}
                    r={21}
                  />
                ) : null}

                {/* Optional Name & Date fill-in lines on Page 1 */}
                {showStudentFields ? (
                  <g>
                    <text
                      x={contentX}
                      y={innerY + 78}
                      fill={palette.headingFill}
                      fontFamily={palette.bodyFont}
                      fontSize={9.5}
                      fontWeight={700}
                      dominantBaseline="alphabetic"
                    >
                      Name:
                    </text>
                    <line
                      x1={contentX + 36}
                      y1={innerY + 79}
                      x2={nameLineEndX}
                      y2={innerY + 79}
                      stroke={palette.dividerStroke}
                      strokeWidth={0.9}
                    />

                    <text
                      x={dateLabelX}
                      y={innerY + 78}
                      fill={palette.headingFill}
                      fontFamily={palette.bodyFont}
                      fontSize={9.5}
                      fontWeight={700}
                      dominantBaseline="alphabetic"
                    >
                      Date:
                    </text>
                    <line
                      x1={dateLabelX + 30}
                      y1={innerY + 79}
                      x2={dateLineEndX}
                      y2={innerY + 79}
                      stroke={palette.dividerStroke}
                      strokeWidth={0.9}
                    />
                  </g>
                ) : null}

                {/* Clean header separator rule */}
                <line
                  x1={contentX}
                  y1={headerBottomY}
                  x2={contentX + contentW}
                  y2={headerBottomY}
                  stroke={palette.dividerStroke}
                  strokeWidth={0.75}
                />
              </g>

              {/* Puzzle Slots */}
              <g>
                {puzzles.map((puzzle, idx) => {
                  const slot = slots[idx];
                  if (!slot) return null;
                  if (puzzle.kind === 'maze') {
                    return renderMazeSlot(
                      puzzle,
                      slot,
                      idx,
                      puzzlesPerPage,
                      themeId,
                      palette,
                      isSolutionPage
                    );
                  }
                  return renderSudokuSlot(
                    puzzle,
                    slot,
                    idx,
                    puzzlesPerPage,
                    themeId,
                    palette,
                    isSolutionPage
                  );
                })}
              </g>

              {/* Footer Metadata & Conditional Free-Tier Centered Watermark */}
              <text
                x={contentX}
                y={footerY}
                fill={palette.mutedTextFill}
                fontFamily={palette.metaFont}
                fontSize={7.8}
                dominantBaseline="alphabetic"
              >
                {isSolutionPage
                  ? puzzleType === 'maze'
                    ? 'Answer Key · Red dashed path.'
                    : 'Answer Key · Red digits = solutions.'
                  : footerInstruction}
              </text>

              {showFreeWatermark ? (
                <text
                  x={centerX}
                  y={footerY}
                  fill="#999999"
                  fontFamily={palette.bodyFont}
                  fontSize={8}
                  fontWeight={400}
                  letterSpacing={0.4}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  PrintReadyTool.com
                </text>
              ) : null}

              <text
                x={contentX + contentW}
                y={footerY}
                fill={palette.headingFill}
                fontFamily={palette.metaFont}
                fontSize={8}
                fontWeight={700}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                {`Page ${pageNumber} of ${pageCount}`}
              </text>
            </svg>
          </div>
        );
      })}
    </>
  );
}
