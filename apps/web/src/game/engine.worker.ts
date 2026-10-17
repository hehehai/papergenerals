/**
 * Runs the built-in xiangqi engine off the main thread.
 * Protocol: see engine-client.ts.
 */
import {
  EnginePosition,
  searchBestMove,
} from "@papergenerals/game/engine/index";
import type { EngineRequest, EngineResponse } from "./engine-client";

interface WorkerScope {
  addEventListener(
    type: "message",
    listener: (event: MessageEvent<EngineRequest>) => void
  ): void;
  postMessage(message: EngineResponse): void;
}

const scope = self as unknown as WorkerScope;

scope.addEventListener("message", (event) => {
  const { id, moves, options } = event.data;
  try {
    const position = EnginePosition.fromMoves(moves);
    const result = searchBestMove(position, options);
    scope.postMessage({ id, ok: true, result });
  } catch (error) {
    scope.postMessage({
      id,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
});
