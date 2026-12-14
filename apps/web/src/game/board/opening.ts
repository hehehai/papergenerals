import type { Board } from "@papergenerals/game";
import type { QualityTier } from "../quality";

/** An opt-in, one-shot observer of the demo's first position. The scene
 * supplies submissions; neither the loader nor this observer drives it. */
export interface Opening {
  readonly waiting: boolean;
  readonly perSide: number;
  submitted(quality: QualityTier): void;
  stop(): void;
}

/** paintPieces includes airborne movers, which still occupy their destination. */
export function flatOpening(board: Board | null, perSide: number) {
  let red = 0;
  let black = 0;
  for (const row of board ?? [])
    for (const p of row) {
      if (p?.side === "r") red++;
      if (p?.side === "b") black++;
    }
  return red === perSide && black === perSide;
}

/** Resolve the existing UI signal on the first draw (even a placeholder).
 * Only the separate, optional timing observer waits for the complete art. */
export class FirstFrame {
  private resolve?: () => void;
  readonly promise = new Promise<void>((resolve) => {
    this.resolve = resolve;
  });

  drawn() {
    if (!this.resolve) return;
    this.resolve();
    this.resolve = undefined;
  }
}
