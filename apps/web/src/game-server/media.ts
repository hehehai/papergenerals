import { getAuth } from "@papergenerals/auth";
import { TUTORIAL_MEDIA_PATH } from "../game/learn/voices";
const MEDIA_PATH =
  /^\/media\/(ai\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.(?:png|jpeg|jpg|webp))$/;

/**
 * 新手教程配音 (`/media/tutorial/<course>/<locale>/<key>-<hash>.mp3`, see
 * game/learn/voices.ts): uploaded by scripts/tutorial-audio.mjs. The file
 * name changes with the words, so it is cached for good. Audio elements ask
 * for byte ranges (Safari needs them to play at all): answered with 206.
 */

async function tutorialAudio(request: Request, env: Env, key: string) {
  const range = request.headers.get("range");
  let object: R2ObjectBody | null;
  try {
    object = await env.R2.get(key, range ? { range: request.headers } : {});
  } catch {
    // A range outside the file.
    return new Response("Range not satisfiable", { status: 416 });
  }
  if (!object) return new Response("Not found", { status: 404 });
  const headers = new Headers({
    "content-type": "audio/mpeg",
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=31536000, immutable",
    "x-content-type-options": "nosniff",
    etag: object.httpEtag,
  });
  const r = object.range as
    | { offset?: number; length?: number; suffix?: number }
    | undefined;
  if (range && r) {
    const start =
      r.suffix !== undefined
        ? Math.max(0, object.size - r.suffix)
        : (r.offset ?? 0);
    const length =
      r.suffix !== undefined
        ? object.size - start
        : (r.length ?? object.size - start);
    headers.set(
      "content-range",
      `bytes ${start}-${start + length - 1}/${object.size}`
    );
    headers.set("content-length", String(length));
    return new Response(request.method === "HEAD" ? null : object.body, {
      status: 206,
      headers,
    });
  }
  headers.set("content-length", String(object.size));
  return new Response(request.method === "HEAD" ? null : object.body, {
    headers,
  });
}

/** Serves AI-generated piece art from R2 (`/media/ai/<user>/<id>.<ext>`). */
export async function handleMediaRequest(
  request: Request,
  env: Env
): Promise<Response | null> {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const pathname = new URL(request.url).pathname;
  const tutorial = TUTORIAL_MEDIA_PATH.exec(pathname);
  if (tutorial) return tutorialAudio(request, env, tutorial[1]!);
  const source = /^\/media\/workshop-source\/([a-f0-9]{64})\.png$/.exec(
    pathname
  );
  if (source) {
    const session = await getAuth().api.getSession({
      headers: request.headers,
    });
    if (!session) return new Response("Unauthorized", { status: 401 });
    const object = await env.R2.get(
      `workshop-private/${session.user.id}/${source[1]}.png`
    );
    if (!object) return new Response("Not found", { status: 404 });
    return new Response(request.method === "HEAD" ? null : object.body, {
      headers: {
        "content-type": "image/png",
        "cache-control": "private, no-store",
        "x-content-type-options": "nosniff",
      },
    });
  }
  // Feedback screenshots (api common.upload): their owner and admins only.
  const feedback =
    /^\/media\/(feedback\/([A-Za-z0-9_-]+)\/[A-Za-z0-9_-]+\.(?:png|jpeg|webp))$/.exec(
      pathname
    );
  if (feedback) {
    const session = await getAuth().api.getSession({
      headers: request.headers,
    });
    if (
      !session ||
      (session.user.id !== feedback[2] &&
        (session.user as { role?: string }).role !== "ADMIN")
    )
      return new Response("Unauthorized", { status: 401 });
    const object = await env.R2.get(feedback[1]!);
    if (!object) return new Response("Not found", { status: 404 });
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("x-content-type-options", "nosniff");
    headers.set("cache-control", "private, max-age=86400");
    return new Response(request.method === "HEAD" ? null : object.body, {
      headers,
    });
  }
  const match =
    MEDIA_PATH.exec(pathname) ??
    /^\/media\/(custom\/[a-f0-9]{64}\.png)$/.exec(pathname) ??
    // Admin uploads (api common.adminUpload), public.
    /^\/media\/(uploads\/[A-Za-z0-9_-]+\.(?:png|jpeg|webp|mp4|webm))$/.exec(
      pathname
    );
  if (!match) return null;
  const object = await env.R2.get(match[1]!);
  if (!object) return new Response("Not found", { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("x-content-type-options", "nosniff");
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  return new Response(request.method === "HEAD" ? null : object.body, {
    headers,
  });
}
