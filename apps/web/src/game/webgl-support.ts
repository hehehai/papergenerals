/** Three's WebGLRenderer needs WebGL 2. Probe once per page, before any
 * downloads: a browser without it goes straight to the flat board. */
let cached: boolean | undefined;

type CanvasDocument = Pick<Document, "createElement">;

/** Start loading while the probe is still live. Returning its context can
 * synchronously wait on the GPU; don't serialize the network behind it. */
export function withWebgl<T>(
  start: () => T,
  doc: CanvasDocument | undefined = typeof document === "undefined"
    ? undefined
    : document
): T | undefined {
  if (cached !== undefined) return cached ? start() : undefined;
  if (!doc) return start(); // SSR: defer the decision to the browser
  let gl: WebGL2RenderingContext | null;
  try {
    const canvas = doc.createElement("canvas");
    canvas.width = canvas.height = 1;
    gl = canvas.getContext("webgl2");
  } catch {
    gl = null;
  }
  cached = !!gl;
  if (!gl) return;
  try {
    return start();
  } finally {
    try {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      // The probe may have lost its context already.
    }
  }
}

/** The workshop checks support before starting a preview. */
export function webglAvailable(doc?: CanvasDocument): boolean {
  return !!withWebgl(() => true, doc);
}

/** Tests: ask again. */
export function resetWebglProbeForTests() {
  cached = undefined;
}
