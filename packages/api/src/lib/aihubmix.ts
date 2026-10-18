/**
 * aihubmix · doubao-seedream image-to-image (`/v1/models/doubao/<model>/predictions`).
 *
 * Errors thrown here carry short, key-free messages only (status code or
 * what was wrong with the reply) — never the request, the response body or
 * the key — so the caller can log them as they are.
 */

export const AIHUBMIX_MODEL = "doubao-seedream-5-0-flash";
const ENDPOINT = `https://aihubmix.com/v1/models/doubao/${AIHUBMIX_MODEL}/predictions`;
const TIMEOUT_MS = 60_000;
/** Largest image accepted back (1K JPEG is ≈ 220 KB). */
const MAX_RESULT_BYTES = 8 * 1024 * 1024;

export class AihubmixError extends Error {
  override name = "AihubmixError";
}

export type ImageType = "image/png" | "image/jpeg" | "image/webp";

/** Image type from the file header, or null if it is not an image we keep. */
export function sniffImageType(bytes: Uint8Array): ImageType | null {
  if (
    bytes.length > 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  )
    return "image/png";
  if (
    bytes.length > 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  )
    return "image/jpeg";
  if (
    bytes.length > 12 &&
    String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP"
  )
    return "image/webp";
  return null;
}

export function base64ToBytes(b64: string) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function bytesToBase64(bytes: Uint8Array) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000)
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

export type FoundImage =
  | { kind: "base64"; data: string }
  | { kind: "url"; url: string };

const BASE64_KEYS = ["bytesBase64", "b64_json", "b64", "base64"];

/**
 * The first image in a predictions reply. Lenient about the shape:
 * `{output: [{bytesBase64}]}` (what doubao returns today), `{data: [{b64_json}]}`,
 * `{output: {url}}`, plain strings in an array, data URLs…
 */
export function findImageInResponse(
  body: unknown,
  depth = 0
): FoundImage | null {
  if (depth > 6 || body == null) return null;
  if (typeof body === "string") {
    const data = /^data:image\/[a-z]+;base64,(.+)$/s.exec(body);
    if (data) return { kind: "base64", data: data[1]! };
    if (body.startsWith("https://")) return { kind: "url", url: body };
    return null;
  }
  if (Array.isArray(body)) {
    for (const item of body) {
      const found = findImageInResponse(item, depth + 1);
      if (found) return found;
    }
    return null;
  }
  if (typeof body !== "object") return null;
  const obj = body as Record<string, unknown>;
  for (const key of BASE64_KEYS) {
    const value = obj[key];
    if (typeof value === "string" && value.length > 100) {
      const data = /^data:image\/[a-z]+;base64,(.+)$/s.exec(value);
      return { kind: "base64", data: data ? data[1]! : value };
    }
  }
  for (const key of ["url", "image_url", "image"]) {
    const value = obj[key];
    if (typeof value === "string") {
      const found = findImageInResponse(value, depth + 1);
      if (found) return found;
    }
  }
  for (const key of ["output", "data", "images", "result", "results"]) {
    if (key in obj) {
      const found = findImageInResponse(obj[key], depth + 1);
      if (found) return found;
    }
  }
  return null;
}

/** Decode / download a found image and check it really is one. */
export async function loadFoundImage(
  found: FoundImage,
  fetchImpl: typeof fetch = fetch,
  signal?: AbortSignal
): Promise<{ bytes: Uint8Array; type: ImageType }> {
  let bytes: Uint8Array;
  if (found.kind === "base64") {
    try {
      bytes = base64ToBytes(found.data.replace(/\s+/g, ""));
    } catch {
      throw new AihubmixError("reply image is not valid base64");
    }
  } else {
    const res = await fetchImpl(found.url, { signal });
    if (!res.ok) throw new AihubmixError(`image download HTTP ${res.status}`);
    bytes = new Uint8Array(await res.arrayBuffer());
  }
  if (bytes.length > MAX_RESULT_BYTES)
    throw new AihubmixError(`reply image too large (${bytes.length} bytes)`);
  const type = sniffImageType(bytes);
  if (!type)
    throw new AihubmixError(`reply is not an image (${bytes.length} bytes)`);
  return { bytes, type };
}

/**
 * Redraw `image` (a PNG/JPEG data URL) following `prompt`; returns a ~1024²
 * JPEG. Gives up after 60 s.
 */
export async function aihubmixImageToImage(options: {
  apiKey: string;
  image: { bytes: Uint8Array; type: string };
  prompt: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}) {
  const fetchImpl = options.fetchImpl ?? fetch;
  const signal = AbortSignal.timeout(options.timeoutMs ?? TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetchImpl(ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${options.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        input: {
          image: `data:${options.image.type};base64,${bytesToBase64(options.image.bytes)}`,
          prompt: options.prompt,
          size: "1K",
          stream: false,
          response_format: "b64_json",
          watermark: false,
        },
      }),
      signal,
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    throw new AihubmixError(
      name === "TimeoutError" || name === "AbortError"
        ? "request timed out"
        : `request failed (${name || "network"})`
    );
  }
  if (!res.ok) {
    // The body may echo the request; keep only the status.
    await res.body?.cancel().catch(() => {});
    throw new AihubmixError(`HTTP ${res.status}`);
  }
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new AihubmixError("reply is not JSON");
  }
  const found = findImageInResponse(body);
  if (!found) throw new AihubmixError("reply has no image");
  return loadFoundImage(found, fetchImpl, signal);
}
