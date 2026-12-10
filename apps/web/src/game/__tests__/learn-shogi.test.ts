/**
 * 日本将棋新手教程: every step's position, right moves, scripted replies,
 * promotion choices, captures/drops, expected mistakes, two taboos (Nifu &
 * Uchifuzume), and Atama-kin 1-move checkmate are verified against the real
 * ShogiGame rules engine, and all three locales (zh / en / ja) are checked.
 */
import {
  type Move,
  ShogiGame,
  parseSfen,
  shogiPositionProblems,
  whyIllegalShogi,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import {
  goalReached,
  judgePractice,
  quizRight,
  stepGame,
  whyIllegal,
} from "../learn/judge";
import dictionary from "../learn/shogi.content";
import { SHOGI_COURSE, dropMv, mv } from "../learn/shogi-course";
import { courseText, type Line } from "../learn/text";
import { LESSON_GROUPS, type PracticeStep } from "../learn/types";

const { steps } = SHOGI_COURSE;
const V = "shogi" as const;
const LOCALES = ["zh", "en", "ja"] as const;
type Locale = (typeof LOCALES)[number];

function localize(v: unknown, locale: Locale): unknown {
  if (Array.isArray(v)) return v.map((x) => localize(x, locale));
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (o.nodeType === "translation")
      return (o.translation as Record<string, unknown>)[locale];
    return Object.fromEntries(
      Object.entries(o).map(([k, x]) => [k, localize(x, locale)])
    );
  }
  return v;
}

const texts = Object.fromEntries(
  LOCALES.map((l) => [l, courseText(localize(dictionary.content, l))])
) as Record<Locale, ReturnType<typeof courseText>>;

const lineFor = (
  stepId: string,
  reason: string,
  l: Locale
): Line | undefined => {
  const t = texts[l];
  return (
    t.steps[stepId]!.wrong[reason] ??
    (reason === "not_mate"
      ? t.notMate
      : reason === "not_check"
        ? t.notCheck
        : t.why[reason])
  );
};

const step = (id: string) => {
  const s = steps.find((x) => x.id === id);
  if (!s) throw new Error(`Missing step: ${id}`);
  return s;
};

describe("shogi course: structure and trilingual dictionary", () => {
  it("has 6–8 unique steps in group order", () => {
    const ids = steps.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(steps.length).toBeGreaterThanOrEqual(6);
    expect(steps.length).toBeLessThanOrEqual(8);
    let lastGroup = -1;
    for (const s of steps) {
      const g = LESSON_GROUPS.indexOf(s.group);
      expect(g, s.id).toBeGreaterThanOrEqual(lastGroup);
      lastGroup = g;
    }
  });

  it("every step has valid SFEN with zero position problems", () => {
    for (const s of steps) {
      const parsed = parseSfen(s.fen);
      expect(
        shogiPositionProblems(parsed.board, parsed.hands, parsed.turn),
        s.id
      ).toEqual([]);
      const game = stepGame(V, s);
      expect(game).toBeInstanceOf(ShogiGame);
      expect(game.over, s.id).toBe(false);
    }
  });

  it("all three locales (zh, en, ja) have non-empty copy for every step", () => {
    for (const l of LOCALES) {
      const t = texts[l];
      for (const s of steps) {
        const st = t.steps[s.id];
        expect(st, `${l}.${s.id}`).toBeDefined();
        expect(st!.title.trim().length, `${l}.${s.id}.title`).toBeGreaterThan(
          0
        );
        expect(st!.say.length, `${l}.${s.id}.say`).toBeGreaterThan(0);
        for (const x of st!.say)
          expect(x.text.trim().length).toBeGreaterThan(0);
        if (s.kind === "practice") {
          expect(st!.task?.trim().length, `${l}.${s.id}.task`).toBeGreaterThan(
            0
          );
          expect(st!.stages.length, `${l}.${s.id}.stages`).toBe(
            s.stages.length - 1
          );
          expect(st!.done.length, `${l}.${s.id}.done`).toBeGreaterThan(0);
        }
        if (s.kind === "quiz" && "choice" in s.answer) {
          expect(st!.options.length).toBeGreaterThanOrEqual(3);
          expect(s.answer.choice).toBeLessThan(st!.options.length);
        }
      }
    }
  });

  it("English dictionary contains no Chinese or Japanese characters", () => {
    const enJson = JSON.stringify(localize(dictionary.content, "en"));
    expect(enJson).not.toMatch(/[\u3040-\u30ff\u3400-\u9fff]/);
  });
});

describe("shogi course: every practice step & mistake verified by ShogiGame", () => {
  const practiceSteps = steps.filter(
    (s): s is PracticeStep => s.kind === "practice"
  );

  for (const s of practiceSteps) {
    it(`${s.id}: every stage solution is legal and completes the step`, () => {
      const played: Move[] = [];
      for (let i = 0; i < s.stages.length; i++) {
        const stage = s.stages[i]!;
        const game = stepGame(V, s, played);
        const candidates =
          "moves" in stage.goal
            ? stage.goal.moves
            : stage.hint
              ? [stage.hint]
              : [];
        expect(candidates.length, `${s.id}#${i}`).toBeGreaterThan(0);
        for (const move of candidates) {
          const verdict = judgePractice(V, s, i, game, move);
          expect(verdict.ok, `${s.id}#${i} ${JSON.stringify(move)}`).toBe(true);
          if (verdict.ok) {
            expect(goalReached(stage.goal, move, verdict.after)).toBe(true);
          }
        }
        // Advance along the first candidate + scripted reply
        const main = stage.hint ?? candidates[0]!;
        played.push(main);
        if (stage.reply) {
          const afterPlayer = stepGame(V, s, played);
          expect(
            whyIllegal(V, afterPlayer, stage.reply),
            `${s.id}#${i} reply`
          ).toBeNull();
          played.push(stage.reply);
        }
      }
    });

    if (s.mistakes?.length) {
      it(`${s.id}: expected mistakes return exact reasons with trilingual lines`, () => {
        for (const m of s.mistakes!) {
          const targetStage = m.stage ?? 0;
          const played: Move[] = [];
          for (let i = 0; i < targetStage; i++) {
            const st = s.stages[i]!;
            const main =
              st.hint ?? ("moves" in st.goal ? st.goal.moves[0]! : undefined);
            if (!main) throw new Error(`No main move for ${s.id}#${i}`);
            played.push(main);
            if (st.reply) played.push(st.reply);
          }
          const game = stepGame(V, s, played);
          const verdict = judgePractice(V, s, targetStage, game, m.move);
          expect(verdict.ok, `${s.id} mistake`).toBe(false);
          if (!verdict.ok) {
            expect(verdict.reason, `${s.id} reason`).toBe(m.reason);
            for (const l of LOCALES) {
              expect(
                lineFor(s.id, verdict.reason, l)?.text.trim().length,
                `${l}.${s.id}.${verdict.reason}`
              ).toBeGreaterThan(0);
            }
          }
        }
      });
    }
  }

  it("promotion step: Tokin, Dragon and Horse actually flip on the board", () => {
    const s = step("promotion") as PracticeStep;
    const g = stepGame(V, s, [
      mv("5d", "5c", { promote: true }),
      mv("9a", "8a"),
      mv("2d", "2c", { promote: true }),
      mv("8a", "9a"),
      mv("7d", "6c", { promote: true }),
    ]);
    // 5c = [4,6], 2c = [7,6], 6c = [3,6]
    expect(g.board[6]![4]?.type).toBe("+P");
    expect(g.board[6]![7]?.type).toBe("+R");
    expect(g.board[6]![3]?.type).toBe("+B");
  });

  it("capture-drop step: captured Gold enters hand and drops onto 5c", () => {
    const s = step("capture-drop") as PracticeStep;
    const afterCapture = stepGame(V, s, [
      mv("3f", "3d"),
      mv("5a", "4a"),
    ]) as ShogiGame;
    expect(afterCapture.hands.r.G).toBe(1);
    const afterDrop = stepGame(V, s, [
      mv("3f", "3d"),
      mv("5a", "4a"),
      dropMv("G", "5c"),
    ]) as ShogiGame;
    expect(afterDrop.hands.r.G).toBe(0);
    expect(afterDrop.board[6]![4]?.type).toBe("G");
    expect(afterDrop.board[6]![4]?.side).toBe("r");
  });

  it("taboos step: position demonstrates real Nifu & Uchifuzume and quiz works", () => {
    const s = step("taboos");
    if (s.kind !== "quiz") throw new Error("expected quiz");
    const g = stepGame(V, s) as ShogiGame;
    expect(whyIllegalShogi(g.board, g.hands, "r", dropMv("P", "5e"))).toBe(
      "nifu"
    );
    expect(whyIllegalShogi(g.board, g.hands, "r", dropMv("P", "1b"))).toBe(
      "uchifuzume"
    );
    expect(quizRight(s, { choice: 1 })).toBe(true);
    expect(quizRight(s, { choice: 0 })).toBe(false);
    expect(quizRight(s, { choice: 2 })).toBe(false);
  });

  it("tsume-atamakin step: G*5b is a 1-move checkmate", () => {
    const s = step("tsume-atamakin") as PracticeStep;
    const g = stepGame(V, s);
    const verdict = judgePractice(V, s, 0, g, dropMv("G", "5b"));
    expect(verdict.ok).toBe(true);
    if (verdict.ok) {
      expect(verdict.after.over).toBe(true);
      expect(verdict.after.result).toBe("r");
      expect(verdict.after.reason).toBe("checkmate");
    }
  });
});
