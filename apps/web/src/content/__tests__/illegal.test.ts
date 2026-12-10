/**
 * 「试一试」 boards explain illegal moves like the lessons do: every reason
 * `whyIllegal` can give on the content pages' positions has words in both
 * languages (illegal-move.content.ts), and the common ones come out right.
 */
import { createGame, type Variant } from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import illegalMove from "@/components/features/content/illegal-move.content";
import { whyIllegal } from "@/game/why-illegal";
import { matePuzzle, XIANGQI_MATES } from "../checkmates/xiangqi";
import { cmv, xmv, xpos, cpos } from "../coords";
import { ALL_FIGURES, FAMOUS_GAMES } from "../figures";

type Pair = { translation: { zh: string; en: string } };
const words = illegalMove.content as unknown as Record<
  Variant,
  Record<string, Pair>
>;

describe("illegal moves on the content pages' boards", () => {
  it("have words for every reason, in both languages", () => {
    const positions: { variant: Variant; fen: string }[] = [
      ...XIANGQI_MATES.map((m) => matePuzzle(m)),
      ...FAMOUS_GAMES.flatMap((g) =>
        g.puzzles.map((p) => ({ variant: g.variant, fen: p.fen }))
      ),
      ...ALL_FIGURES,
    ];
    const seen = new Set<string>();
    for (const { variant, fen } of positions) {
      const game = createGame(variant, fen);
      if (game.over) continue;
      const files = variant === "chess" ? 8 : 9;
      const ranks = variant === "chess" ? 8 : variant === "shogi" ? 9 : 10;
      for (let y = 0; y < ranks; y++)
        for (let x = 0; x < files; x++) {
          if (game.board[y]![x]?.side !== game.turn) continue;
          for (let ty = 0; ty < ranks; ty++)
            for (let tx = 0; tx < files; tx++) {
              const reason = whyIllegal(variant, game, {
                from: [x, y],
                to: [tx, ty],
              });
              if (!reason) continue;
              seen.add(`${variant}:${reason}`);
              const w = words[variant][reason];
              expect(w, `${variant} ${reason}`).toBeDefined();
              expect(w!.translation.zh).not.toBe("");
              expect(w!.translation.en).not.toBe("");
            }
        }
    }
    // The common mistakes all came up.
    for (const r of [
      "xiangqi:horse_leg",
      "xiangqi:cannon_screen",
      "xiangqi:flying_general",
      "chess:knight_shape",
      "chess:pawn_diagonal",
    ])
      expect(seen.has(r), r).toBe(true);
  });

  it("say what the lessons say for the classic mistakes", () => {
    const xq = (fen: string, iccs: string) =>
      whyIllegal("xiangqi", createGame("xiangqi", fen), xmv(iccs));
    // Horse e4 with a soldier on e5: 蹩马腿.
    expect(xq(xpos("w", "Ke0 Ne4", "kd9 pe5"), "e4d6")).toBe("horse_leg");
    // Elephant e2 with a horse on f3: 塞象眼.
    expect(xq(xpos("w", "Ke0 Be2 Nf3", "kd9"), "e2g4")).toBe("elephant_eye");
    // Cannon capturing with nothing in between: no screen.
    expect(xq(xpos("w", "Ke0 Cb2", "kd9 rb9"), "b2b9")).toBe("cannon_screen");
    // The generals would face each other.
    expect(xq(xpos("b", "Ke0", "ke9 ne5"), "e5c4")).toBe("flying_general");
    // In check and not answering it.
    expect(xq(xpos("b", "Ke0 Re3 Ra0", "ke9 pa6"), "a6a5")).toBe("in_check");
    // Chess: the king walks into an attacked square; ignoring a check.
    const ch = (fen: string, uci: string) =>
      whyIllegal("chess", createGame("chess", fen), cmv(uci));
    expect(ch(cpos("w", "Ke1 Pa2", "ke8 rd8"), "e1d1")).toBe("king_into_check");
    expect(ch(cpos("w", "Ke1 Pa2", "ke8 re7"), "a2a3")).toBe("in_check");
  });
});
