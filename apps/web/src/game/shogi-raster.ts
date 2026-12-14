import type { ShogiBasePieceType, Side } from "@papergenerals/game";
import { cpuCanvas } from "./canvas";
import type { PaperCutout } from "./cutout";

export interface RasterRequest {
  id: number;
  base: ShogiBasePieceType;
  side: Side;
  url: string;
}
export type RasterResult = RasterLayers | { id: number; failed: true };
interface RasterLayers {
  id: number;
  region: PaperCutout["region"];
  source?: ImageBitmap;
  front: ImageBitmap;
  back: ImageBitmap;
  edge: ImageBitmap;
}

interface Layers {
  cutout: PaperCutout;
  source?: HTMLCanvasElement;
}
const jobs = new Map<number, (layers: Layers | null) => void>();
let sequence = 0;
let worker: Worker | undefined;
let disabled = false;
let timer: ReturnType<typeof setTimeout>;
let starting = false;
let signalStart: (() => void) | undefined;

/** The home demo calls this once, immediately after queuing its warmup.
 * Give the first fetch a head start over shader compilation, not a bitmap. */
export function waitForRasterStart() {
  if (!starting) return;
  starting = false;
  return new Promise<void>((resolve) => {
    const limit = setTimeout(resolve, 300);
    signalStart = () => {
      clearTimeout(limit);
      resolve();
    };
  });
}

export function canRasterize() {
  return (
    !disabled &&
    typeof Worker !== "undefined" &&
    typeof createImageBitmap === "function" &&
    typeof OffscreenCanvas !== "undefined" &&
    typeof OffscreenCanvas.prototype.transferToImageBitmap === "function"
  );
}

// Stop on idle, or fall back for the whole batch after a stall or worker error.
function stop() {
  clearTimeout(timer);
  starting = false;
  signalStart?.();
  signalStart = undefined;
  worker?.terminate();
  worker = undefined;
  if (jobs.size) {
    disabled = true;
    for (const resolve of jobs.values()) resolve(null);
    jobs.clear();
  }
}
function watch() {
  clearTimeout(timer);
  timer = setTimeout(stop, jobs.size ? 5000 : 1000);
}

function canvas(bitmap: ImageBitmap) {
  const surface = cpuCanvas(bitmap.width, bitmap.height);
  surface.getContext("2d")!.drawImage(bitmap, 0, 0);
  return surface;
}

function receive(data: RasterResult) {
  const resolve = jobs.get(data.id);
  if ("failed" in data) {
    resolve?.(null);
  } else {
    const { front, back, edge, region, source } = data;
    try {
      if (!resolve) return;
      resolve({
        cutout: {
          front: canvas(front),
          back: canvas(back),
          edge: canvas(edge),
          region,
        },
        source: source && canvas(source),
      });
    } catch {
      stop();
    } finally {
      source?.close();
      front.close();
      back.close();
      edge.close();
    }
  }
  if (jobs.delete(data.id)) watch();
}

function start() {
  const w = new Worker(new URL("./shogi-raster.worker.ts", import.meta.url), {
    type: "module",
  });
  starting = true;
  w.onmessage = (e: MessageEvent<RasterResult | "started" | null>) => {
    if (e.data === "started") {
      starting = false;
      signalStart?.();
      signalStart = undefined;
    } else if (!e.data) stop();
    else receive(e.data);
  };
  w.onerror = (e) => {
    e.preventDefault();
    stop();
  };
  w.onmessageerror = stop;
  return w;
}

export function rasterSticker(
  base: ShogiBasePieceType,
  side: Side,
  url: string
) {
  return new Promise<Layers | null>((resolve) => {
    const id = ++sequence;
    jobs.set(id, resolve);
    watch();
    try {
      worker ??= start();
      worker.postMessage({ id, base, side, url } satisfies RasterRequest);
    } catch {
      stop();
    }
  });
}
