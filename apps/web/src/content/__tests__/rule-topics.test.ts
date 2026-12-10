/**
 * 规则小题 (第四批 A, threads/49.md): /rules/chess/castling, /en-passant,
 * /promotion and /stalemate. What the pages say about each position is
 * checked with our rules here: every picture is a legal position, every
 * 「试一试」 answer is legal and written as the rules write it (and is the
 * only move that does what the page asks), the 「不能易位」 pictures fail
 * for the reason in their caption, the quiz answers are right, the replay
 * is the Saavedra line. What is good or bad (which promotion wins) was
 * checked with Stockfish — threads/49-files/engine-checks.md.
 */
import {
  type ChessGame,
  createGame,
  gameFromMoves,
  type Move,
  PROMOTION_PIECE_TYPES,
  whyIllegalChess,
  winningMoves,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import castlingWords from "@/components/features/content/castling.content";
import enPassantWords from "@/components/features/content/en-passant.content";
import promotionWords from "@/components/features/content/promotion.content";
import stalemateWords from "@/components/features/content/stalemate.content";
import { cmv } from "../coords";
import { ALL_FIGURES } from "../figures";
import { CASTLING } from "../rules/castling";
import { EN_PASSANT } from "../rules/en-passant";
import { PROMOTION } from "../rules/promotion";
import { STALEMATE } from "../rules/stalemate";
import { RULE_TOPICS } from "../rules/topic-pages";
import { type TopicPage, topicFigures, type Verdict } from "../rules/topics";

const WORDS: Record<string, { content: unknown }> = {
  [CASTLING.path]: castlingWords,
  [EN_PASSANT.path]: enPassantWords,
  [PROMOTION.path]: promotionWords,
  [STALEMATE.path]: stalemateWords,
};

/** Every legal move of the side to move, each promotion piece separately. */
function legalMoves(fen: string): Move[] {
  const g = createGame("chess", fen) as ChessGame;
  const out: Move[] = [];
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      if (g.board[y]![x]?.side !== g.turn) continue;
      for (const to of g.legalTargets([x, y])) {
        if (g.needsPromotion([x, y], to))
          for (const promotion of PROMOTION_PIECE_TYPES)
            out.push({ from: [x, y], to, promotion });
        else out.push({ from: [x, y], to });
      }
    }
  return out;
}

/** A chess game after `moves` from `fen` (its FEN is what the tests compare). */
const play = (moves: Move[], fen: string) =>
  gameFromMoves("chess", moves, fen) as ChessGame;

const verdictOf = (fen: string): Verdict => {
  const g = createGame("chess", fen);
  return g.reason === "checkmate"
    ? "checkmate"
    : g.reason === "stalemate"
      ? "stalemate"
      : "neither";
};
const same = (a: Move, b: Move) =>
  a.from![0] === b.from![0] &&
  a.from![1] === b.from![1] &&
  a.to[0] === b.to[0] &&
  a.to[1] === b.to[1] &&
  (a.promotion ?? null) === (b.promotion ?? null);

describe.each(RULE_TOPICS.map((p) => [p.path, p] as const))("%s", (_, page) => {
  const words = WORDS[page.path]!.content as {
    sections: { id: string }[];
    figures: Record<string, unknown>;
    tries: Record<string, unknown>;
    quiz?: Record<string, unknown>;
    replays?: Record<string, unknown>;
    quick: unknown[];
  };

  it("has every diagram registered, with words, and legal", () => {
    for (const f of topicFigures(page)) {
      expect(
        ALL_FIGURES.some((g) => g.id === f.id),
        `${f.id} in ALL_FIGURES`
      ).toBe(true);
      // The position loads (chess.js validates it) and the side not to
      // move is not in check.
      const g = createGame("chess", f.fen) as ChessGame;
      const turned = f.fen.replace(/ ([wb]) /, (_m, t: string) =>
        t === "w" ? " b " : " w "
      );
      expect(
        (createGame("chess", turned.replace(/ [a-h][36] /, " - ")) as ChessGame)
          .inCheck,
        `${f.id}: the side not to move is not in check`
      ).toBe(false);
      expect(g).toBeTruthy();
    }
    for (const f of page.figures)
      expect(words.figures[f.id], f.id).toBeTruthy();
    for (const t of page.tries) expect(words.tries[t.id], t.id).toBeTruthy();
    for (const q of page.quiz) expect(words.quiz?.[q.id], q.id).toBeTruthy();
    for (const r of page.replays)
      expect(words.replays?.[r.id], r.id).toBeTruthy();
    const ids = topicFigures(page).map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("puts its blocks in sections that exist, quick answers 5–8, next last", () => {
    const sections = words.sections.map((s) => s.id);
    for (const id of Object.keys(page.blocks)) expect(sections).toContain(id);
    expect(sections.at(-1)).toBe("next");
    expect(words.quick.length).toBeGreaterThanOrEqual(5);
    expect(words.quick.length).toBeLessThanOrEqual(8);
  });

  it.each(page.tries.map((t) => [t.id, t] as const))(
    "try %s: legal, written as the rules write it, the only answer",
    (_id, t) => {
      const start = createGame("chess", t.fen);
      expect(start.over).toBe(false);
      const g = gameFromMoves("chess", t.solution, t.fen);
      expect(g.moves).toHaveLength(t.solution.length);
      // The SAN on the page: move numbers and «e.p.» are ours.
      const written = t.san
        .replace(/\d+\.(\.\.)?/g, "")
        .replace(/\s*e\.p\./g, "")
        .trim()
        .split(/\s+/);
      expect(g.moves.map((m) => m.notation)).toEqual(written);
      if (t.goal === "mate") {
        expect(g.reason).toBe("checkmate");
        const wins = winningMoves("chess", t.fen, 1);
        expect(wins, "one mate").toHaveLength(1);
        expect(same({ ...wins[0]! }, { ...t.solution[0]! })).toBe(true);
      }
      if (t.lastMove) {
        // The pencil trail ends on a piece of the side that just moved.
        const [x, y] = t.lastMove.to;
        expect(start.board[y]![x]?.side).not.toBe(start.turn);
      }
    }
  );

  it.each(page.quiz.map((q) => [q.id, q] as const))(
    "quiz %s says what the rules say",
    (id, q) => {
      const fen = page.figures.find((f) => f.id === id)!.fen;
      if (q.verdict) expect(verdictOf(fen)).toBe(q.verdict);
      for (const l of q.legal ?? [])
        expect(
          whyIllegalChess(fen, cmv(l.uci)) === null,
          `${l.uci} legal?`
        ).toBe(l.ok);
      for (const m of q.moves ?? []) {
        const g = play([cmv(m.uci)], fen);
        expect(g.moves[0]!.notation).toBe(m.san);
        expect(verdictOf(g.fen)).toBe(m.verdict);
      }
    }
  );
});

describe("/rules/chess/castling", () => {
  const fig = (id: string) => CASTLING.figures.find((f) => f.id === id)!.fen;

  it("the two pictures are the positions after O-O and O-O-O", () => {
    const home = "r3k2r/pp3ppp/8/8/8/8/PPP2PPP/R3K2R w KQ - 0 1";
    const empty = (fen: string) => fen.replace(/r3k2r/, "4k3");
    for (const [id, uci, san] of [
      ["castling-kingside", "e1g1", "O-O"],
      ["castling-queenside", "e1c1", "O-O-O"],
    ] as const) {
      const g = play([cmv(uci)], empty(home));
      expect(g.moves[0]!.notation).toBe(san);
      expect(g.fen.split(" ")[0]).toBe(fig(id).split(" ")[0]);
    }
  });

  it("each can't-castle picture fails for the reason its caption gives", () => {
    const reasons: Record<string, string> = {
      "castling-blocked": "castle_blocked",
      "castling-in-check": "castle_in_check",
      "castling-through-check": "castle_through_check",
      "castling-into-check": "castle_into_check",
    };
    for (const [id, reason] of Object.entries(reasons))
      expect(whyIllegalChess(fig(id), cmv("e1g1")), id).toBe(reason);
  });

  it("the long-castling puzzle: O-O-O allowed, O-O not, a1 and b1 attacked", () => {
    const t = CASTLING.tries.find((x) => x.id === "castling-try-long")!;
    expect(whyIllegalChess(t.fen, cmv("e1c1"))).toBeNull();
    expect(whyIllegalChess(t.fen, cmv("e1g1"))).toBe("castle_through_check");
    // Black (to move, as if) attacks a1 and b1: its pieces could go there.
    const black = t.fen.replace(" w ", " b ");
    expect(whyIllegalChess(black, cmv("f6a1"))).toBeNull();
    expect(whyIllegalChess(black, cmv("b8b1"))).toBeNull();
    // …but nothing of Black's reaches d1 or c1 (the king's squares).
    const kingSquares = legalMoves(black).filter(
      (m) => m.to[1] === 0 && (m.to[0] === 2 || m.to[0] === 3)
    );
    expect(kingSquares).toEqual([]);
  });

  it("Black's puzzle: only short castling is possible", () => {
    const t = CASTLING.tries.find((x) => x.id === "castling-try-black")!;
    expect(whyIllegalChess(t.fen, cmv("e8g8"))).toBeNull();
    expect(whyIllegalChess(t.fen, cmv("e8c8"))).not.toBeNull();
  });
});

describe("/rules/chess/en-passant", () => {
  it("the puzzles are en passant captures (the captured pawn disappears)", () => {
    for (const t of EN_PASSANT.tries) {
      const before = createGame("chess", t.fen);
      const after = gameFromMoves("chess", t.solution, t.fen);
      const [x, y] = t.solution[0]!.to;
      // The square landed on was empty: only en passant does that.
      expect(before.board[y]![x]).toBeNull();
      expect(after.moves[0]!.captured, t.id).toBeTruthy();
    }
  });

  it("the mate puzzle: Qxb5 would stalemate", () => {
    const t = EN_PASSANT.tries.find((x) => x.id === "en-passant-try-mate")!;
    const g = gameFromMoves("chess", [cmv("f1b5")], t.fen);
    expect(g.reason).toBe("stalemate");
  });

  it("the pictures: the capture is legal where it is drawn", () => {
    const fen = (id: string) =>
      EN_PASSANT.figures.find((f) => f.id === id)!.fen;
    expect(whyIllegalChess(fen("en-passant-capture"), cmv("e5d6"))).toBeNull();
    expect(whyIllegalChess(fen("en-passant-black"), cmv("d4c3"))).toBeNull();
  });
});

describe("/rules/chess/promotion", () => {
  it("knight: e8=N+ forks the king and the queen; e8=Q gives no check", () => {
    const t = PROMOTION.tries.find((x) => x.id === "promotion-try-knight")!;
    const n = gameFromMoves("chess", [t.solution[0]!], t.fen) as ChessGame;
    expect(n.inCheck).toBe(true);
    const q = gameFromMoves("chess", [cmv("e7e8q")], t.fen) as ChessGame;
    expect(q.inCheck).toBe(false);
    const all = gameFromMoves("chess", t.solution, t.fen);
    expect(all.moves.at(-1)!.captured).toBe("Q");
  });

  it("rook: c8=Q stalemates, c8=R doesn't, and Ra8 mates after the only reply", () => {
    const t = PROMOTION.tries.find((x) => x.id === "promotion-try-rook")!;
    expect(gameFromMoves("chess", [cmv("c7c8q")], t.fen).reason).toBe(
      "stalemate"
    );
    const r = play([cmv("c7c8r")], t.fen);
    expect(r.over).toBe(false);
    expect(legalMoves(r.fen)).toHaveLength(1);
    expect(gameFromMoves("chess", t.solution, t.fen).reason).toBe("checkmate");
    // A knight or bishop: not enough to mate (the game is drawn at once).
    for (const p of ["n", "b"])
      expect(gameFromMoves("chess", [cmv(`c7c8${p}`)], t.fen).reason).toBe(
        "insufficient_material"
      );
  });

  it("Saavedra: the line is legal, and 6.c8=Q? Rc4+ 7.Qxc4 is stalemate", () => {
    const r = PROMOTION.replays[0]!;
    const g = gameFromMoves("chess", r.moves.map(cmv), r.fen);
    expect(g.moves.map((m) => m.notation)).toEqual(r.san);
    const queen = [...r.moves.slice(0, 10), "c7c8q", "d4c4", "c8c4"];
    expect(gameFromMoves("chess", queen.map(cmv), r.fen).reason).toBe(
      "stalemate"
    );
  });
});

describe("/rules/chess/stalemate", () => {
  const fig = (id: string) => STALEMATE.figures.find((f) => f.id === id)!.fen;

  it("the pictures are what their captions say", () => {
    expect(verdictOf(fig("stalemate-pair-mate"))).toBe("checkmate");
    for (const id of [
      "stalemate-pair-stalemate",
      "stalemate-pawn-trap",
      "stalemate-blocked-pawns",
      "stalemate-rescue-after",
    ])
      expect(verdictOf(fig(id)), id).toBe("stalemate");
  });

  it("the mate puzzle: one mate, six stalemates (two of them queen moves)", () => {
    const t = STALEMATE.tries.find((x) => x.id === "stalemate-try-mate")!;
    const stale = legalMoves(t.fen).filter(
      (m) => gameFromMoves("chess", [m], t.fen).reason === "stalemate"
    );
    expect(stale).toHaveLength(6);
  });

  it("the rescue: after Qg5+ White's only move is Kxg5, and that is stalemate", () => {
    const t = STALEMATE.tries.find((x) => x.id === "stalemate-try-rescue")!;
    expect(legalMoves(t.fen).every((m) => m.from![0] === 0)).toBe(true); // only the queen (a5) moves
    const after = play(t.solution, t.fen);
    const replies = legalMoves(after.fen);
    expect(replies).toHaveLength(1);
    const end = play([...t.solution, replies[0]!], t.fen);
    expect(end.reason).toBe("stalemate");
    expect(end.fen.split(" ")[0]).toBe(
      fig("stalemate-rescue-after").split(" ")[0]
    );
  });
});

/** The data's own consistency (blocks name existing things). */
describe.each(RULE_TOPICS.map((p) => [p.path, p] as const))(
  "%s blocks",
  (_, page: TopicPage) => {
    it("name existing diagrams, puzzles and replays", () => {
      const figs = new Set(page.figures.map((f) => f.id));
      for (const blocks of Object.values(page.blocks))
        for (const b of blocks) {
          if (b.kind === "figures" || b.kind === "quiz")
            for (const id of b.ids) expect(figs.has(id), id).toBe(true);
          if (b.kind === "try")
            expect(page.tries.some((t) => t.id === b.id)).toBe(true);
          if (b.kind === "replay")
            expect(page.replays.some((r) => r.id === b.id)).toBe(true);
        }
    });
  }
);
