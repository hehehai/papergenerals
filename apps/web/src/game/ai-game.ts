/**
 * 人机对战 state: a plain, serialisable record of one game against the
 * built-in engine, persisted to localStorage (one save per 棋种) so a
 * refresh resumes it and the setup page can offer 「继续上一盘」.
 */
import {
  DEFAULT_VARIANT,
  ENGINE_LEVELS,
  type EndReason,
  type EngineLevel,
  type GameResult,
  isOnBoard,
  type Move,
  PROMOTION_PIECE_TYPES,
  type Side,
  type Variant,
  VARIANTS,
  variantInfo,
  variantOf,
} from "@papergenerals/game";
import {
  readJson,
  readString,
  removeKey,
  STORAGE_KEYS,
  writeJson,
  writeString,
} from "@/lib/storage";
import { runningClock, settleClocks, sideToMove } from "./clock";
import { replay } from "./replay";

export type SideChoice = Side | "random";

export interface AiTimeControl {
  initialMs: number;
  incrementMs: number;
}

export interface AiSettings {
  /** 棋种 (settings saved before variants are xiangqi). */
  variant: Variant;
  level: EngineLevel;
  side: SideChoice;
  timeControl: AiTimeControl | null;
}

export interface AiGameState {
  v: 1;
  id: string;
  /** 棋种. Games saved before variants have none: xiangqi (`variantOf`). */
  variant?: Variant;
  level: EngineLevel;
  /** What was picked on the setup screen (随机 re-rolls on 再来一局). */
  sideChoice: SideChoice;
  human: Side;
  timeControl: AiTimeControl | null;
  moves: Move[];
  /** Remaining ms per side at the start of the current turn. */
  clocks: Record<Side, number> | null;
  /** Epoch ms when the current turn's clock started running. */
  turnStartedAt: number;
  /** Results the move list can't express (resign, timeout). */
  ended: { result: GameResult; reason: EndReason } | null;
  hintsUsed: number;
  undosUsed: number;
  /** Epoch ms of the last save (orders 「继续上一盘」; none before saves per variant). */
  savedAt?: number;
}

/** Clock choices on the setup page (labels: `useGameWords().tc`). */
export const AI_TIME_CONTROLS: { value: AiTimeControl | null }[] = [
  { value: null },
  { value: { initialMs: 600_000, incrementMs: 0 } },
  { value: { initialMs: 300_000, incrementMs: 3000 } },
  { value: { initialMs: 900_000, incrementMs: 10_000 } },
];

export const DEFAULT_AI_SETTINGS: AiSettings = {
  variant: DEFAULT_VARIANT,
  level: "normal",
  side: "r",
  timeControl: null,
};

/**
 * One unfinished game per variant: `pg-ai-game:xiangqi`, `pg-ai-game:chess`.
 * Before that there was a single `pg-ai-game` (any variant, no `variant` =
 * xiangqi): it is moved to its variant's key on the first load.
 */
const LEGACY_GAME_KEY = STORAGE_KEYS.aiGameLegacy;
export const aiGameKey = (variant: Variant) =>
  `${STORAGE_KEYS.aiGamePrefix}${variant}`;
const SETTINGS_KEY = STORAGE_KEYS.aiSettings;

export function newAiGame(settings: AiSettings): AiGameState {
  const human: Side =
    settings.side === "random"
      ? Math.random() < 0.5
        ? "r"
        : "b"
      : settings.side;
  const tc = settings.timeControl;
  return {
    v: 1,
    id: Math.random().toString(36).slice(2, 10),
    variant: settings.variant,
    level: settings.level,
    sideChoice: settings.side,
    human,
    timeControl: tc,
    moves: [],
    clocks: tc ? { r: tc.initialMs, b: tc.initialMs } : null,
    turnStartedAt: Date.now(),
    ended: null,
    hintsUsed: 0,
    undosUsed: 0,
  };
}

export function settingsOf(game: AiGameState): AiSettings {
  return {
    variant: variantOf(game),
    level: game.level,
    side: game.sideChoice,
    timeControl: game.timeControl,
  };
}

const isSquare = (variant: Variant, s: unknown): s is [number, number] =>
  Array.isArray(s) &&
  s.length === 2 &&
  isOnBoard(variant, s as [number, number]);

/** A saved move of this variant (squares on its board, promotion only where allowed). */
const isMove = (variant: Variant, m: unknown): m is Move => {
  const move = m as Move | null;
  if (!isSquare(variant, move?.from) || !isSquare(variant, move?.to))
    return false;
  if (move.promotion === undefined) return true;
  return (
    variantInfo(variant).promotion &&
    PROMOTION_PIECE_TYPES.includes(move.promotion)
  );
};

/** A saved game parsed and checked; anything malformed or unreplayable is null. */
export function parseAiGame(raw: string | null): AiGameState | null {
  try {
    if (!raw) return null;
    const g = JSON.parse(raw) as AiGameState;
    if (g?.variant !== undefined && !variantInfo(g.variant)?.playable)
      return null;
    const variant = variantOf(g);
    if (
      g?.v !== 1 ||
      typeof g.id !== "string" ||
      !(g.level in ENGINE_LEVELS) ||
      (g.human !== "r" && g.human !== "b") ||
      !Array.isArray(g.moves) ||
      !g.moves.every((m) => isMove(variant, m))
    )
      return null;
    // Every move must replay legally.
    if (replay(g.moves, variant).game.moves.length !== g.moves.length)
      return null;
    return { ...g, variant };
  } catch {
    return null;
  }
}

/**
 * Move the old single save (`pg-ai-game`) to its variant's key, unless that
 * variant already has a newer save there. Malformed old saves are dropped.
 */
export function migrateLegacyAiGame() {
  const raw = readString(LEGACY_GAME_KEY);
  if (raw === null) return;
  const g = parseAiGame(raw);
  if (g && readString(aiGameKey(variantOf(g))) === null)
    writeString(aiGameKey(variantOf(g)), JSON.stringify(g));
  removeKey(LEGACY_GAME_KEY);
}

/** The saved game of `variant` (finished or not), or null. */
export function loadAiGame(variant: Variant): AiGameState | null {
  migrateLegacyAiGame();
  const g = parseAiGame(readString(aiGameKey(variant)));
  if (!g || variantOf(g) !== variant) return null;
  // The clock was paused while the page was closed.
  return { ...g, turnStartedAt: Date.now() };
}

/** Over by the moves (mate, draw rules) or by `ended` (resign, timeout). */
export function aiGameOver(game: AiGameState): boolean {
  return !!game.ended || replay(game.moves, variantOf(game)).game.over;
}

/** Unfinished saved games of every playable variant, last played first. */
export function unfinishedAiGames(): AiGameState[] {
  return VARIANTS.filter((v) => variantInfo(v).playable)
    .map((v) => loadAiGame(v))
    .filter((g): g is AiGameState => !!g && !aiGameOver(g))
    .sort((a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0));
}

/** Save `game` as its variant's game (replaces that variant's save). */
export function saveAiGame(game: AiGameState) {
  // (storage full / disabled: the game just won't survive a refresh)
  writeJson(aiGameKey(variantOf(game)), { ...game, savedAt: Date.now() });
}

/** Forget the saved game of `variant` (「结束这一盘」). */
export function clearAiGame(variant: Variant) {
  removeKey(aiGameKey(variant));
}

export function loadAiSettings(): AiSettings {
  const s = readJson(SETTINGS_KEY) as AiSettings | null;
  try {
    if (s && s.level in ENGINE_LEVELS)
      return {
        ...DEFAULT_AI_SETTINGS,
        ...s,
        // Only playable variants (and none saved before variants: xiangqi).
        variant: variantInfo(variantOf(s)).playable
          ? variantOf(s)
          : DEFAULT_VARIANT,
      };
  } catch {
    // not a settings object
  }
  return DEFAULT_AI_SETTINGS;
}

export function saveAiSettings(settings: AiSettings) {
  writeJson(SETTINGS_KEY, settings);
}

/** Remaining ms for `side` right now (null = untimed). */
export function aiRemainingMs(
  game: AiGameState,
  side: Side,
  turn: Side,
  running: boolean,
  now = Date.now()
): number | null {
  if (!game.clocks) return null;
  const base = game.clocks[side];
  if (!running || side !== turn) return base;
  return runningClock(base, game.turnStartedAt, now);
}

/**
 * The game with the running turn's clock settled up to `now` (leaving it for
 * the setup page: the time away is not counted when it is continued).
 */
export function pausedAiGame(game: AiGameState, now = Date.now()) {
  if (!game.clocks || game.ended) return game;
  return {
    ...game,
    clocks: settleClocks(
      game.clocks,
      sideToMove(game.moves.length),
      game.turnStartedAt,
      now
    ),
    turnStartedAt: now,
  };
}
