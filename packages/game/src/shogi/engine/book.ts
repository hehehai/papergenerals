/**
 * Small curated opening book of classic Japanese Shogi openings (Static Rook /
 * 居飛車, Ranging Rook / 振り飛車, Yagura / 矢倉, Kakugawari / 角換わり) in USI.
 */
import { fromUsiMove } from "../sfen";
import { fromRulesMove, ShogiEnginePosition } from "./board";

/** Opening lines as space-separated USI moves from the standard start SFEN. */
export const SHOGI_BOOK_LINES: readonly string[] = [
  // Static Rook / Yagura (矢倉)
  "7g7f 8c8d 6g6f 3c3d 6i7h 4a3b 2g2f 8d8e 8h7g 7a6b 5i6h 5a4b",
  // Bishop Exchange (角換わり)
  "7g7f 8c8d 2g2f 3c3d 8h7g 8d8e 7i8h 7a6b 2f2e 4a3b 7g3c+ 2a3c",
  // Double Wing Attack (相掛かり)
  "2g2f 8c8d 2f2e 8d8e 6i7h 4a3b 2e2d 2c2d 2h2d P*2c 2d2f 8e8f",
  // Fourth File Rook (四間飛車)
  "7g7f 3c3d 6g6f 8c8d 2h6h 8d8e 8h7g 7a6b 5i4h 5a4b 4h3h 4b3b",
  // Central Rook (中飛車)
  "7g7f 3c3d 5g5f 8c8d 2h5h 8d8e 8h7g 7a6b 5i4h 5a4b 4h3h 3a4b",
  // Third File Rook (三間飛車)
  "7g7f 3c3d 6g6f 8c8d 2h7h 8d8e 8h7g 7a6b 5i4h 5a4b 4h3h 4b3b",
  // Opposing Rook (向かい飛車)
  "7g7f 3c3d 2g2f 4c4d 2f2e 2b3c 6i7h 8b2b 5i6h 5a6b",
];

let cachedBook: Map<string, number[]> | null = null;

export function shogiOpeningBook(): Map<string, number[]> {
  if (cachedBook) return cachedBook;
  const book = new Map<string, number[]>();
  for (const line of SHOGI_BOOK_LINES) {
    const pos = ShogiEnginePosition.fromSfen();
    for (const usi of line.trim().split(/\s+/)) {
      const m = fromUsiMove(usi);
      if (!m) break;
      const code = fromRulesMove(m);
      const key = `${pos.keyLo}:${pos.keyHi}`;
      let list = book.get(key);
      if (!list) {
        list = [];
        book.set(key, list);
      }
      if (!list.includes(code)) list.push(code);
      if (!pos.makeMove(code)) break;
    }
  }
  cachedBook = book;
  return book;
}

export function shogiBookMove(
  pos: ShogiEnginePosition,
  rng: () => number
): number | null {
  const list = shogiOpeningBook().get(`${pos.keyLo}:${pos.keyHi}`);
  if (!list || list.length === 0) return null;
  return list[Math.floor(rng() * list.length)]!;
}
