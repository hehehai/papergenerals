/**
 * Can this browser make a WebGL context at all? Asked once, before the 3D
 * board downloads three.js: with WebGL off (some crawlers — Google renders
 * pages without a GPU —, `--disable-webgl`, a blocklisted driver) the board
 * goes straight to 2D, without fetching three.js only to have its renderer
 * fail. A browser that says yes and then fails anyway still falls back
 * (board-view.tsx catches the scene's error).
 */
let cached: boolean | undefined;

export function webglAvailable(
  doc: Pick<Document, "createElement"> | undefined = typeof document ===
  "undefined"
    ? undefined
    : document
): boolean {
  if (cached !== undefined) return cached;
  if (!doc) return true; // the server: decide in the browser
  let ok = false;
  try {
    const canvas = doc.createElement("canvas");
    const gl = (canvas.getContext("webgl2") ??
      canvas.getContext("webgl")) as WebGLRenderingContext | null;
    ok = !!gl;
    // Give the probe's context back now (browsers keep only a few).
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    ok = false;
  }
  cached = ok;
  return ok;
}

/** Tests: ask again. */
export function resetWebglProbeForTests() {
  cached = undefined;
}
