/**
 * A puzzle's answer as written on the page: chess in SAN with move numbers
 * (`1. Rd8+ Kxd8 2. Qd7#`, `1... Qxe1#`), xiangqi in Chinese notation on
 * Chinese pages (`车二进八`) and WXF on English ones (`R2+8`). Uses the
 * rules (chess.js for chess): only the server and the lazily loaded
 * practice code call it, never the page itself.
 */
import { gameFromMoves } from "@papergenerals/game";
import type { DailyPuzzle } from "./types";

export function answerText(
  p: DailyPuzzle,
  locale: "zh" | "en" | "ja"
): string {
  const game = gameFromMoves(p.variant, p.solution, p.fen);
  if (p.variant === "xiangqi")
    return game.moves
      .map((m) => (locale === "zh" ? m.notation : (m.wxf ?? m.notation)))
      .join(locale === "zh" ? "，" : ", "); // i18n-keep: separator of Chinese move lists
  const fields = p.fen.trim().split(/\s+/);
  let n = Number(fields[5]) || 1;
  let white = fields[1] !== "b";
  const out: string[] = [];
  game.moves.forEach((m, i) => {
    if (white) out.push(`${n}. ${m.notation}`);
    else {
      out.push(i === 0 ? `${n}... ${m.notation}` : m.notation);
      n++;
    }
    white = !white;
  });
  return out.join(" ");
}
