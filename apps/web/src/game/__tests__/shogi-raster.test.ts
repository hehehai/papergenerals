import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";
import type { RasterRequest, RasterResult } from "../shogi-raster";

vi.mock("../canvas", () => ({
  cpuCanvas: (width: number, height: number) => ({
    width,
    height,
    getContext: () => ({
      drawImage() {},
      getImageData: () => ({ data: new Uint8Array(0) }),
      save() {},
      restore() {},
      beginPath() {},
      roundRect() {},
      fill() {},
    }),
  }),
}));
vi.mock("../cutout", () => ({
  drawCutoutLayers: vi.fn(() => ({ front: {}, back: {}, edge: {} })),
}));

const workers: FakeWorker[] = [];
class FakeWorker {
  requests: RasterRequest[] = [];
  terminate = vi.fn();
  onmessage!: (event: { data: RasterResult }) => void;
  constructor() {
    workers.push(this);
  }
  postMessage(request: RasterRequest) {
    this.requests.push(request);
  }
  respond(index: number, width: number) {
    const close = vi.fn();
    const bitmap = { width, height: width, close } as unknown as ImageBitmap;
    this.onmessage({
      data: {
        id: this.requests[index].id,
        region: { x0: 0, x1: 1, y0: 0, y1: 1 },
        front: bitmap,
        back: bitmap,
        edge: bitmap,
      },
    });
    expect(close).toHaveBeenCalledTimes(3);
  }
}

describe("Shogi sticker raster jobs", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    vi.stubGlobal("Worker", FakeWorker);
    vi.stubGlobal(
      "OffscreenCanvas",
      class {
        transferToImageBitmap() {}
      }
    );
    vi.stubGlobal("createImageBitmap", async () => ({ close() {} }));
    vi.stubGlobal(
      "Image",
      class {
        onload!: () => void;
        set src(_url: string) {
          this.onload();
        }
      }
    );
  });
  afterEach(() => {
    workers.length = 0;
    vi.unstubAllGlobals();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("joins warmup, never draws a decoded but pending sticker in peek, and retires on idle", async () => {
    const {
      warmShogiSticker,
      loadShogiStickerCutout: load,
      peekShogiStickerCutout: peek,
    } = await import("../shogi-stickers");
    warmShogiSticker("P");
    await vi.advanceTimersByTimeAsync(0);
    expect(peek("P", "r")).toBeNull();
    const first = load("P", "r");
    const second = load("P", "r");
    const opposite = load("P", "b");
    expect(workers).toHaveLength(1);
    const worker = workers[0];
    expect(worker.requests).toHaveLength(2);
    worker.respond(1, 25);
    worker.respond(0, 40);
    expect((await opposite).front.width).toBe(25);
    expect((await first).front.width).toBe(40);
    expect(await first).toBe(await second);
    expect(peek("P", "r")).toBe(await first);
    await vi.advanceTimersByTimeAsync(1000);
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it("recovers every outstanding side after a stall and ignores late replies", async () => {
    const { loadShogiStickerCutout: load } = await import("../shogi-stickers");
    const { drawCutoutLayers } = await import("../cutout");
    const both = Promise.all([load("K", "r"), load("K", "b")]);
    await vi.advanceTimersByTimeAsync(5000);
    const [first] = await both;
    expect(workers[0].terminate).toHaveBeenCalledOnce();
    workers[0].respond(0, 13);
    expect(await load("K", "r")).toBe(first);
    expect(drawCutoutLayers).toHaveBeenCalledTimes(2);
    await load("G", "r");
    expect(workers).toHaveLength(1);
    expect(drawCutoutLayers).toHaveBeenCalledTimes(3);
  });
});
