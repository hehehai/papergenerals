import type { RasterRequest, RasterResult } from "./shogi-raster";
import { drawShogiSticker } from "./shogi-sticker-art";

function surface(w: number, h: number) {
  const canvas = new OffscreenCanvas(w, h);
  canvas.getContext("2d", { willReadFrequently: true });
  return canvas;
}

async function decode(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Sticker HTTP ${res.status}`);
  return createImageBitmap(await res.blob());
}

// Start decoding even while the main thread is busy constructing the board.
// Both sides share the same source for this short-lived worker's lifetime.
const images = new Map<string, Promise<ImageBitmap>>();
async function render({ id, base, side, url }: RasterRequest) {
  const cached = images.get(url);
  const load = cached ?? decode(url);
  if (!images.size) self.postMessage("started");
  images.set(url, load);
  let img: ImageBitmap;
  try {
    img = await load;
  } catch {
    // Allow a later retry. Only the sides waiting on this source need CPU fallback.
    if (images.get(url) === load) images.delete(url);
    self.postMessage({ id, failed: true } satisfies RasterResult);
    return;
  }
  const layers = drawShogiSticker(surface, img, base, side, false);
  const front = layers.front.transferToImageBitmap();
  const back = layers.back.transferToImageBitmap();
  const edge = layers.edge.transferToImageBitmap();
  // Clone the original once so promotion remains synchronous. Transfer all
  // three finished layers without readback, including the mirrored back.
  const source = cached ? undefined : img;
  self.postMessage(
    {
      id,
      front,
      back,
      edge,
      source,
      region: layers.region,
    } satisfies RasterResult,
    {
      transfer: [front, back, edge],
    }
  );
}

self.onmessage = ({ data }: MessageEvent<RasterRequest>) => {
  void render(data).catch(() => self.postMessage(null));
};
