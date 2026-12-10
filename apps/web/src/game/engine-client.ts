/**
 * Promise-based client for the engine worker. One search at a time: a new
 * request (or cancel()) aborts the running one. A search can't be
 * interrupted inside the worker, so aborting terminates the worker and the
 * next request starts a fresh one (a few ms; only the hash table is lost).
 */
import {
  ENGINE_LEVELS,
  type EngineSearchOptions,
  type EngineSearchResult,
  type Move,
  type Variant,
} from "@papergenerals/game";

export interface EngineRequest {
  id: number;
  /** 棋种: which engine answers. */
  variant: Variant;
  /** Game moves from the initial position (keeps repetition history). */
  moves: Move[];
  options: EngineSearchOptions;
  /** Start from this position instead (lessons). */
  fen?: string;
}

export type EngineResponse =
  | { id: number; ok: true; result: EngineSearchResult }
  | { id: number; ok: false; error: string };

export class EngineCancelledError extends Error {
  constructor() {
    super("engine search cancelled");
    this.name = "EngineCancelledError";
  }
}

interface Pending {
  id: number;
  resolve: (r: EngineSearchResult) => void;
  reject: (e: Error) => void;
  timer: ReturnType<typeof setTimeout>;
  request: EngineRequest;
}

export class EngineClient {
  private worker: Worker | null = null;
  private pending: Pending | null = null;
  private seq = 0;
  /** Worker unavailable (old browser / blocked): search on the main thread. */
  private fallback = false;

  get busy() {
    return this.pending !== null;
  }

  search(
    variant: Variant,
    moves: readonly Move[],
    options: EngineSearchOptions,
    { timeoutMs, fen }: { timeoutMs?: number; fen?: string } = {}
  ): Promise<EngineSearchResult> {
    this.cancel();
    const request: EngineRequest = {
      id: ++this.seq,
      variant,
      moves: moves.map((m) => ({
        from: m.from ? [m.from[0], m.from[1]] : null,
        to: [m.to[0], m.to[1]],
        ...(m.promotion && { promotion: m.promotion }),
        ...(m.promote && { promote: true }),
        ...(m.drop && { drop: m.drop }),
      })),
      options,
      ...(fen && { fen }),
    };
    const budget =
      options.timeMs ?? ENGINE_LEVELS[options.level ?? "normal"].timeMs;
    return new Promise<EngineSearchResult>((resolve, reject) => {
      const timer = setTimeout(
        () => {
          if (this.pending?.id !== request.id) return;
          this.pending = null;
          this.kill();
          reject(new Error("engine timeout"));
        },
        timeoutMs ?? budget * 3 + 5000
      );
      this.pending = { id: request.id, resolve, reject, timer, request };
      this.dispatch(request);
    });
  }

  /** Abort the running search (its promise rejects with EngineCancelledError). */
  cancel() {
    const p = this.pending;
    if (!p) return;
    this.pending = null;
    clearTimeout(p.timer);
    this.kill();
    p.reject(new EngineCancelledError());
  }

  dispose() {
    this.cancel();
    this.kill();
  }

  // ------------------------------------------------------------ internals

  private dispatch(request: EngineRequest) {
    if (!this.fallback) {
      try {
        this.ensureWorker().postMessage(request);
        return;
      } catch (error) {
        console.warn("engine worker unavailable, using main thread", error);
        this.fallback = true;
      }
    }
    void this.runInline(request);
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker(new URL("./engine.worker.ts", import.meta.url), {
      type: "module",
      name: "pg-engine",
    });
    worker.addEventListener("message", (e: MessageEvent<EngineResponse>) =>
      this.settle(e.data)
    );
    worker.addEventListener("error", (e) => {
      console.warn("engine worker failed, using main thread", e.message);
      e.preventDefault();
      this.kill();
      this.fallback = true;
      if (this.pending) void this.runInline(this.pending.request);
    });
    this.worker = worker;
    return worker;
  }

  private async runInline(request: EngineRequest) {
    // Yield first so the UI can paint "thinking…"; keep it short since it
    // blocks the page.
    await new Promise((r) => setTimeout(r, 30));
    if (this.pending?.id !== request.id) return;
    try {
      const { engineSearch } = await import("@papergenerals/game/engine/index");
      const level = ENGINE_LEVELS[request.options.level ?? "normal"];
      const result = engineSearch(
        request.variant,
        request.moves,
        {
          ...request.options,
          timeMs: Math.min(request.options.timeMs ?? level.timeMs, 1200),
        },
        request.fen
      );
      this.settle({ id: request.id, ok: true, result });
    } catch (error) {
      this.settle({
        id: request.id,
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  private settle(res: EngineResponse) {
    const p = this.pending;
    if (!p || p.id !== res.id) return;
    this.pending = null;
    clearTimeout(p.timer);
    if (res.ok) p.resolve(res.result);
    else p.reject(new Error(res.error));
  }

  private kill() {
    this.worker?.terminate();
    this.worker = null;
  }
}
