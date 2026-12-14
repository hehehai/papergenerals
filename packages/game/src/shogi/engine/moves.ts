/** Pseudo-legal shogi moves, in deterministic search order. */
import {
  BISHOP,
  canPromoteType,
  DRAGON,
  EMPTY,
  encodeBoardMove,
  encodeDropMove,
  GOLD,
  HAND_TYPES_ORDER,
  HORSE,
  KING,
  KNIGHT,
  LANCE,
  PRO_KNIGHT,
  PRO_LANCE,
  PRO_PAWN,
  PRO_SILVER,
  PAWN,
  pieceSide,
  pieceType,
  ROOK,
  SENTE,
  SILVER,
} from "./constants";

// Preserve search tie-breaking: orthogonal before diagonal for the king,
// sliding directions before the complementary steps of a dragon or horse.
const orthoX = [1, -1, 0, 0];
const orthoY = [0, 0, 1, -1];
const diagX = [1, -1, 1, -1];
const diagY = [1, 1, -1, -1];
export const DX = [...orthoX, ...diagX];
export const DY = [...orthoY, ...diagY];

// First `rays` directions slide; remaining directions are single steps.
// Relative Y steps point forward for Sente and are reversed for Gote.
function directions(dx: number[], dy: number[], rays = 0, relative = true) {
  return { dx, dy, rays, relative };
}
const gold = directions([0, -1, 1, -1, 1, 0], [1, 1, 1, 0, 0, -1]);
const moves: Record<number, ReturnType<typeof directions>> = {
  [PAWN]: directions([0], [1]),
  [LANCE]: directions([0], [1], 1),
  [KNIGHT]: directions([-1, 1], [2, 2]),
  [SILVER]: directions([0, -1, 1, -1, 1], [1, 1, 1, -1, -1]),
  [GOLD]: gold,
  [PRO_PAWN]: gold,
  [PRO_LANCE]: gold,
  [PRO_KNIGHT]: gold,
  [PRO_SILVER]: gold,
  [KING]: directions(DX, DY, 0, false),
  [BISHOP]: directions(diagX, diagY, 4, false),
  [ROOK]: directions(orthoX, orthoY, 4, false),
  [DRAGON]: directions(DX, DY, 4, false),
  [HORSE]: directions([...diagX, ...orthoX], [...diagY, ...orthoY], 4, false),
};

/** Ranks at the far end where a piece would be immobile without promotion. */
function deadRanks(type: number) {
  if (type === PAWN || type === LANCE) return 1;
  return type === KNIGHT ? 2 : 0;
}

export function generateMoves(
  board: Int8Array,
  hands: Int8Array,
  us: number,
  out: Int32Array,
  offset: number,
  tacticalOnly: boolean
): number {
  const sente = us === SENTE;
  const fwd = sente ? 1 : -1;
  let n = offset;
  const baseH = us * 8;
  let pawnFileMask = 0;

  for (let sq = 0; sq < 81; sq++) {
    const pc = board[sq]!;
    if (pc === EMPTY || pieceSide(pc) !== us) continue;
    const t = pieceType(pc);
    const fx = sq % 9;
    const fy = (sq / 9) | 0;
    if (t === PAWN) pawnFileMask |= 1 << fx;

    const steps = moves[t];
    if (!steps) continue;
    const sign = steps.relative ? fwd : 1;
    const promotable = canPromoteType(t);
    const inZone = sente ? fy >= 6 : fy <= 2;
    for (let d = 0; d < steps.dx.length; d++) {
      const dx = steps.dx[d]!;
      const dy = sign * steps.dy[d]!;
      let tx = fx + dx;
      let ty = fy + dy;
      while (tx >= 0 && tx < 9 && ty >= 0 && ty < 9) {
        const to = ty * 9 + tx;
        const occ = board[to]!;
        if (occ !== EMPTY && pieceSide(occ) === us) break;
        const remaining = sente ? 8 - ty : ty;
        if (promotable && (inZone || remaining < 3)) {
          out[n++] = encodeBoardMove(sq, to, true);
          if (remaining < deadRanks(t)) break;
        }
        if (!tacticalOnly || occ !== EMPTY)
          out[n++] = encodeBoardMove(sq, to, false);
        if (occ !== EMPTY || d >= steps.rays) break;
        tx += dx;
        ty += dy;
      }
    }
  }
  if (tacticalOnly) return n;

  // Drops: exclude dead ranks and files that already have our unpromoted pawn.
  for (const ht of HAND_TYPES_ORDER) {
    if (hands[baseH + ht]! <= 0) continue;
    const minY = sente ? 0 : deadRanks(ht);
    const maxY = sente ? 8 - deadRanks(ht) : 8;
    for (let y = minY; y <= maxY; y++) {
      for (let x = 0; x < 9; x++) {
        if (ht === PAWN && (pawnFileMask & (1 << x)) !== 0) continue;
        const sq = y * 9 + x;
        if (board[sq] === EMPTY) out[n++] = encodeDropMove(ht, sq);
      }
    }
  }
  return n;
}
