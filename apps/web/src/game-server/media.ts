const MEDIA_PATH =
  /^\/media\/(ai\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.(?:png|jpeg|jpg|webp))$/;

/** Serves AI-generated piece art from R2 (`/media/ai/<user>/<id>.<ext>`). */
export async function handleMediaRequest(
  request: Request,
  env: Env
): Promise<Response | null> {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const match = MEDIA_PATH.exec(new URL(request.url).pathname);
  if (!match) return null;
  const object = await env.R2.get(match[1]!);
  if (!object) return new Response("Not found", { status: 404 });
  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=31536000, immutable");
  return new Response(request.method === "HEAD" ? null : object.body, {
    headers,
  });
}
