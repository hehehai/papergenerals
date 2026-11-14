/**
 * Where a lesson step points for more (docs/内容页开发.md): the section of
 * the rules page about the same thing, the checkmate patterns, or a famous
 * game. Shown as one small link under the step's card.
 */
import type { Variant } from "@papergenerals/game";

export interface StepMore {
  to:
    | "/rules/xiangqi"
    | "/rules/chess"
    | "/checkmates/xiangqi"
    | "/checkmates/chess"
    | "/games/chess/opera-game"
    | "/games/xiangqi/juzhongmi-horse-sacrifice";
  hash?: string;
  kind: "rules" | "mates" | "game" | "xqGame";
}

const XQ = (hash: string): StepMore => ({
  to: "/rules/xiangqi",
  hash,
  kind: "rules",
});
const CH = (hash: string): StepMore => ({
  to: "/rules/chess",
  hash,
  kind: "rules",
});
const MATES: StepMore = { to: "/checkmates/xiangqi", kind: "mates" };
const CHESS_MATES: StepMore = { to: "/checkmates/chess", kind: "mates" };
const OPERA: StepMore = { to: "/games/chess/opera-game", kind: "game" };
const JUZHONGMI: StepMore = {
  to: "/games/xiangqi/juzhongmi-horse-sacrifice",
  kind: "xqGame",
};

const MORE: Record<Variant, Record<string, StepMore>> = {
  xiangqi: {
    welcome: XQ("board"),
    river: XQ("board"),
    general: XQ("general"),
    advisor: XQ("general"),
    elephant: XQ("elephant"),
    horse: XQ("horse"),
    chariot: XQ("chariot"),
    cannon: XQ("cannon"),
    soldier: XQ("soldier"),
    check: XQ("check"),
    "who-checks": XQ("check"),
    escape: XQ("check"),
    flying: XQ("flying-general"),
    checkmate: MATES,
    stalemate: XQ("win"),
    "drill-1": MATES,
    "drill-2": MATES,
    "drill-3": MATES,
    graduation: JUZHONGMI,
  },
  chess: {
    welcome: CH("board"),
    setup: CH("setup"),
    king: CH("king"),
    rook: CH("rook"),
    bishop: CH("bishop"),
    queen: CH("queen"),
    knight: CH("knight"),
    pawn: CH("pawn"),
    castling: CH("castling"),
    "castle-rules": CH("castling"),
    "en-passant": CH("en-passant"),
    promotion: CH("promotion"),
    check: CH("check"),
    escape: CH("check"),
    checkmate: CHESS_MATES,
    stalemate: { ...CHESS_MATES, hash: "stalemate" },
    "drill-1": CHESS_MATES,
    "drill-2": CHESS_MATES,
    "drill-3": OPERA,
    graduation: OPERA,
  },
};

/** The link under a step (none for a step not listed). */
export const stepMore = (
  variant: Variant,
  step: string
): StepMore | undefined => MORE[variant]?.[step];
