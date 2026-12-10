/**
 * The 3D board of a game screen (rooms and 人机), without React: keeps the
 * scene in step with the game (snap to a position, animate a move with its
 * sounds, the check ring, the last move's trail), turns the player's clicks
 * into selections, moves, promotion questions or a shake (board-click.ts),
 * and passes the piece sets on. The page owns the game: it says what is on
 * screen and who may move, and gets the moves the player makes.
 * `useGameBoard` (components/features/game/board) wraps it for React.
 */
import {
  type Move,
  type PieceType,
  type PromotionPieceType,
  type Side,
  type SoundPresetId,
  sameSquare,
  type Square,
  type Variant,
  type VariantGame,
} from "@papergenerals/game";
import { moveSounds, movingPieceOf, playCue } from "./audio";
import { boardClick } from "./board-click";
import type { Designs } from "./board-scene";
import type { BoardSurface } from "./board-surface";
import { checkSquare, type ReplayCache } from "./replay-cache";

export interface GamePosition {
  moves: readonly Move[];
  variant: Variant;
  /** The position the moves start from (none: the initial position). */
  fen?: string;
}

export interface GameBoardOptions {
  /** The page's replay cache (the same games the HUD reads). */
  cache: ReplayCache;
  /** The piece sets of the two sides (null: classic pieces). */
  designs: Designs;
  /**
   * The position on screen, or null when there is none. `sceneVariant` is
   * the game the scene draws (a position of another game is not shown: the
   * page is switching games and a new scene is on its way).
   */
  position: (sceneVariant: Variant) => GamePosition | null;
  /** The side that may play now and the game it plays, or null (nobody: setup, over, watching). */
  player: () => (GamePosition & { side: Side }) | null;
  /** The player made a move (`ply` = number of moves before it). */
  play: (move: Move, ply: number) => void;
  /** The voice preset of a moving piece (useVoicePreset). */
  voiceOf: (side: Side, type: PieceType) => SoundPresetId;
  /**
   * The player tried to move the selected piece to a square it can't go to
   * (content pages' puzzles say why). Not called for clicks on their own
   * pieces (that selects another one).
   */
  refused?: (from: Square, to: Square) => void;
}

/** A pawn move to the last rank waiting for its piece (chess). */
export interface PendingPromotion {
  from: Square;
  to: Square;
  ply: number;
}

/** The sounds a game board plays (the audio engine; tests pass their own). */
export interface GameBoardSounds {
  playCue: typeof playCue;
  moveSounds: typeof moveSounds;
}

/** What the controller needs of a board (3D BoardScene or the 2D board). */
export type GameBoardScene = Pick<
  BoardSurface,
  | "variant"
  | "setDesigns"
  | "setPosition"
  | "clearTrails"
  | "setCheck"
  | "markLastMove"
  | "setSelection"
  | "playMove"
  | "shake"
>;

export class GameBoard<S extends GameBoardScene = BoardSurface> {
  /** The scene, once ready. */
  readonly sceneRef: { current: S | null } = { current: null };
  /** Moves animate one after another; snaps (and result jingles) wait for them. */
  readonly animating: { current: Promise<void> } = {
    current: Promise.resolve(),
  };
  private selected: Square | null = null;

  constructor(
    private options: GameBoardOptions,
    /** The pawn waiting for its piece changed (null: none). */
    private onPromotion: (p: PendingPromotion | null) => void,
    private sounds: GameBoardSounds = { playCue, moveSounds }
  ) {}

  /** The page re-rendered: its latest position / player / play callbacks. */
  setOptions(options: GameBoardOptions) {
    this.options = options;
  }

  /** The scene is ready: show the sets and the position. */
  attach(scene: S) {
    this.sceneRef.current = scene;
    scene.setDesigns(this.options.designs);
    this.sync();
  }

  setDesigns(designs: Designs) {
    this.sceneRef.current?.setDesigns(designs);
  }

  /** Snap the scene to the position on screen (no animation). */
  sync() {
    const scene = this.sceneRef.current;
    if (!scene) return;
    const pos = this.options.position(scene.variant);
    if (!pos || pos.variant !== scene.variant) return;
    const { game, lost } = this.options.cache.get(
      pos.moves,
      pos.variant,
      pos.fen
    );
    scene.setPosition(game.board, lost);
    scene.clearTrails();
    scene.setCheck(checkSquare(game));
    const last = pos.moves[pos.moves.length - 1];
    // (the side that moved last: the one not to move now)
    if (last && last.from)
      scene.markLastMove(last.from, last.to, game.turn === "r" ? "b" : "r");
    scene.setSelection(null);
    this.selected = null;
  }

  /** Snap once the running animations are over (the selection goes now). */
  resync() {
    this.selected = null;
    this.animating.current = this.animating.current.then(() => this.sync());
  }

  /**
   * Animate `move` (after the running ones) with its sounds; `after` is the
   * game with the move played. What it needs is read now: chess boards are
   * replaced, not mutated, so they can be kept until the animation runs.
   */
  animateMove(move: Move, after: VariantGame | null) {
    this.selected = null;
    const scene = this.sceneRef.current;
    const piece = after ? movingPieceOf(after) : null;
    // Chess: the board after the move (castling rook, en passant,
    // promotion) and the king to ring.
    const board = after?.variant === "chess" ? after.board : undefined;
    const check = after ? checkSquare(after) : null;
    const { voiceOf } = this.options;
    const { moveSounds: sounds } = this.sounds;
    this.animating.current = this.animating.current.then(async () => {
      const land = piece && sounds(piece, voiceOf(piece.side, piece.type));
      if (!scene) return land?.();
      scene.setCheck(null);
      if (move.from) {
        await scene.playMove(move.from, move.to, land ?? undefined, board);
      } else if (after) {
        scene.setPosition(after.board, { r: [], b: [] });
        land?.();
      }
      scene.setCheck(check);
    });
  }

  /** Show `square` selected with its targets (null: nothing selected). */
  select(square: Square | null, targets: Square[] = [], side: Side = "r") {
    this.selected = square;
    this.sceneRef.current?.setSelection(square, targets, side);
  }

  /** A click on a board square. */
  click(square: Square) {
    const scene = this.sceneRef.current;
    const p = this.options.player();
    if (!p || !scene) return;
    const { game } = this.options.cache.get(p.moves, p.variant, p.fen);
    const click = boardClick(game, p.side, this.selected, square);
    const refuse = () => {
      scene.shake(square);
      this.sounds.playCue("invalid");
    };
    switch (click.kind) {
      case "wait":
        if (click.shake) refuse();
        return;
      case "promote":
        this.onPromotion({
          from: click.from,
          to: click.to,
          ply: p.moves.length,
        });
        return;
      case "move":
        this.select(null);
        this.options.play({ from: click.from, to: click.to }, p.moves.length);
        return;
      case "select":
        this.select(click.square, click.targets, p.side);
        this.sounds.playCue("select");
        return;
      case "clear":
        if (click.shake) refuse();
        if (this.selected && !sameSquare(this.selected, square))
          this.options.refused?.(this.selected, square);
        this.select(null);
    }
  }

  /** The promotion picker answered `pending` (type null: cancelled). */
  promote(pending: PendingPromotion | null, type: PromotionPieceType | null) {
    this.onPromotion(null);
    if (this.sceneRef.current) this.select(null);
    if (!pending || !type) return;
    const p = this.options.player();
    if (!p || p.moves.length !== pending.ply) return;
    this.options.play(
      { from: pending.from, to: pending.to, promotion: type },
      pending.ply
    );
  }
}
