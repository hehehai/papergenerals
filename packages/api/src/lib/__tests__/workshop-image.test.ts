import { describe, expect, it } from "vite-plus/test";
import { validateWorkshopPng } from "../workshop-image";
// A real 1x1 PNG; bounds and truncation are validated independently of MIME.
const png = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a/rkAAAAASUVORK5CYII="
  ),
  (c) => c.charCodeAt(0)
);
describe("workshop image envelope", () => {
  it("accepts a bounded static PNG", () =>
    expect(validateWorkshopPng(png, 840)).toBe(true));
  it("rejects forged types, truncation and appended content", () => {
    expect(
      validateWorkshopPng(
        new TextEncoder().encode("<svg onload=alert(1)>"),
        840
      )
    ).toBe(false);
    expect(validateWorkshopPng(png.slice(0, -1), 840)).toBe(false);
    expect(validateWorkshopPng(new Uint8Array([...png, 0]), 840)).toBe(false);
  });
  it("rejects zero and oversized dimensions before storing bytes", () => {
    for (const width of [0, 841, 0xffffffff]) {
      const bytes = png.slice();
      new DataView(bytes.buffer).setUint32(16, width);
      expect(validateWorkshopPng(bytes, 840)).toBe(false);
    }
  });
});
