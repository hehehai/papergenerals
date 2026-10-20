/**
 * Byte ranges for audio served from the cache: `<audio>` asks for
 * `Range: bytes=0-` (Safari insists on a 206 answer), the cache holds the
 * whole file.
 */

/** Inclusive byte range, or "invalid" (answer 416), or null (no / unsupported header: whole file). */
export function parseRange(
  header: string | null,
  size: number
): { start: number; end: number } | "invalid" | null {
  if (!header) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  // Several ranges (a,b) or other units: just send the whole file.
  if (!m) return null;
  const [, a, b] = m;
  if (a === "" && b === "") return null;
  let start: number;
  let end: number;
  if (a === "") {
    // suffix: the last b bytes
    const n = Number(b);
    if (n === 0) return "invalid";
    start = Math.max(0, size - n);
    end = size - 1;
  } else {
    start = Number(a);
    end = b === "" ? size - 1 : Math.min(Number(b), size - 1);
  }
  if (start >= size || start > end) return "invalid";
  return { start, end };
}

/** The answer to `rangeHeader` from a whole cached response. */
export async function rangeResponse(
  full: Response,
  rangeHeader: string | null
): Promise<Response> {
  if (!rangeHeader) return full;
  const blob = await full.blob();
  const range = parseRange(rangeHeader, blob.size);
  const type = full.headers.get("content-type") ?? "application/octet-stream";
  if (range === "invalid")
    return new Response(null, {
      status: 416,
      headers: { "content-range": `bytes */${blob.size}` },
    });
  if (!range)
    return new Response(blob, {
      status: 200,
      headers: {
        "content-type": type,
        "content-length": String(blob.size),
        "accept-ranges": "bytes",
      },
    });
  const part = blob.slice(range.start, range.end + 1, type);
  return new Response(part, {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "content-type": type,
      "content-length": String(part.size),
      "content-range": `bytes ${range.start}-${range.end}/${blob.size}`,
      "accept-ranges": "bytes",
    },
  });
}
