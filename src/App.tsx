import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Lock, RefreshCw } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { PuzzleCanvas, THEME_OPTIONS } from './components/PuzzleCanvas';
import type {
  DifficultyLevel,
  HostContext,
  HostTier,
  PaperSize,
  PuzzleType,
  PuzzlesPerPage,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  PAPER_CONFIGS,
  exportSvgStream,
  formatBytes,
  isStandaloneWindow,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';
import { createRandomSeed, generatePuzzleBatch } from './utils/puzzleGenerators';

interface KidsPuzzleFormState extends Record<string, unknown> {
  puzzleType: PuzzleType;
  difficulty: DifficultyLevel;
  puzzlesPerPage: PuzzlesPerPage;
  includeSolutions: boolean;
  seed: number;
  title: string;
  showNameDate: boolean;
  paperSize: PaperSize;
  themeId: ThemeId;
}

const TOOL_SLUG = 'printable-kids-maze-mini-sudoku-generator';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const DEFAULT_TITLES: Record<PuzzleType, string> = {
  maze: 'Kids Maze Adventure',
  'sudoku-4x4': '4×4 Kids Mini-Sudoku',
  'sudoku-6x6': '6×6 Junior Sudoku',
};

const DEFAULT_TITLE_SET = new Set<string>(Object.values(DEFAULT_TITLES));

const DEFAULT_FORM_STATE: KidsPuzzleFormState = {
  puzzleType: 'maze',
  difficulty: 'easy',
  puzzlesPerPage: 1,
  includeSolutions: true,
  seed: 482917315,
  title: DEFAULT_TITLES.maze,
  showNameDate: true,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_PUZZLE_TYPES = new Set<PuzzleType>(['maze', 'sudoku-4x4', 'sudoku-6x6']);
const VALID_DIFFICULTIES = new Set<DifficultyLevel>(['easy', 'medium', 'hard']);
const VALID_COUNTS = new Set<PuzzlesPerPage>([1, 2, 4]);

const PUZZLE_TYPE_OPTIONS: Array<{
  id: PuzzleType;
  label: string;
  hint: string;
}> = [
  { id: 'maze', label: 'Maze', hint: 'Crisp vector path' },
  { id: 'sudoku-4x4', label: '4×4 Kids Sudoku', hint: 'Digits 1–4 · 2×2 boxes' },
  { id: 'sudoku-6x6', label: '6×6 Junior Sudoku', hint: 'Digits 1–6 · 2×3 boxes' },
];

const DIFFICULTY_OPTIONS: Array<{ id: DifficultyLevel; label: string }> = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
];

const PUZZLES_PER_PAGE_OPTIONS: Array<{ id: PuzzlesPerPage; label: string }> = [
  { id: 1, label: '1 Large' },
  { id: 2, label: '2 Medium' },
  { id: 4, label: '4 Mini' },
];

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: KidsPuzzleFormState
): KidsPuzzleFormState {
  const puzzleType: PuzzleType =
    typeof raw.puzzleType === 'string' &&
    VALID_PUZZLE_TYPES.has(raw.puzzleType as PuzzleType)
      ? (raw.puzzleType as PuzzleType)
      : defaults.puzzleType;

  const difficulty: DifficultyLevel =
    typeof raw.difficulty === 'string' &&
    VALID_DIFFICULTIES.has(raw.difficulty as DifficultyLevel)
      ? (raw.difficulty as DifficultyLevel)
      : defaults.difficulty;

  const puzzlesPerPage: PuzzlesPerPage =
    typeof raw.puzzlesPerPage === 'number' &&
    VALID_COUNTS.has(raw.puzzlesPerPage as PuzzlesPerPage)
      ? (raw.puzzlesPerPage as PuzzlesPerPage)
      : defaults.puzzlesPerPage;

  const includeSolutions =
    typeof raw.includeSolutions === 'boolean'
      ? raw.includeSolutions
      : defaults.includeSolutions;

  const seed =
    typeof raw.seed === 'number' && Number.isFinite(raw.seed) && raw.seed > 0
      ? Math.floor(raw.seed)
      : defaults.seed;

  const title =
    typeof raw.title === 'string' ? raw.title.slice(0, 80) : defaults.title;

  const showNameDate =
    typeof raw.showNameDate === 'boolean' ? raw.showNameDate : defaults.showNameDate;

  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;

  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    puzzleType,
    difficulty,
    puzzlesPerPage,
    includeSolutions,
    seed,
    title,
    showNameDate,
    paperSize,
    themeId,
  };
}

function toSafeFilename(rawTitle: string): string {
  const slug = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    puzzleType,
    difficulty,
    puzzlesPerPage,
    includeSolutions,
    seed,
    title,
    showNameDate,
    paperSize,
    themeId,
  } = formState;

  const pageCount = includeSolutions ? 2 : 1;

  const puzzles = useMemo(
    () => generatePuzzleBatch(puzzleType, difficulty, puzzlesPerPage, seed),
    [puzzleType, difficulty, puzzlesPerPage, seed]
  );

  const updateFormField = useCallback(
    <K extends keyof KidsPuzzleFormState>(field: K, value: KidsPuzzleFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const handleSelectPuzzleType = useCallback(
    (nextType: PuzzleType) => {
      setFormState((prev) => {
        if (prev.puzzleType === nextType) return prev;
        const shouldAutoUpdateTitle =
          prev.title.trim() === '' || DEFAULT_TITLE_SET.has(prev.title.trim());
        return {
          ...prev,
          puzzleType: nextType,
          title: shouldAutoUpdateTitle ? DEFAULT_TITLES[nextType] : prev.title,
        };
      });
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  // Trim ref array cleanly whenever Page 2 Solutions is toggled on or off
  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleGenerateNewPuzzle = useCallback(() => {
    const nextSeed = createRandomSeed();
    setFormState((prev) => ({
      ...prev,
      seed: nextSeed === prev.seed ? nextSeed + 1 : nextSeed,
    }));
    const countLabel = puzzlesPerPage === 1 ? '1 new puzzle' : `${puzzlesPerPage} new puzzles`;
    showToast({
      tone: 'success',
      title: 'New puzzle generated',
      detail: `Created ${countLabel}${includeSolutions ? ' with updated Page 2 solutions.' : '.'}`,
    });
  }, [includeSolutions, puzzlesPerPage, setFormState, showToast]);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored default Maze worksheet, US Letter paper size, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    const activeRefs = svgRefs.current.slice(0, pageCount);
    const result = exportSvgStream(activeRefs, {
      pageSize: paper.id,
      widthPt: paper.widthPt,
      heightPt: paper.heightPt,
      filename: toSafeFilename(title),
      isProTheme: activeTheme.isPro,
    });

    if (result.pageCount === 0) {
      showToast({
        tone: 'error',
        title: 'No printable vector sheets found',
        detail: 'Unable to serialize SVG stream from the preview stage.',
      });
      return;
    }

    const sizeLabel = formatBytes(result.totalBytes);
    const proFlag = activeTheme.isPro ? 'Pro theme' : 'Free theme';

    if (result.mode === 'standalone') {
      showToast({
        tone: 'success',
        title: 'Vector SVG stream generated',
        detail: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${paper.shortLabel} · ${proFlag} · ${sizeLabel}`,
      });
    } else if (result.mode === 'iframe') {
      showToast({
        tone: 'info',
        title: 'Sent to PrintReady host',
        detail: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${paper.shortLabel} · ${sizeLabel}`,
      });
    } else if (result.mode === 'android') {
      showToast({
        tone: 'info',
        title: 'Sent to Android print bridge',
        detail: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${paper.shortLabel} · ${sizeLabel}`,
      });
    } else {
      showToast({
        tone: 'info',
        title: 'Sent to iOS print bridge',
        detail: `${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'} · ${paper.shortLabel} · ${sizeLabel}`,
      });
    }
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      className="w-full lg:w-auto min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">Download Vector PDF</span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Puzzle Setup */}
      <section aria-labelledby="section-puzzle" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-puzzle" className="text-xs font-semibold text-slate-900">
            1. Puzzle Setup
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Type */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Puzzle Type</span>
          <div role="radiogroup" aria-label="Puzzle type" className="space-y-1.5">
            {PUZZLE_TYPE_OPTIONS.map((opt) => {
              const isSelected = puzzleType === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectPuzzleType(opt.id)}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <span className="text-xs font-semibold whitespace-nowrap shrink-0">
                    {opt.label}
                  </span>
                  <span
                    className={`text-[11px] truncate min-w-0 ${
                      isSelected ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Difficulty */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Difficulty</span>
          <div
            role="group"
            aria-label="Difficulty"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {DIFFICULTY_OPTIONS.map((opt) => {
              const isSelected = difficulty === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateFormField('difficulty', opt.id)}
                  className={`min-h-[34px] px-2 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)] font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Puzzles per Page */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Puzzles per Page</span>
          <div
            role="group"
            aria-label="Puzzles per page"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {PUZZLES_PER_PAGE_OPTIONS.map((opt) => {
              const isSelected = puzzlesPerPage === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => updateFormField('puzzlesPerPage', opt.id)}
                  className={`min-h-[34px] px-2 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)] font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggle: Include Page 2 Solutions */}
        <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200">
          <div className="min-w-0">
            <span className="text-xs font-medium text-slate-900 block leading-snug">
              Include Page 2 Solutions
            </span>
            <span className="text-[11px] text-slate-500 block leading-snug mt-0.5">
              Adds a matching answer key sheet
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={includeSolutions}
            aria-label="Include Page 2 Solutions"
            onClick={() => updateFormField('includeSolutions', !includeSolutions)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
              includeSolutions ? 'bg-slate-900' : 'bg-slate-300'
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                includeSolutions ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Generate New Puzzle Action Button */}
        <button
          type="button"
          onClick={handleGenerateNewPuzzle}
          className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-white text-slate-900 border-[1.5px] border-slate-900 hover:bg-slate-50 active:bg-slate-100 text-sm font-semibold shadow-2xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Generate New Puzzle</span>
        </button>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Sheet Header */}
      <section aria-labelledby="section-header" className="space-y-3.5">
        <h2 id="section-header" className="text-xs font-semibold text-slate-900">
          2. Sheet Header
        </h2>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="worksheet-title" className="text-xs font-medium text-slate-700">
              Worksheet Title
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {title.length}/80
            </span>
          </div>
          <input
            id="worksheet-title"
            type="text"
            value={title}
            maxLength={80}
            onChange={(e) => updateFormField('title', e.target.value)}
            placeholder={DEFAULT_TITLES[puzzleType]}
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        <div className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200">
          <div className="min-w-0">
            <span className="text-xs font-medium text-slate-900 block leading-snug">
              Show Name &amp; Date Lines
            </span>
            <span className="text-[11px] text-slate-500 block leading-snug mt-0.5">
              Classroom fill-in header on Page 1
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={showNameDate}
            aria-label="Show Name and Date Lines"
            onClick={() => updateFormField('showNameDate', !showNameDate)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
              showNameDate ? 'bg-slate-900' : 'bg-slate-300'
            }`}
          >
            <span
              aria-hidden="true"
              className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                showNameDate ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            3. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 24–32 lb (90–120 gsm) matte paper
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; in your PDF viewer so maze walls, Sudoku subgrid
          borders, and 36 pt margins stay razor-sharp.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Reusable Dry-Erase Sleeves
          </strong>
          Slip printed sheets into clear sheet protectors so kids can practice mazes and
          mini-Sudokus again with dry-erase markers.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Page 2 Answer Key Printing
          </strong>
          Print Page 1 only for student copies and keep Page 2 handy for checking dashed maze
          paths and red Sudoku answers.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Printable Kids Maze & Mini-Sudoku Generator"
      toolSubtitle="Vector mazes, 4×4 & 6×6 Sudokus with answer keys"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <PuzzleCanvas
          title={title}
          showNameDate={showNameDate}
          puzzleType={puzzleType}
          difficulty={difficulty}
          puzzlesPerPage={puzzlesPerPage}
          includeSolutions={includeSolutions}
          puzzles={puzzles}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
