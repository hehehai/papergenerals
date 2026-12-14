import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import {
  resetWebglProbeForTests,
  webglAvailable,
  withWebgl,
} from "../webgl-support";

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

  it("starts the 3D download before releasing the probe, and reuses only the answer", () => {
    const loseContext = vi.fn();
    const { doc, getContext } = fakeDoc(() => ({
      getExtension: () => ({ loseContext }),
    }));
    const download = Promise.resolve("scene");
    const start = vi.fn(() => download);
    expect(withWebgl(start, doc)).toBe(download);
    expect(start).toHaveBeenCalledBefore(loseContext);
    expect(withWebgl(start, doc)).toBe(download);
    expect(start).toHaveBeenCalledTimes(2);
    expect(getContext).toHaveBeenCalledOnce();
    expect(loseContext).toHaveBeenCalledOnce();
  });

  it("gives the context back even if starting the download fails", () => {
    const loseContext = vi.fn();
    const { doc } = fakeDoc(() => ({
      getExtension: () => ({ loseContext }),
    }));
    const start = () => {
      throw new Error("failed download");
    };
    expect(() => withWebgl(start, doc)).toThrow("failed download");
    expect(loseContext).toHaveBeenCalledOnce();
  });

  it("skips Three on WebGL 1 only (WebGLRenderer needs WebGL 2)", () => {
    const { doc, getContext } = fakeDoc((t) =>
      t === "webgl" ? { getExtension: () => null } : null
    );
    const start = vi.fn();
    expect(withWebgl(start, doc)).toBeUndefined();
    expect(start).not.toHaveBeenCalled();
    expect(webglAvailable(doc)).toBe(false);
    expect(getContext).toHaveBeenCalledExactlyOnceWith("webgl2");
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
    expect(getContext).toHaveBeenCalledOnce();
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
    const probe = code.indexOf("withWebgl(() =>");
    expect(probe).toBeGreaterThan(0);
    expect(probe).toBeLessThan(code.indexOf("return loadBoardScene(fonts)"));
  });
});
