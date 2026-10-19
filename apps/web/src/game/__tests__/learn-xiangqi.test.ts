/**
 * 中国象棋新手教程: every step's position, right moves, scripted answers,
 * expected mistakes and quiz facts are checked against the rules; the
 * graduation game is won by an engine player; the dictionary and the audio
 * manifest agree (a line edited without regenerating its voice fails here).
 */
import {
  allLegalMoves,
  boardFromFen,
  createGame,
  engineSearch,
  type Move,
  tutorMove,
  xiangqiPositionProblems,
} from "@papergenerals/game";
import { mulberry32 } from "@papergenerals/game/xiangqi/engine/search";
import { describe, expect, it } from "vite-plus/test";
import manifest from "../learn/audio/xiangqi.json";
import {
  goalReached,
  judgePractice,
  quizRight,
  stepGame,
  whyIllegal,
} from "../learn/judge";
import { courseText, type Line } from "../learn/text";
import { LESSON_GROUPS, type PracticeStep } from "../learn/types";
import {
  type AudioManifest,
  LESSON_VOICES,
  type LessonLocale,
  lineFile,
  lineHash,
  lineObjectKey,
  TUTORIAL_MEDIA_PATH,
  voicedLines,
} from "../learn/voices";
import dictionary from "../learn/xiangqi.content";
import { mv, pt, XIANGQI_COURSE } from "../learn/xiangqi-course";

const { steps } = XIANGQI_COURSE;
const V = "xiangqi" as const;
const LOCALES: LessonLocale[] = ["zh", "en"];

/** The dictionary in one language, as plain strings (what the page gets). */
function localize(v: unknown, locale: LessonLocale): unknown {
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
) as Record<LessonLocale, ReturnType<typeof courseText>>;

const lineFor = (
  stepId: string,
  reason: string,
  l: LessonLocale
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

describe("xiangqi course: structure and words", () => {
  it("has unique ids in group order and about 15–20 steps", () => {
    const ids = steps.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(steps.length).toBeGreaterThanOrEqual(15);
    const order = steps.map((s) => LESSON_GROUPS.indexOf(s.group));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(steps.at(-1)!.kind).toBe("battle");
  });

  it("every step has a title and lines in both languages", () => {
    for (const l of LOCALES)
      for (const s of steps) {
        const t = texts[l].steps[s.id];
        expect(t, `${l} ${s.id}`).toBeTruthy();
        expect(t!.title.length, `${l} ${s.id} title`).toBeGreaterThan(1);
        expect(t!.say.length, `${l} ${s.id} say`).toBeGreaterThan(0);
        for (const line of [...t!.say, ...t!.done])
          expect(line.text.length, line.key).toBeGreaterThan(1);
        if (s.kind !== "explain")
          expect(t!.task, `${l} ${s.id} task`).toBeTruthy();
        if (s.kind === "practice")
          expect(t!.stages.length, `${l} ${s.id} stages`).toBe(
            s.stages.length - 1
          );
        if (s.kind === "quiz" && "choice" in s.answer)
          expect(t!.options.length).toBeGreaterThan(s.answer.choice);
      }
  });

  it("English lines have no Chinese except piece characters", () => {
    const allowed = /^[帅仕相马车炮兵将士象卒日田]+$/;
    for (const line of voicedLines(dictionary.content, "en")) {
      const hits = line.text.match(/[㐀-鿿]+/g) ?? [];
      for (const h of hits) expect(h, line.key).toMatch(allowed);
    }
  });
});

describe("xiangqi course: positions and moves", () => {
  it("every position can come up in a game", () => {
    for (const s of steps) {
      const { board, turn } = boardFromFen(s.fen);
      expect(xiangqiPositionProblems(board, turn), s.id).toEqual([]);
      expect(() => createGame(V, s.fen)).not.toThrow();
    }
  });

  it("marks stay on the board", () => {
    const inside = ([x, y]: readonly [number, number]) =>
      x >= 0 && x <= 8 && y >= 0 && y <= 9;
    for (const s of steps) {
      const marks = [
        ...(s.marks ?? []),
        ...(s.kind === "practice"
          ? s.stages.flatMap((st) => st.marks ?? [])
          : []),
      ];
      for (const m of marks) {
        const squares = "at" in m ? m.at : [m.from, m.to];
        for (const q of squares) expect(inside(q), s.id).toBe(true);
      }
    }
  });

  it("explain demos are legal moves", () => {
    for (const s of steps)
      if (s.kind === "explain" && s.demo)
        expect(() => stepGame(V, s, s.demo)).not.toThrow();
  });

  for (const s of steps.filter((x): x is PracticeStep => x.kind === "practice"))
    it(`practice ${s.id}: right moves, answers and mistakes`, () => {
      let moves: Move[] = [];
      s.stages.forEach((stage, i) => {
        const game = stepGame(V, s, moves);
        expect(game.over, `${s.id} stage ${i} not over`).toBe(false);
        // The right moves are legal and accepted.
        const right =
          "moves" in stage.goal
            ? stage.goal.moves
            : allLegalMoves(game.board, game.turn).filter((m) =>
                goalReached(stage.goal, m, stepGame(V, s, [...moves, m]))
              );
        expect(
          right.length,
          `${s.id} stage ${i} has a solution`
        ).toBeGreaterThan(0);
        for (const m of right) {
          expect(
            whyIllegal(V, game.board, game.turn, m),
            `${s.id} ${i}`
          ).toBeNull();
          expect(
            judgePractice(V, s, i, game, m).ok,
            `${s.id} ${i} accepts`
          ).toBe(true);
        }
        // The expected mistakes get the right explanation, and it has words.
        for (const mistake of s.mistakes ?? []) {
          if ((mistake.stage ?? 0) !== i) continue;
          const v = judgePractice(V, s, i, game, mistake.move);
          expect(
            v.ok,
            `${s.id} ${i} rejects ${JSON.stringify(mistake.move)}`
          ).toBe(false);
          if (!v.ok) {
            expect(v.reason, `${s.id} stage ${i}`).toBe(mistake.reason);
            for (const l of LOCALES)
              expect(
                lineFor(s.id, v.reason, l),
                `${l} words for ${v.reason}`
              ).toBeTruthy();
          }
        }
        // Every way to go wrong has words (legal moves that aren't the task too).
        for (const m of allLegalMoves(game.board, game.turn)) {
          const v = judgePractice(V, s, i, game, m);
          if (!v.ok)
            for (const l of LOCALES)
              expect(
                lineFor(s.id, v.reason, l),
                `${l} ${s.id} ${v.reason}`
              ).toBeTruthy();
        }
        const step = right[0]!;
        moves = [...moves, step];
        if (stage.reply) {
          const after = stepGame(V, s, moves);
          expect(
            whyIllegal(V, after.board, after.turn, stage.reply),
            `${s.id} reply ${i}`
          ).toBeNull();
          moves = [...moves, stage.reply];
        } else
          expect(i, `${s.id}: only the last stage has no answer`).toBe(
            s.stages.length - 1
          );
      });
    });

  it("应将: each of the three ways out is possible and has words", () => {
    const s = steps.find((x) => x.id === "escape") as PracticeStep;
    const game = stepGame(V, s);
    expect(game.inCheck).toBe(true);
    const outcomes = new Set(
      allLegalMoves(game.board, game.turn).map((m) => s.outcome!(m, game.board))
    );
    expect([...outcomes].sort()).toEqual(["block", "capture", "move"]);
    for (const l of LOCALES)
      for (const k of outcomes)
        expect(texts[l].steps.escape!.outcomes[k]).toBeTruthy();
  });
});

describe("xiangqi course: quizzes tell the truth", () => {
  const quiz = (id: string) => {
    const s = steps.find((x) => x.id === id)!;
    if (s.kind !== "quiz") throw new Error(id);
    return s;
  };

  it("谁在将军: only the cannon gives check", () => {
    const s = quiz("who-checks");
    const game = stepGame(V, s);
    expect(game.inCheck).toBe(true);
    expect(quizRight(s, { square: pt("e2") })).toBe(true);
    expect(quizRight(s, { square: pt("a1") })).toBe(false);
    // Taking any other red piece away leaves the check; taking the cannon ends it.
    const { board, turn } = boardFromFen(s.fen);
    for (const [y, row] of board.entries())
      row.forEach((p, x) => {
        if (!p || p.side !== "r" || p.type === "K") return;
        const without = board.map((r) => r.slice());
        without[y]![x] = null;
        const stillCheck = createGame(V, positionOf(without, turn)).inCheck;
        expect(stillCheck, `${p.type} at ${x},${y}`).toBe(
          !(x === 4 && y === 2)
        );
      });
  });

  it("将帅不能见面: the horse may not leave the file", () => {
    const s = quiz("flying");
    const game = stepGame(V, s);
    for (const to of ["c5", "g5", "c3", "g3", "d2", "f2"])
      expect(whyIllegal(V, game.board, "r", mv(`e4${to}`)), to).toBe(
        "flying_general"
      );
    expect(allLegalMoves(game.board, "r").some((m) => m.from[1] === 4)).toBe(
      false
    );
    expect(quizRight(s, { choice: 1 })).toBe(true);
    expect(quizRight(s, { choice: 0 })).toBe(false);
  });

  it("将死: black is mated", () => {
    const game = stepGame(V, quiz("checkmate"));
    expect(game.over && game.reason).toBe("checkmate");
    expect(game.result).toBe("r");
  });

  it("困毙: black has no move, not in check, and loses", () => {
    const game = stepGame(V, quiz("stalemate"));
    expect(game.inCheck).toBe(false);
    expect(game.over && game.reason).toBe("stalemate");
    expect(game.result).toBe("r");
    expect(quizRight(quiz("stalemate"), { choice: 0 })).toBe(true);
  });
});

/** FEN of a board (positionKey without importing it twice). */
function positionOf(
  board: ReturnType<typeof boardFromFen>["board"],
  turn: "r" | "b"
) {
  const letters: Record<string, string> = {
    K: "k",
    A: "a",
    B: "b",
    N: "n",
    R: "r",
    C: "c",
    P: "p",
  };
  const rows: string[] = [];
  for (let y = 9; y >= 0; y--) {
    let row = "";
    let empty = 0;
    for (let x = 0; x < 9; x++) {
      const p = board[y]![x];
      if (!p) {
        empty++;
        continue;
      }
      if (empty) row += empty;
      empty = 0;
      const ch = letters[p.type]!;
      row += p.side === "r" ? ch.toUpperCase() : ch;
    }
    if (empty) row += empty;
    rows.push(row);
  }
  return `${rows.join("/")} ${turn === "r" ? "w" : "b"}`;
}

describe("xiangqi course: graduation game", () => {
  it("an engine player beats the teaching computer every time", () => {
    const s = steps.find((x) => x.kind === "battle")!;
    if (s.kind !== "battle") throw new Error("no battle");
    const lengths: number[] = [];
    for (let seed = 1; seed <= 8; seed++) {
      const rng = mulberry32(seed);
      const moves: Move[] = [];
      let game = stepGame(V, s);
      while (!game.over && moves.length < 80) {
        const move =
          game.turn === s.side
            ? engineSearch(V, moves, { depth: 5, seed }, s.fen).move!
            : tutorMove(V, s.fen, moves, { rng })!;
        moves.push(move);
        game = stepGame(V, s, moves);
      }
      expect(game.result, `seed ${seed}`).toBe(s.side);
      lengths.push(moves.length);
    }
    expect(Math.max(...lengths)).toBeLessThan(40);
  });
});

describe("xiangqi course: voices", () => {
  const m = manifest as AudioManifest;

  it("every voiced line has a recording of exactly these words", () => {
    for (const l of LOCALES) {
      const lines = voicedLines(dictionary.content, l);
      expect(lines.length).toBeGreaterThan(100);
      const stale: string[] = [];
      for (const line of lines) {
        const want = lineFile(
          line.key,
          lineHash(line.text, LESSON_VOICES[l][line.who])
        );
        const got = m.lines[l][line.key];
        if (got?.file !== want) stale.push(`${l} ${line.key}`);
        else expect(got.ms, line.key).toBeGreaterThan(300);
      }
      // Run `pnpm --filter web tutorial:audio` after changing the words.
      expect(stale).toEqual([]);
      expect(Object.keys(m.lines[l]).sort()).toEqual(
        lines.map((x) => x.key).sort()
      );
    }
  });

  it("the page finds every line under the same key as the recording", () => {
    for (const l of LOCALES) {
      const t = texts[l];
      const keys = new Set<string>();
      const add = (x: Line | null | undefined) => x && keys.add(x.key);
      for (const s of Object.values(t.steps)) {
        [...s.say, ...s.done, ...s.stages.flatMap((st) => st.say)].forEach(add);
        add(s.hint);
        Object.values(s.wrong).forEach(add);
        Object.values(s.outcomes).forEach(add);
      }
      Object.values(t.why).forEach(add);
      t.cheer.forEach(add);
      [t.quizWrong, t.squareWrong, t.notMate, t.notCheck].forEach(add);
      [t.battle.lostPiece, t.battle.lose, ...t.battle.win].forEach(add);
      expect([...keys].sort()).toEqual(
        voicedLines(dictionary.content, l)
          .map((x) => x.key)
          .sort()
      );
    }
  });

  it("every file is served by /media/tutorial/... (media.ts)", () => {
    for (const l of LOCALES)
      for (const { file } of Object.values(m.lines[l])) {
        const key = lineObjectKey("xiangqi", l, file);
        expect(TUTORIAL_MEDIA_PATH.exec(`/media/${key}`)?.[1], file).toBe(key);
      }
    expect(
      TUTORIAL_MEDIA_PATH.test("/media/tutorial/xiangqi/zh/../x.mp3")
    ).toBe(false);
    expect(TUTORIAL_MEDIA_PATH.test("/media/tutorial/go/zh/a-1.mp3")).toBe(
      false
    );
  });

  it("a changed word would be noticed", () => {
    const line = voicedLines(dictionary.content, "zh")[0]!;
    const voice = LESSON_VOICES.zh[line.who];
    expect(lineHash(`${line.text}！`, voice)).not.toBe(
      lineHash(line.text, voice)
    );
    expect(lineHash(line.text, { ...voice, rate: "+0%" })).not.toBe(
      lineHash(line.text, voice)
    );
  });
});
