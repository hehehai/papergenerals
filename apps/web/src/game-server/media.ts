import { getAuth } from "@papergenerals/auth";
const MEDIA_PATH =
  /^\/media\/(ai\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.(?:png|jpeg|jpg|webp))$/;

/** Serves AI-generated piece art from R2 (`/media/ai/<user>/<id>.<ext>`). */
export async function handleMediaRequest(
  request: Request,
  env: Env
): Promise<Response | null> {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const pathname = new URL(request.url).pathname;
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
  const match =
    MEDIA_PATH.exec(pathname) ??
    /^\/media\/(custom\/[a-f0-9]{64}\.png)$/.exec(pathname);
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
