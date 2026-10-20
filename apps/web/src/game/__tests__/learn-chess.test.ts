/**
 * 国际象棋新手教程: every step's position, right moves, scripted answers,
 * expected mistakes and quiz facts are checked against the rules (castling,
 * en passant and promotion included); the graduation game is won by an
 * engine player; the dictionary and the audio manifest agree; TTS reading
 * overrides change what is read and the file hash, not what is shown.
 */
import {
  type Board,
  ChessGame,
  createGame,
  engineSearch,
  legalMovesOf,
  type Move,
  PROMOTION_PIECE_TYPES,
  type Side,
  tutorMove,
} from "@papergenerals/game";
import { mulberry32 } from "@papergenerals/game/xiangqi/engine/search";
import { describe, expect, it } from "vite-plus/test";
import manifest from "../learn/audio/chess.json";
import dictionary from "../learn/chess.content";
import { CHESS_COURSE, mv, pos, sq } from "../learn/chess-course";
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
  applyReadings,
  type AudioManifest,
  LESSON_VOICES,
  type LessonLocale,
  lineFile,
  lineHash,
  lineObjectKey,
  readingsFor,
  spokenText,
  TTS_READINGS,
  TUTORIAL_MEDIA_PATH,
  voicedLines,
} from "../learn/voices";

const { steps } = CHESS_COURSE;
const V = "chess" as const;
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

const step = (id: string) => {
  const s = steps.find((x) => x.id === id);
  if (!s) throw new Error(id);
  return s;
};

/**
 * Why a position could not come up in a game (empty when it could): one
 * king each, kings apart, no pawns on the first / last rank, the side that
 * just moved not in check, castling rights with the king and rook at home,
 * an en passant square behind a pawn that just moved two squares.
 */
function chessPositionProblems(fen: string): string[] {
  const out: string[] = [];
  const game = new ChessGame(fen);
  const { board, turn } = game;
  const all = board.flatMap((row, y) =>
    row.flatMap((p, x) => (p ? [{ ...p, x, y }] : []))
  );
  const kings = (s: Side) => all.filter((p) => p.type === "K" && p.side === s);
  if (kings("r").length !== 1) out.push("white needs one king");
  if (kings("b").length !== 1) out.push("black needs one king");
  const [wk] = kings("r");
  const [bk] = kings("b");
  if (wk && bk && Math.abs(wk.x - bk.x) <= 1 && Math.abs(wk.y - bk.y) <= 1)
    out.push("kings touch");
  if (all.some((p) => p.type === "P" && (p.y === 0 || p.y === 7)))
    out.push("pawn on the first / last rank");
  // The side that just moved may not be in check.
  const parts = fen.split(" ");
  const flipped = [
    parts[0],
    parts[1] === "w" ? "b" : "w",
    "-",
    "-",
    "0",
    "1",
  ].join(" ");
  if (new ChessGame(flipped).inCheck) out.push("side not to move in check");
  const castling = parts[2] ?? "-";
  const home = (type: string, side: Side, x: number, y: number) =>
    all.some(
      (p) => p.type === type && p.side === side && p.x === x && p.y === y
    );
  for (const ch of castling.replace("-", "")) {
    const side: Side = ch === ch.toUpperCase() ? "r" : "b";
    const y = side === "r" ? 0 : 7;
    const rookX = ch.toUpperCase() === "K" ? 7 : 0;
    if (!home("K", side, 4, y) || !home("R", side, rookX, y))
      out.push(`castling ${ch} without king / rook at home`);
  }
  const ep = parts[3] ?? "-";
  if (ep !== "-") {
    const [x, y] = sq(ep);
    const pawnY = turn === "r" ? y - 1 : y + 1;
    if (!home("P", turn === "r" ? "b" : "r", x, pawnY))
      out.push("en passant square without the pawn");
  }
  return out;
}

describe("chess course: structure and words", () => {
  it("has unique ids in group order and about 15–20 steps", () => {
    const ids = steps.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(steps.length).toBeGreaterThanOrEqual(15);
    expect(steps.length).toBeLessThanOrEqual(20);
    const order = steps.map((s) => LESSON_GROUPS.indexOf(s.group));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(steps.at(-1)!.kind).toBe("battle");
    // The special moves all have their lesson.
    for (const id of ["castling", "castle-rules", "en-passant", "promotion"])
      expect(ids).toContain(id);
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
    // No dictionary entry without a step.
    for (const l of LOCALES)
      expect(Object.keys(texts[l].steps).sort()).toEqual(
        steps.map((s) => s.id).sort()
      );
  });

  it("English lines have no Chinese at all", () => {
    for (const line of voicedLines(dictionary.content, "en", V))
      expect(line.text, line.key).not.toMatch(/[㐀-鿿]/);
    for (const s of Object.values(texts.en.steps))
      for (const x of [s.title, s.task ?? "", ...s.options])
        expect(x).not.toMatch(/[㐀-鿿]/);
  });

  it("the graduation game has words for a draw (stalemate)", () => {
    for (const l of LOCALES) expect(texts[l].battle.draw?.text).toBeTruthy();
  });
});

describe("chess course: positions and moves", () => {
  it("pos() writes the FEN fields", () => {
    expect(pos("w", "Ke1 Rh1", "ke8", { castling: "K" })).toBe(
      "4k3/8/8/8/8/8/8/4K2R w K - 0 1"
    );
    expect(() => pos("w", "Ke1 ke2", "ke8")).toThrow();
    expect(mv("b7b8q")).toEqual({ from: [1, 6], to: [1, 7], promotion: "Q" });
  });

  it("every position can come up in a game", () => {
    for (const s of steps) {
      expect(chessPositionProblems(s.fen), s.id).toEqual([]);
      const game = createGame(V, s.fen);
      // Only quizzes show a finished game (checkmate, stalemate).
      if (s.kind !== "quiz") expect(game.over, s.id).toBe(false);
    }
  });

  it("marks stay on the board", () => {
    const inside = ([x, y]: readonly [number, number]) =>
      x >= 0 && x <= 7 && y >= 0 && y <= 7;
    for (const s of steps) {
      const marks = [
        ...(s.marks ?? []),
        ...(s.kind === "practice"
          ? s.stages.flatMap((st) => st.marks ?? [])
          : []),
      ];
      for (const m of marks) {
        const squares =
          "at" in m
            ? m.at
            : [m.from, m.to, ...(m.kind === "arrow" && m.via ? [m.via] : [])];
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
            : legalMovesOf(game).filter((m) =>
                goalReached(stage.goal, m, stepGame(V, s, [...moves, m]))
              );
        expect(
          right.length,
          `${s.id} stage ${i} has a solution`
        ).toBeGreaterThan(0);
        for (const m of right) {
          expect(whyIllegal(V, game, m), `${s.id} ${i}`).toBeNull();
          expect(
            judgePractice(V, s, i, game, m).ok,
            `${s.id} ${i} accepts`
          ).toBe(true);
        }
        if (stage.hint)
          expect(
            judgePractice(V, s, i, game, stage.hint).ok,
            `${s.id} ${i} hint`
          ).toBe(true);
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
        // Every way to go wrong has words: legal moves that aren't the task,
        // and every illegal from → to of the player's pieces.
        for (const [y, row] of game.board.entries())
          row.forEach((p, x) => {
            if (!p || p.side !== game.turn) return;
            for (let ty = 0; ty < 8; ty++)
              for (let tx = 0; tx < 8; tx++) {
                const target = game.board[ty]![tx];
                // The page selects your own piece instead.
                if (target?.side === game.turn) continue;
                const v = judgePractice(V, s, i, game, {
                  from: [x, y],
                  to: [tx, ty],
                });
                if (!v.ok)
                  for (const l of LOCALES)
                    expect(
                      lineFor(s.id, v.reason, l),
                      `${l} ${s.id} ${v.reason}`
                    ).toBeTruthy();
              }
          });
        const played = right[0]!;
        moves = [...moves, played];
        if (stage.reply) {
          const after = stepGame(V, s, moves);
          expect(whyIllegal(V, after, stage.reply), `${s.id} reply ${i}`).toBe(
            null
          );
          moves = [...moves, stage.reply];
        } else
          expect(i, `${s.id}: only the last stage has no answer`).toBe(
            s.stages.length - 1
          );
      });
    });

  it("应将: each of the three ways out is possible and has words", () => {
    const s = step("escape") as PracticeStep;
    const game = stepGame(V, s);
    expect(game.inCheck).toBe(true);
    const outcomes = new Set(
      legalMovesOf(game).map((m) => s.outcome!(m, game.board))
    );
    expect([...outcomes].sort()).toEqual(["block", "capture", "move"]);
    for (const l of LOCALES)
      for (const k of outcomes)
        expect(texts[l].steps.escape!.outcomes[k]).toBeTruthy();
  });
});

describe("chess course: the special moves", () => {
  const pieceAt = (board: Board, name: string) => {
    const [x, y] = sq(name);
    const p = board[y]![x];
    return p ? `${p.side}${p.type}` : null;
  };

  it("王车易位: blocked first, then castling moves the rook too", () => {
    const s = step("castling") as PracticeStep;
    const start = stepGame(V, s);
    expect(whyIllegal(V, start, mv("e1g1"))).toBe("castle_blocked");
    const bishopOut = s.stages[0]!.goal;
    if (!("moves" in bishopOut)) throw new Error("moves");
    const moves = [bishopOut.moves[0]!, s.stages[0]!.reply!, mv("e1g1")];
    const after = stepGame(V, s, moves);
    expect(pieceAt(after.board, "g1")).toBe("rK");
    expect(pieceAt(after.board, "f1")).toBe("rR");
    expect(pieceAt(after.board, "h1")).toBeNull();
    expect(after.moves.at(-1)!.notation).toBe("O-O");
  });

  it("易位的条件: kingside passes an attacked square, queenside is fine", () => {
    const s = step("castle-rules") as PracticeStep;
    const game = stepGame(V, s);
    expect(whyIllegal(V, game, mv("e1g1"))).toBe("castle_through_check");
    expect(whyIllegal(V, game, mv("e1c1"))).toBeNull();
    const after = stepGame(V, s, [mv("e1c1")]);
    expect(pieceAt(after.board, "c1")).toBe("rK");
    expect(pieceAt(after.board, "d1")).toBe("rR");
    expect(after.moves.at(-1)!.notation).toBe("O-O-O");
  });

  it("吃过路兵: right after the two-square move, the pawn beside goes", () => {
    const s = step("en-passant") as PracticeStep;
    const moves = [mv("e4e5"), s.stages[0]!.reply!];
    expect(s.stages[0]!.reply).toEqual(mv("d7d5"));
    const after = stepGame(V, s, [...moves, mv("e5d6")]);
    expect(pieceAt(after.board, "d6")).toBe("rP");
    expect(pieceAt(after.board, "d5")).toBeNull();
    expect(after.moves.at(-1)!.captured).toBe("P");
    // One move later it would be too late.
    const late = new ChessGame(pos("w", "Kg1 Pe5", "kg8 pd5"));
    expect(whyIllegal(V, late, mv("e5d6"))).toBe("en_passant_late");
  });

  it("升变: every piece is accepted, a queen and the others have words", () => {
    const s = step("promotion") as PracticeStep;
    const game = stepGame(V, s);
    expect(game.needsPromotion(sq("b7"), sq("b8"))).toBe(true);
    for (const type of PROMOTION_PIECE_TYPES) {
      const move = { ...mv("b7b8"), promotion: type };
      const v = judgePractice(V, s, 0, game, move);
      expect(v.ok, type).toBe(true);
      if (v.ok) expect(pieceAt(v.after.board, "b8")).toBe(`r${type}`);
      const key = s.outcome!(move, game.board);
      expect(key).toBe(type === "Q" ? "queen" : "other");
      for (const l of LOCALES)
        expect(texts[l].steps.promotion!.outcomes[key]).toBeTruthy();
    }
  });

  it("一步杀 ②: the stalemate trap is explained as a draw", () => {
    const s = step("drill-2") as PracticeStep;
    const game = stepGame(V, s);
    const v = judgePractice(V, s, 0, game, mv("a7f7"));
    expect(v).toEqual({ ok: false, reason: "stalemate" });
    const after = stepGame(V, s, [mv("a7f7")]);
    expect(after.result).toBe("draw");
    expect(after.reason).toBe("stalemate");
  });

  it("every mate puzzle has a mate and only mates are accepted", () => {
    for (const id of ["drill-1", "drill-2", "drill-3"]) {
      const s = step(id) as PracticeStep;
      const game = stepGame(V, s);
      const all = legalMovesOf(game);
      const mates = all.filter((m) => {
        const after = stepGame(V, s, [m]);
        return after.over && after.reason === "checkmate";
      });
      expect(mates.length, id).toBeGreaterThan(0);
      for (const m of all)
        expect(judgePractice(V, s, 0, game, m).ok, id).toBe(mates.includes(m));
    }
  });
});

describe("chess course: quizzes tell the truth", () => {
  it("将死: black is mated, White wins", () => {
    const s = step("checkmate");
    const game = stepGame(V, s);
    expect(game.over && game.reason).toBe("checkmate");
    expect(game.result).toBe("r");
    if (s.kind === "quiz") expect(quizRight(s, { choice: 1 })).toBe(true);
  });

  it("逼和: black has no move, isn't in check, and it is a draw", () => {
    const s = step("stalemate");
    const game = stepGame(V, s);
    expect(game.inCheck).toBe(false);
    expect(game.over && game.reason).toBe("stalemate");
    expect(game.result).toBe("draw");
    if (s.kind !== "quiz") throw new Error("quiz");
    expect(quizRight(s, { choice: 1 })).toBe(true);
    expect(quizRight(s, { choice: 0 })).toBe(false);
    expect(texts.zh.steps.stalemate!.options[1]).toBe("和棋");
  });
});

describe("chess course: graduation game", () => {
  it("an engine player beats the teaching computer every time, well before fifty moves", () => {
    const s = steps.find((x) => x.kind === "battle")!;
    if (s.kind !== "battle") throw new Error("no battle");
    const lengths: number[] = [];
    for (let seed = 1; seed <= 8; seed++) {
      const rng = mulberry32(seed);
      const moves: Move[] = [];
      let game = stepGame(V, s);
      while (!game.over && moves.length < 100) {
        const move =
          game.turn === s.side
            ? engineSearch(V, moves, { depth: 4, seed }, s.fen).move!
            : tutorMove(V, s.fen, moves, { rng })!;
        moves.push(move);
        game = stepGame(V, s, moves);
      }
      expect(game.result, `seed ${seed}: ${game.reason}`).toBe(s.side);
      expect(game.reason).toBe("checkmate");
      lengths.push(moves.length);
    }
    // The fifty-move rule needs 100 plies without a capture or pawn move.
    expect(Math.max(...lengths)).toBeLessThan(40);
  });
});

describe("chess course: voices", () => {
  const m = manifest as AudioManifest;

  it("every voiced line has a recording of exactly these words", () => {
    for (const l of LOCALES) {
      const lines = voicedLines(dictionary.content, l, V);
      expect(lines.length).toBeGreaterThan(100);
      const stale: string[] = [];
      for (const line of lines) {
        const want = lineFile(
          line.key,
          lineHash(line.spoken, LESSON_VOICES[l][line.who])
        );
        const got = m.lines[l][line.key];
        if (got?.file !== want) stale.push(`${l} ${line.key}`);
        else expect(got.ms, line.key).toBeGreaterThan(300);
      }
      // Run `pnpm --filter web tutorial:audio -- --course chess` after changing the words.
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
      [
        t.battle.lostPiece,
        t.battle.lose,
        t.battle.draw,
        ...t.battle.win,
      ].forEach(add);
      expect([...keys].sort()).toEqual(
        voicedLines(dictionary.content, l, V)
          .map((x) => x.key)
          .sort()
      );
    }
  });

  it("every file is served by /media/tutorial/... (media.ts)", () => {
    for (const l of LOCALES)
      for (const { file } of Object.values(m.lines[l])) {
        const key = lineObjectKey("chess", l, file);
        expect(TUTORIAL_MEDIA_PATH.exec(`/media/${key}`)?.[1], file).toBe(key);
      }
  });
});

describe("读音覆盖 (TTS readings)", () => {
  const zhLines = voicedLines(dictionary.content, "zh", V);

  it("chess readings are switched off: what is read is what is shown", () => {
    // Switching one on is a decision (docs/教程开发.md §4.6). On for xiangqi:
    // 车 read jū and the piece 将 read jiàng (2026-10-20); chess keeps chē.
    expect(
      TTS_READINGS.filter((r) => r.on)
        .map((r) => r.id)
        .sort()
    ).toEqual(["xiangqi-jiang", "xiangqi-ju"]);
    for (const line of zhLines) expect(line.spoken).toBe(line.text);
  });

  it("a reading changes the spoken text and the file, not the subtitles", () => {
    const ju = readingsFor(V, "zh", true).find((r) => r.id === "chess-ju")!;
    expect(ju).toBeTruthy();
    // Scoped to its course and language.
    expect(readingsFor("xiangqi", "zh", true)).not.toContain(ju);
    expect(readingsFor(V, "en", true)).not.toContain(ju);
    const withRook = zhLines.find((l) => l.text.includes("车"))!;
    const plain = zhLines.find((l) => !l.text.includes("车"))!;
    const voice = LESSON_VOICES.zh[withRook.who];
    const read = applyReadings(withRook.spoken, [ju]);
    expect(read).not.toBe(withRook.text);
    expect(read).not.toContain("车");
    expect(lineHash(read, voice)).not.toBe(lineHash(withRook.spoken, voice));
    // Lines without the character keep their file.
    expect(applyReadings(plain.spoken, [ju])).toBe(plain.spoken);
  });

  it("xiangqi's 将 reading keeps 将军 / 将死 / 应将", () => {
    const jiang = readingsFor("xiangqi", "zh", true).find(
      (r) => r.id === "xiangqi-jiang"
    )!;
    const out = applyReadings("黑将被将军了，要应将，不然就将死。", [jiang]);
    expect(out).toBe("黑酱被将军了，要应将，不然就将死。");
    expect(applyReadings("走一步，将黑方的军！把黑将将死。", [jiang])).toBe(
      "走一步，将黑方的军！把黑酱将死。"
    );
  });

  it("a line's own tts override is read instead of its text, and hashed", () => {
    expect(spokenText("车", "zh", V, "居")).toBe("居");
    expect(spokenText("车", "zh", V)).toBe("车");
    const voice = LESSON_VOICES.zh.a;
    expect(lineHash(spokenText("车", "zh", V, "居"), voice)).not.toBe(
      lineHash("车", voice)
    );
    // voicedLines reads `tts` from the dictionary.
    const content = {
      x: {
        who: "a",
        text: {
          nodeType: "translation",
          translation: { zh: "车", en: "Rook" },
        },
        tts: {
          nodeType: "translation",
          translation: { zh: "居", en: "Rook" },
        },
      },
    };
    const [zh] = voicedLines(content, "zh", V);
    expect(zh).toEqual({ key: "x", who: "a", text: "车", spoken: "居" });
    expect(voicedLines(content, "en", V)[0]!.spoken).toBe("Rook");
  });
});
