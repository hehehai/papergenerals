/**
 * The 3D board of a game screen (rooms and 人机), shared: keeps the scene in
 * step with the game (snap to a position, animate a move with its sounds,
 * the check ring, the last move's trail), the player's clicks (select a
 * piece, move it, ask for a promotion piece, refuse) and the piece sets.
 * The page owns the game; it tells the hook what is on screen and who may
 * move, and gets the moves the player makes.
 */
import type {
  Move,
  PieceType,
  PromotionPieceType,
  Side,
  SoundPresetId,
  Square,
  Variant,
  VariantGame,
} from "@papergenerals/game";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { moveSounds, movingPieceOf, playCue } from "@/game/audio";
import { boardClick } from "@/game/board-click";
import type { BoardScene, Designs } from "@/game/board-scene";
import { checkSquare, type ReplayCache } from "@/game/replay-cache";

export interface GamePosition {
  moves: readonly Move[];
  variant: Variant;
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
}

/** A pawn move to the last rank waiting for its piece (chess). */
export interface PendingPromotion {
  from: Square;
  to: Square;
  ply: number;
}

export function useGameBoard(options: GameBoardOptions) {
  // The latest options for the handlers below (they stay the same functions).
  const opts = useRef(options);
  useLayoutEffect(() => {
    opts.current = options;
  });
  const sceneRef = useRef<BoardScene | null>(null);
  /** Moves animate one after another; snaps wait for them. */
  const animating = useRef<Promise<void>>(Promise.resolve());
  const selectedRef = useRef<Square | null>(null);
  const [promo, setPromo] = useState<PendingPromotion | null>(null);

  /** Snap the scene to the position on screen (no animation). */
  const syncScene = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const pos = opts.current.position(scene.variant);
    if (!pos || pos.variant !== scene.variant) return;
    const { game, lost } = opts.current.cache.get(pos.moves, pos.variant);
    scene.setPosition(game.board, lost);
    scene.clearTrails();
    scene.setCheck(checkSquare(game));
    const last = pos.moves[pos.moves.length - 1];
    if (last)
      scene.markLastMove(last.from, last.to, pos.moves.length % 2 ? "r" : "b");
    scene.setSelection(null);
    selectedRef.current = null;
  }, []);

  /** Snap once the running animations are over (the selection goes now). */
  const resync = useCallback(() => {
    selectedRef.current = null;
    animating.current = animating.current.then(() => syncScene());
  }, [syncScene]);

  const onReady = useCallback(
    (scene: BoardScene) => {
      sceneRef.current = scene;
      scene.setDesigns(opts.current.designs);
      syncScene();
    },
    [syncScene]
  );
  useEffect(() => {
    sceneRef.current?.setDesigns(options.designs);
  }, [options.designs]);

  /**
   * Animate `move` (after the running ones) with its sounds; `after` is the
   * game with the move played. What it needs is read now: chess boards are
   * replaced, not mutated, so they can be kept until the animation runs.
   */
  const animateMove = useCallback((move: Move, after: VariantGame | null) => {
    selectedRef.current = null;
    const scene = sceneRef.current;
    const piece = after ? movingPieceOf(after) : null;
    // Chess: the board after the move (castling rook, en passant,
    // promotion) and the king to ring.
    const board = after?.variant === "chess" ? after.board : undefined;
    const check = after ? checkSquare(after) : null;
    const { voiceOf } = opts.current;
    animating.current = animating.current.then(async () => {
      const land = piece && moveSounds(piece, voiceOf(piece.side, piece.type));
      if (!scene) return land?.();
      scene.setCheck(null);
      await scene.playMove(move.from, move.to, land ?? undefined, board);
      scene.setCheck(check);
    });
  }, []);

  /** Show `square` selected with its targets (null: nothing selected). */
  const select = useCallback(
    (square: Square | null, targets: Square[] = [], side: Side = "r") => {
      selectedRef.current = square;
      sceneRef.current?.setSelection(square, targets, side);
    },
    []
  );

  const onSquareClick = useCallback(
    (square: Square) => {
      const scene = sceneRef.current;
      const p = opts.current.player();
      if (!p || !scene) return;
      const { game } = opts.current.cache.get(p.moves, p.variant);
      const click = boardClick(game, p.side, selectedRef.current, square);
      const refuse = () => {
        scene.shake(square);
        playCue("invalid");
      };
      switch (click.kind) {
        case "wait":
          if (click.shake) refuse();
          return;
        case "promote":
          setPromo({ from: click.from, to: click.to, ply: p.moves.length });
          return;
        case "move":
          select(null);
          opts.current.play({ from: click.from, to: click.to }, p.moves.length);
          return;
        case "select":
          select(click.square, click.targets, p.side);
          playCue("select");
          return;
        case "clear":
          if (click.shake) refuse();
          select(null);
      }
    },
    [select]
  );

  /** The promotion picker answered (null: cancelled). */
  const pickPromotion = useCallback(
    (type: PromotionPieceType | null) => {
      const pending = promo;
      setPromo(null);
      if (sceneRef.current) select(null);
      if (!pending || !type) return;
      const p = opts.current.player();
      if (!p || p.moves.length !== pending.ply) return;
      opts.current.play(
        { from: pending.from, to: pending.to, promotion: type },
        pending.ply
      );
    },
    [promo, select]
  );
  const cancelPromotion = useCallback(
    () => pickPromotion(null),
    [pickPromotion]
  );
  const clearPromotion = useCallback(() => setPromo(null), []);

  return {
    sceneRef,
    animating,
    onReady,
    onSquareClick,
    syncScene,
    resync,
    animateMove,
    select,
    promo,
    pickPromotion,
    cancelPromotion,
    clearPromotion,
  };
}
