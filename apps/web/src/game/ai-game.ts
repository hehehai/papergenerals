/**
 * 人机对战 state: a plain, serialisable record of one game against the
 * built-in engine, persisted to localStorage so a refresh resumes it.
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
  variantInfo,
  variantOf,
} from "@papergenerals/game";
import { replay } from "./replay";

export type SideChoice = Side | "random";

export interface AiTimeControl {
  initialMs: number;
  incrementMs: number;
}

export interface AiSettings {
  /** 棋种 (no picker yet: always xiangqi; settings saved before are xiangqi). */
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

const GAME_KEY = "pg-ai-game";
const SETTINGS_KEY = "pg-ai-settings";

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

/** Load the saved game; anything malformed or unreplayable is dropped. */
export function loadAiGame(): AiGameState | null {
  try {
    const raw = localStorage.getItem(GAME_KEY);
    if (!raw) return null;
    const g = JSON.parse(raw) as AiGameState;
    if (g?.variant !== undefined && !variantInfo(g.variant)?.playable)
      return null;
    const variant = variantOf(g);
    if (
      g?.v !== 1 ||
      !(g.level in ENGINE_LEVELS) ||
      (g.human !== "r" && g.human !== "b") ||
      !Array.isArray(g.moves) ||
      !g.moves.every((m) => isMove(variant, m))
    )
      return null;
    // Every move must replay legally.
    if (replay(g.moves, variant).game.moves.length !== g.moves.length)
      return null;
    // The clock was paused while the page was closed.
    return { ...g, variant, turnStartedAt: Date.now() };
  } catch {
    return null;
  }
}

export function saveAiGame(game: AiGameState | null) {
  try {
    if (game) localStorage.setItem(GAME_KEY, JSON.stringify(game));
    else localStorage.removeItem(GAME_KEY);
  } catch {
    // storage full / disabled: the game just won't survive a refresh
  }
}

export function loadAiSettings(): AiSettings {
  try {
    const s = JSON.parse(
      localStorage.getItem(SETTINGS_KEY) ?? "null"
    ) as AiSettings | null;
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
    // ignore
  }
  return DEFAULT_AI_SETTINGS;
}

export function saveAiSettings(settings: AiSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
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
  return Math.max(0, base - (now - game.turnStartedAt));
}
