/**
 * The 3D board of a game screen (rooms and 人机), for React: a GameBoard
 * (game/game-board.ts: the scene in step with the game, the player's
 * clicks, promotion, the piece sets) plus the promotion picker's state.
 */
import type {
  PromotionPieceType,
  ShogiHandPieceType,
  Square,
} from "@papergenerals/game";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import type { BoardSurface } from "@/game/board-surface";
import {
  GameBoard,
  type GameBoardOptions,
  type PendingPromotion,
} from "@/game/game-board";

export type { GameBoardOptions, PendingPromotion } from "@/game/game-board";

export function useGameBoard(options: GameBoardOptions) {
  const [promo, setPromo] = useState<PendingPromotion | null>(null);
  const [selectedDrop, setSelectedDrop] = useState<ShogiHandPieceType | null>(
    null
  );
  const [board] = useState(
    () => new GameBoard(options, setPromo, undefined, setSelectedDrop)
  );
  // The latest options for the board's handlers (the board stays the same).
  useLayoutEffect(() => {
    board.setOptions(options);
  });
  useEffect(() => {
    board.setDesigns(options.designs);
  }, [board, options.designs]);

  const onReady = useCallback(
    (scene: BoardSurface) => board.attach(scene),
    [board]
  );
  const onSquareClick = useCallback(
    (square: Square) => board.click(square),
    [board]
  );
  const syncScene = useCallback(() => board.sync(), [board]);
  const resync = useCallback(() => board.resync(), [board]);
  const animateMove = useCallback<GameBoard["animateMove"]>(
    (move, after) => board.animateMove(move, after),
    [board]
  );
  const select = useCallback<GameBoard["select"]>(
    (square, targets, side) => board.select(square, targets, side),
    [board]
  );
  const selectDrop = useCallback(
    (piece: ShogiHandPieceType | null) => board.selectDrop(piece),
    [board]
  );
  /** The promotion picker answered (null: cancelled). */
  const pickPromotion = useCallback(
    (type: PromotionPieceType | null) => board.promote(promo, type),
    [board, promo]
  );
  const pickShogiPromotion = useCallback(
    (promote: boolean | null) => board.promoteShogi(promo, promote),
    [board, promo]
  );
  const cancelPromotion = useCallback(
    () => pickPromotion(null),
    [pickPromotion]
  );
  const clearPromotion = useCallback(() => setPromo(null), []);

  return {
    sceneRef: board.sceneRef,
    animating: board.animating,
    onReady,
    onSquareClick,
    syncScene,
    resync,
    animateMove,
    select,
    selectedDrop,
    selectDrop,
    promo,
    pickPromotion,
    pickShogiPromotion,
    cancelPromotion,
    clearPromotion,
  };
}
