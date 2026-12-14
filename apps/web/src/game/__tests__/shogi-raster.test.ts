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
const image = vi.fn();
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
        set src(url: string) {
          image(url);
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

  it("falls back only for the missing image, sharing it across both sides", async () => {
    const { loadShogiStickerCutout: load, warmShogiSticker } =
      await import("../shogi-stickers");
    const { drawCutoutLayers } = await import("../cutout");
    const warm = warmShogiSticker("K");
    const king = load("K", "r");
    const pawn = load("P", "b");
    const worker = workers[0];
    const fail = (index: number) =>
      worker.onmessage({
        data: { id: worker.requests[index].id, failed: true },
      });
    fail(0);
    fail(1);
    expect((await warm)![0]).toBe(await king);
    expect(image).toHaveBeenCalledOnce();
    expect(worker.terminate).not.toHaveBeenCalled();
    worker.respond(2, 19);
    expect((await pawn).front.width).toBe(19);
    const next = load("R", "r");
    worker.respond(3, 21);
    expect((await next).front.width).toBe(21);
    expect(drawCutoutLayers).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(999);
    fail(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(worker.terminate).toHaveBeenCalledOnce();
  });

  it("evicts failed worker decodes so later requests for the same URL retry", async () => {
    const scope = {
      postMessage: vi.fn(),
      onmessage(_event: { data: RasterRequest }) {},
    };
    const fetch = vi.fn(async () => new Response("invalid"));
    vi.stubGlobal("self", scope);
    vi.stubGlobal("fetch", fetch);
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockRejectedValue(new Error("invalid"))
    );
    await import("../shogi-raster.worker");
    const request = (id: number, side: "r" | "b") =>
      scope.onmessage({ data: { id, base: "K", side, url: "/king.webp" } });
    request(1, "r");
    request(2, "b");
    await vi.advanceTimersByTimeAsync(0);
    expect(fetch).toHaveBeenCalledOnce();
    expect(createImageBitmap).toHaveBeenCalledOnce();
    expect(scope.postMessage).toHaveBeenCalledWith({ id: 1, failed: true });
    expect(scope.postMessage).toHaveBeenCalledWith({ id: 2, failed: true });
    request(3, "r");
    await vi.advanceTimersByTimeAsync(0);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(scope.postMessage).toHaveBeenCalledWith({ id: 3, failed: true });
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
