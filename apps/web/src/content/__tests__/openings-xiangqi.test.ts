/**
 * /openings/xiangqi 象棋开局入门 (第五批, project threads/64.md): every line
 * is legal, every picture is the position after its ply, both 「试一试」
 * boards win material with one move only (the daily ★★ checks), and every
 * move the page's words quote (炮二平五 / C2.5) is a move of one of the
 * lines — written by our rules, not by hand. Whether a move is good or bad
 * was checked with Pikafish and the chessdb.cn cloud book (threads/64-files/
 * engine.md), not here.
 */
import { XiangqiGame } from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import words from "@/components/features/content/openings-xiangqi.content";
import {
  lineMoves,
  MENTIONED_LINES,
  moveLabel,
  PAWN_TRAP_PUZZLE,
  positionAfter,
  ROOK_TRAP_PUZZLE,
  SCREEN_HORSES_LINE,
  XIANGQI_LINES,
  XIANGQI_OPENING_FIGURES,
  XIANGQI_OPENING_PUZZLES,
  XIANGQI_START,
  xiangqiLabels,
} from "../openings/xiangqi";
import { puzzleProblems } from "../puzzles/check";

type Pair = { zh: string; en: string };
function texts(node: unknown, out: Pair[] = []): Pair[] {
  if (!node || typeof node !== "object") return out;
  const n = node as { nodeType?: string; translation?: Pair };
  if (n.nodeType === "translation" && n.translation) {
    out.push(n.translation);
    return out;
  }
  for (const v of Object.values(node)) texts(v, out);
  return out;
}

describe("xiangqi openings", () => {
  it("every line is legal from the start", () => {
    for (const l of [...XIANGQI_LINES, ...MENTIONED_LINES])
      expect(() => XiangqiGame.fromMoves(lineMoves(l)), l.moves).not.toThrow();
  });

  it("every picture is the position after its ply", () => {
    for (const f of XIANGQI_OPENING_FIGURES) {
      const l = [...XIANGQI_LINES, ...MENTIONED_LINES].find(
        (x) => x.id === f.line && positionAfter(x, f.ply) === f.fen
      );
      expect(l, f.id).toBeDefined();
    }
  });

  it("both puzzles win a piece with one move only (daily ★★ checks)", () => {
    for (const p of XIANGQI_OPENING_PUZZLES)
      expect(
        puzzleProblems({
          id: p.id,
          variant: "xiangqi",
          level: 2,
          fen: p.fen,
          solution: p.solution,
        }),
        p.id
      ).toEqual([]);
  });

  it("the puzzles' answers are C2+7 and H7+5 (Chinese notation too)", () => {
    expect(
      moveLabel(ROOK_TRAP_PUZZLE.fen, ROOK_TRAP_PUZZLE.solution[0]!, "en")
    ).toBe("C2+7");
    expect(
      moveLabel(ROOK_TRAP_PUZZLE.fen, ROOK_TRAP_PUZZLE.solution[0]!, "zh")
    ).toBe("炮二进七"); // i18n-keep: notation under test
    expect(
      moveLabel(PAWN_TRAP_PUZZLE.fen, PAWN_TRAP_PUZZLE.solution[0]!, "zh")
    ).toBe("马7进5"); // i18n-keep: notation under test
    expect(
      moveLabel(PAWN_TRAP_PUZZLE.fen, PAWN_TRAP_PUZZLE.solution[0]!, "en")
    ).toBe("H7+5");
  });

  it("the replay starts from the starting position and its move notes follow it", () => {
    expect(positionAfter(SCREEN_HORSES_LINE, 0)).toBe(XIANGQI_START);
    const zh = xiangqiLabels(SCREEN_HORSES_LINE, "zh");
    const en = xiangqiLabels(SCREEN_HORSES_LINE, "en");
    words.content.screenHorses.moves.forEach((m, i) => {
      const t = (m as unknown as { translation: Pair }).translation;
      expect(t.zh).toContain(`**${i + 1}. ${zh[2 * i]} ${zh[2 * i + 1]}**`);
      expect(t.en).toContain(`**${i + 1}. ${en[2 * i]} ${en[2 * i + 1]}**`);
    });
  });

  it("every move the words quote is a move of the page's lines", () => {
    const zh = new Set<string>();
    const en = new Set<string>();
    for (const l of [...XIANGQI_LINES, ...MENTIONED_LINES]) {
      for (const x of xiangqiLabels(l, "zh")) zh.add(x);
      for (const x of xiangqiLabels(l, "en")) en.add(x);
    }
    for (const p of XIANGQI_OPENING_PUZZLES) {
      zh.add(moveLabel(p.fen, p.solution[0]!, "zh"));
      en.add(moveLabel(p.fen, p.solution[0]!, "en"));
    }
    // i18n-keep: the characters of Chinese move notation
    const ZH =
      /[车马炮相仕帅兵将士象卒][一二三四五六七八九1-9][进退平][一二三四五六七八九1-9]/g; // i18n-keep: notation
    const EN = /\b[KAERHCP][1-9][.+-][1-9]\b/g;
    for (const { zh: z, en: e } of texts(words.content)) {
      for (const m of z.match(ZH) ?? [])
        expect(zh.has(m), `${m} in ${z}`).toBe(true);
      for (const m of e.match(EN) ?? [])
        expect(en.has(m), `${m} in ${e}`).toBe(true);
    }
  });

  it("the English words have no Chinese characters", () => {
    for (const { en } of texts(words.content))
      expect(en, en).not.toMatch(/\p{Script=Han}/u);
  });
});
