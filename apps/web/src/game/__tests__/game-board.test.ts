import { describe, expect, it } from "vite-plus/test";
import {
  createGame,
  gameFromMoves,
  type Move,
  type Square,
  type Variant,
} from "@papergenerals/game";
import {
  GameBoard,
  type GameBoardScene,
  type PendingPromotion,
} from "../game-board";
import { ReplayCache } from "../replay-cache";

const mv = (fx: number, fy: number, tx: number, ty: number): Move => ({
  from: [fx, fy],
  to: [tx, ty],
});

/** A scene that records what it is told. */
function fakeScene(variant: Variant = "xiangqi") {
  const log: string[] = [];
  const scene: GameBoardScene = {
    variant,
    setDesigns: () => log.push("designs"),
    setPosition: (board) =>
      log.push(`position ${board.length}x${board[0]!.length}`),
    clearTrails: () => log.push("clearTrails"),
    setCheck: (sq) => log.push(`check ${sq ? sq.join(",") : "-"}`),
    markLastMove: (a, b, side) =>
      log.push(`last ${a ? a.join(",") : "*"}>${b.join(",")} ${side}`),
    setSelection: (sq: Square | null, targets: Square[] = []) =>
      log.push(`select ${sq ? sq.join(",") : "-"} ${targets.length}`),
    playMove: async (a, b, onLand, after) => {
      log.push(`play ${a.join(",")}>${b.join(",")}${after ? " after" : ""}`);
      onLand?.();
    },
    playDrop: async (to, _after, onLand) => {
      log.push(`drop *>${to.join(",")}`);
      onLand?.();
    },
    shake: (sq) => log.push(`shake ${sq.join(",")}`),
  };
  return { scene, log };
}

function setup(
  variant: Variant = "xiangqi",
  moves: Move[] = [],
  side: "r" | "b" | null = "r"
) {
  const state = { moves };
  const played: [Move, number][] = [];
  const cues: string[] = [];
  const promos: (PendingPromotion | null)[] = [];
  const refused: string[] = [];
  const board = new GameBoard<GameBoardScene>(
    {
      cache: new ReplayCache(),
      designs: { r: null, b: null },
      position: () => ({ moves: state.moves, variant }),
      player: () => (side ? { moves: state.moves, variant, side } : null),
      play: (m, ply) => played.push([m, ply]),
      voiceOf: () => "default",
      refused: (a, b) => refused.push(`${a.join(",")}>${b.join(",")}`),
    },
    (p) => promos.push(p),
    {
      playCue: (c) => void cues.push(c),
      moveSounds: () => () => cues.push("land"),
    }
  );
  const { scene, log } = fakeScene(variant);
  board.attach(scene);
  return { board, log, played, cues, promos, state, refused };
}

describe("GameBoard", () => {
  it("shows the sets and the position when the scene is ready", () => {
    const { log } = setup("xiangqi", [mv(7, 2, 4, 2)]);
    expect(log).toEqual([
      "designs",
      "position 10x9",
      "clearTrails",
      "check -",
      "last 7,2>4,2 r",
      "select - 0",
    ]);
  });

  it("select, then move: the page gets the move", () => {
    const { board, played, cues, log } = setup();
    board.click([1, 2]);
    expect(cues).toEqual(["select"]);
    expect(log.at(-1)).toMatch(/^select 1,2 \d+$/);
    board.click([4, 2]);
    expect(played).toEqual([[mv(1, 2, 4, 2), 0]]);
    expect(log.at(-1)).toBe("select - 0");
  });

  it("a foe's piece shakes; not my turn: only my pieces shake", () => {
    const { board, cues, log } = setup();
    board.click([0, 9]);
    expect(log.at(-2)).toBe("shake 0,9");
    expect(cues).toEqual(["invalid"]);
    const b = setup("xiangqi", [], "b");
    b.board.click([0, 9]);
    expect(b.log.at(-1)).toBe("shake 0,9");
    b.board.click([0, 0]);
    expect(b.log.at(-1)).toBe("shake 0,9");
  });

  it("a selected piece sent where it can't go: the page hears from → to", () => {
    const { board, refused, played } = setup();
    board.click([1, 0]); // 马 b0
    board.click([1, 2]); // own cannon: selects it instead, no refusal
    expect(refused).toEqual([]);
    board.click([1, 0]);
    board.click([1, 3]); // a horse can't go straight up
    expect(refused).toEqual(["1,0>1,3"]);
    expect(played).toEqual([]);
    // Nothing selected: nothing to explain.
    board.click([4, 5]);
    expect(refused).toHaveLength(1);
  });

  it("watching (no player): clicks do nothing", () => {
    const { board, log, played } = setup("xiangqi", [], null);
    const before = log.length;
    board.click([1, 2]);
    expect(log.length).toBe(before);
    expect(played).toEqual([]);
  });

  it("chess promotion: asks, then plays the chosen piece (unless the game moved on)", () => {
    const moves = [
      mv(1, 1, 1, 3),
      mv(0, 6, 0, 4),
      mv(1, 3, 0, 4),
      mv(1, 6, 1, 5),
      mv(0, 4, 1, 5),
      mv(2, 6, 2, 5),
      mv(1, 5, 1, 6),
      mv(2, 5, 2, 4),
    ];
    const { board, promos, played, state } = setup("chess", moves);
    board.click([1, 6]);
    board.click([0, 7]);
    const pending = promos.at(-1)!;
    expect(pending).toEqual({ from: [1, 6], to: [0, 7], ply: 8 });
    board.promote(pending, "N");
    expect(promos.at(-1)).toBeNull();
    expect(played).toEqual([[{ ...mv(1, 6, 0, 7), promotion: "N" }, 8]]);
    // cancelled, or the game moved on meanwhile: nothing is played
    board.promote(pending, null);
    state.moves = [...moves, { ...mv(1, 6, 0, 7), promotion: "Q" }];
    board.promote(pending, "Q");
    expect(played).toHaveLength(1);
  });

  it("animates moves one after another with their sounds and the check ring", async () => {
    const { board, log, cues } = setup("chess");
    const after = gameFromMoves("chess", [mv(4, 1, 4, 3)]);
    board.animateMove(mv(4, 1, 4, 3), after);
    await board.animating.current;
    expect(log.slice(-3)).toEqual(["check -", "play 4,1>4,3 after", "check -"]);
    expect(cues).toEqual(["land"]);
  });

  it("resync snaps after the running animation", async () => {
    const { board, log, state } = setup();
    board.animateMove(
      mv(1, 2, 4, 2),
      gameFromMoves("xiangqi", [mv(1, 2, 4, 2)])
    );
    state.moves = [mv(1, 2, 4, 2)];
    board.resync();
    await board.animating.current;
    const i = log.indexOf("play 1,2>4,2");
    expect(i).toBeGreaterThan(0);
    expect(log.slice(i + 2)).toEqual([
      "position 10x9",
      "clearTrails",
      "check -",
      "last 1,2>4,2 r",
      "select - 0",
    ]);
  });

  it("does not show a position of another game", () => {
    const board = new GameBoard<GameBoardScene>(
      {
        cache: new ReplayCache(),
        designs: { r: null, b: null },
        position: () => ({ moves: [], variant: "chess" }),
        player: () => null,
        play: () => undefined,
        voiceOf: () => "default",
      },
      () => undefined
    );
    const { scene, log } = fakeScene("xiangqi");
    board.attach(scene);
    expect(log).toEqual(["designs"]);
    expect(createGame("xiangqi").board.length).toBe(10);
  });
});
