import type { RasterRequest, RasterResult } from "./shogi-raster";
import { drawShogiSticker } from "./shogi-sticker-art";

function surface(w: number, h: number) {
  const canvas = new OffscreenCanvas(w, h);
  canvas.getContext("2d", { willReadFrequently: true });
  return canvas;
}

// Start decoding even while the main thread is busy constructing the board.
// Both sides share the same source for this short-lived worker's lifetime.
const images = new Map<string, Promise<ImageBitmap>>();
async function render({ id, base, side, url }: RasterRequest) {
  const cached = images.get(url);
  const load =
    cached ??
    fetch(url)
      .then((res) => res.blob())
      .then((blob) => createImageBitmap(blob));
  images.set(url, load);
  const img = await load;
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
