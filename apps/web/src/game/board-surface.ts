/**
 * What pages use of a board: the 3D BoardScene (board-scene.ts) or the 2D
 * board (flat-board.ts, 画质 2D / no WebGL / the context was lost). Both
 * take the same calls, so rooms, 人机, lessons and the home demo do not care
 * which one is on screen (BoardView picks it, docs/低配与大陆网络.md §3).
 * Types only: importing this loads neither board.
 */
import type { Board, Side, Square, Variant } from "@papergenerals/game";
import type { BoardMark, Designs, PaperLabels } from "./board-scene";
import type { SafeInsets } from "./view-framing";

export interface BoardSurface {
  /** "3d" (BoardScene) or "2d" (FlatBoard). */
  readonly kind: "3d" | "2d";
  /** The variant drawn. */
  readonly variant: Variant;
  /** Resolves when the board is first drawn. */
  readonly firstFrame: Promise<void>;
  onSquareClick?: (square: Square) => void;
  /** Called while the player pans the board (3D only). */
  onNudge: (() => void) | undefined;

  setVariant(variant: Variant, labels?: PaperLabels): void;
  setPosition(board: Board, lost: Record<Side, number[]>): void;
  playMove(
    from: Square,
    to: Square,
    onLand?: () => void,
    after?: Board
  ): Promise<void>;
  playDrop?(to: Square, after: Board, onLand?: () => void): Promise<void>;
  setSelection(square: Square | null, targets?: Square[], side?: Side): void;
  markLastMove(from: Square | null, to: Square, side: Side): void;
  clearTrails(): void;
  setCheck(square: Square | null): void;
  setMarks(marks: readonly BoardMark[]): void;
  shake(square: Square): void;
  setDesigns(designs: Designs): void;
  setOrientation(side: Side): void;
  setSafeInsets(insets: SafeInsets): void;
  resetView(): void;
  /** Where a board point appears on screen (client px), e.g. for tests. */
  squareToClient(square: Square): [number, number];
  /** A still copy of what the board shows now (the home demo's page turn). */
  snapshot(): HTMLCanvasElement;
  /** Live objects (tests). */
  stats(): Record<string, number>;
  dispose(): void;
}
