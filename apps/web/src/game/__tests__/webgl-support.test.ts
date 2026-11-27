import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { resetWebglProbeForTests, webglAvailable } from "../webgl-support";

/** A document whose canvases answer getContext with `answer`. */
function fakeDoc(answer: (type: string) => unknown) {
  const getContext = vi.fn(answer);
  const doc = {
    createElement: () => ({ getContext }),
  } as unknown as Document;
  return { doc, getContext };
}

describe("webglAvailable (3D board → 2D without WebGL)", () => {
  afterEach(resetWebglProbeForTests);

  it("yes with WebGL 2, and gives the probe's context back", () => {
    const loseContext = vi.fn();
    const { doc } = fakeDoc(() => ({
      getExtension: () => ({ loseContext }),
    }));
    expect(webglAvailable(doc)).toBe(true);
    expect(loseContext).toHaveBeenCalledOnce();
  });

  it("yes with WebGL 1 only", () => {
    const { doc, getContext } = fakeDoc((t) =>
      t === "webgl" ? { getExtension: () => null } : null
    );
    expect(webglAvailable(doc)).toBe(true);
    expect(getContext).toHaveBeenCalledWith("webgl2");
    expect(getContext).toHaveBeenCalledWith("webgl");
  });

  it("no when WebGL is off (Google's renderer, --disable-webgl)", () => {
    expect(webglAvailable(fakeDoc(() => null).doc)).toBe(false);
  });

  it("no (and no error) when getContext throws", () => {
    const { doc } = fakeDoc(() => {
      throw new Error("Error creating WebGL context.");
    });
    expect(() => webglAvailable(doc)).not.toThrow();
    resetWebglProbeForTests();
    expect(webglAvailable(doc)).toBe(false);
  });

  it("asks once per page", () => {
    const { doc, getContext } = fakeDoc(() => null);
    webglAvailable(doc);
    webglAvailable(doc);
    expect(getContext).toHaveBeenCalledTimes(2); // webgl2 + webgl, once
  });

  it("the board view asks before it loads three.js", async () => {
    const { readFileSync } = await import("node:fs");
    const code = readFileSync(
      new URL(
        "../../components/features/game/board/board-view.tsx",
        import.meta.url
      ),
      "utf8"
    );
    const probe = code.indexOf("webglAvailable()");
    expect(probe).toBeGreaterThan(0);
    expect(probe).toBeLessThan(code.indexOf('import("@/game/board-scene")'));
  });
});
