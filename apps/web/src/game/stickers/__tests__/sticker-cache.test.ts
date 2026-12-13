import { afterEach, expect, it, vi } from "vite-plus/test";
import { STICKERS, stickerCanvases, stickerThumb } from "../index";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("keeps only thumbnails for browsing; reuses placed textures and lazy backs", () => {
  const ctx = new Proxy({}, { get: () => () => {} });
  vi.stubGlobal("document", {
    createElement: () => ({ getContext: () => ctx, toDataURL: () => "png" }),
  });
  const { tophat, crown } = STICKERS;
  const hatDraw = vi.spyOn(tophat, "draw");
  expect(stickerThumb("tophat")).toBe("png");
  expect(stickerThumb("tophat")).toBe("png");
  expect(hatDraw).toHaveBeenCalledTimes(1);
  const hat = stickerCanvases("tophat", tophat.color);
  expect(hatDraw).toHaveBeenCalledTimes(2);
  expect(stickerCanvases("tophat", tophat.color)).toBe(hat);
  expect(hat.back).toBe(hat.back);
  const crownDraw = vi.spyOn(crown, "draw");
  stickerCanvases("crown", crown.color);
  stickerThumb("crown");
  expect(crownDraw).toHaveBeenCalledTimes(1);
});
