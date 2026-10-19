/**
 * A course dictionary (as returned by useIntlayer: Intlayer nodes with
 * `.value`) turned into plain strings, with each voiced line's key — the
 * same keys as `voicedLines()` (voices.ts), so a line finds its recording.
 */
import type { Speaker } from "./types";

export interface Line {
  /** Dictionary path joined with "-" (`steps-horse-say-0`): the audio key. */
  key: string;
  who: Speaker;
  text: string;
}

export interface StepText {
  title: string;
  say: Line[];
  task: string | null;
  stages: { say: Line[]; task: string | null }[];
  done: Line[];
  hint: Line | null;
  wrong: Record<string, Line>;
  options: string[];
  outcomes: Record<string, Line>;
}

export interface CourseText {
  steps: Record<string, StepText>;
  why: Record<string, Line>;
  cheer: Line[];
  quizWrong: Line;
  squareWrong: Line;
  notMate: Line;
  notCheck: Line;
  /** `draw`: chess only (a stalemate or another draw in the graduation game). */
  battle: { lostPiece: Line; win: Line[]; lose: Line; draw: Line | null };
}

type Node = unknown;

/** The string of an Intlayer node / plain string. */
export function str(v: Node): string {
  if (typeof v === "string") return v;
  if (v && typeof v === "object" && "value" in v)
    return String((v as { value: unknown }).value ?? "");
  return v == null ? "" : String(v);
}

const asObj = (v: Node) =>
  (v && typeof v === "object" ? v : {}) as Record<string, Node>;
const asArr = (v: Node) => (Array.isArray(v) ? (v as Node[]) : []);

function line(v: Node, key: string): Line {
  const o = asObj(v);
  const who = str(o.who) === "b" ? "b" : "a";
  return { key, who, text: str(o.text) };
}

const lines = (v: Node, key: string) =>
  asArr(v).map((x, i) => line(x, `${key}-${i}`));

function lineMap(v: Node, key: string): Record<string, Line> {
  return Object.fromEntries(
    Object.entries(asObj(v)).map(([k, x]) => [k, line(x, `${key}-${k}`)])
  );
}

function stepText(v: Node, id: string): StepText {
  const o = asObj(v);
  const base = `steps-${id}`;
  return {
    title: str(o.title),
    say: lines(o.say, `${base}-say`),
    task: o.task ? str(o.task) : null,
    stages: asArr(o.stages).map((s, i) => ({
      say: lines(asObj(s).say, `${base}-stages-${i}-say`),
      task: asObj(s).task ? str(asObj(s).task) : null,
    })),
    done: lines(o.done, `${base}-done`),
    hint: o.hint ? line(o.hint, `${base}-hint`) : null,
    wrong: lineMap(o.wrong, `${base}-wrong`),
    options: asArr(o.options).map(str),
    outcomes: lineMap(o.outcomes, `${base}-outcomes`),
  };
}

/** Normalize a course dictionary's content. */
export function courseText(content: Node): CourseText {
  const c = asObj(content);
  const battle = asObj(c.battle);
  return {
    steps: Object.fromEntries(
      Object.entries(asObj(c.steps)).map(([id, s]) => [id, stepText(s, id)])
    ),
    why: lineMap(c.why, "why"),
    cheer: lines(c.cheer, "cheer"),
    quizWrong: line(c.quizWrong, "quizWrong"),
    squareWrong: line(c.squareWrong, "squareWrong"),
    notMate: line(c.notMate, "notMate"),
    notCheck: line(c.notCheck, "notCheck"),
    battle: {
      lostPiece: line(battle.lostPiece, "battle-lostPiece"),
      win: lines(battle.win, "battle-win"),
      lose: line(battle.lose, "battle-lose"),
      draw: battle.draw ? line(battle.draw, "battle-draw") : null,
    },
  };
}
