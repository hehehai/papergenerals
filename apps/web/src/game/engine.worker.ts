/**
 * Runs the built-in engine of the game's variant off the main thread.
 * Protocol: see engine-client.ts.
 */
import { engineSearch } from "@papergenerals/game/engine/index";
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
  const { id, variant, moves, options, fen } = event.data;
  try {
    const result = engineSearch(variant, moves, options, fen);
    scope.postMessage({ id, ok: true, result });
  } catch (error) {
    scope.postMessage({
      id,
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
});
