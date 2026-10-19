import { roomCodeSchema } from "@papergenerals/game";
import { ROOM_HEADER } from "./game-room";
import { encodeIdentity, IDENTITY_HEADER, resolveIdentity } from "./identity";

const ROOM_PATH = /^\/api\/rooms\/([A-Za-z0-9]{4,8})\/(ws|state|send|debug)$/;
/** Client messages are small; piece sets (`designs`) are the largest. */
const MAX_SEND_BYTES = 512 * 1024;

/**
 * Room endpoints, all authenticated the same way (Better Auth session, or a
 * guest id + nickname from the query string) and forwarded to the room's
 * Durable Object:
 * - `GET  /api/rooms/:code/ws`    WebSocket (normal transport)
 * - `GET  /api/rooms/:code/state` polling fallback: current RoomState (+ chat)
 * - `POST /api/rooms/:code/send`  polling fallback: one ClientMessage
 * - `GET  /api/rooms/:code/debug` development only: DO diagnostics
 */
export async function handleRoomRequest(
  request: Request,
  env: Env
): Promise<Response | null> {
  const url = new URL(request.url);
  const match = ROOM_PATH.exec(url.pathname);
  if (!match) return null;
  const code = match[1]!.toUpperCase();
  const action = match[2] as "ws" | "state" | "send" | "debug";
  if (!roomCodeSchema.safeParse(code).success)
    return new Response("Bad room code", { status: 400 });
  if (action === "debug") {
    // Development only: DO diagnostics (heartbeats must not wake the room).
    if ((env as { NODE_ENV?: string }).NODE_ENV !== "development")
      return new Response("Not found", { status: 404 });
    const stub = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(code));
    return Response.json(await stub.debugInfo());
  }
  if (action === "ws" && request.headers.get("Upgrade") !== "websocket")
    return new Response("Expected websocket", { status: 426 });
  if (action === "state" && request.method !== "GET")
    return new Response("Method not allowed", { status: 405 });
  if (action === "send") {
    if (request.method !== "POST")
      return new Response("Method not allowed", { status: 405 });
    const length = Number(request.headers.get("content-length") ?? 0);
    if (length > MAX_SEND_BYTES)
      return Response.json(
        { error: "消息太大了", code: "too_large" },
        { status: 413 }
      );
  }

  const identity = await resolveIdentity(request, url);
  if (!identity)
    return action === "ws"
      ? new Response("Missing identity", { status: 401 })
      : Response.json(
          { error: "身份信息丢失了，请刷新页面再试", code: "no_identity" },
          { status: 401 }
        );

  const headers = new Headers(request.headers);
  headers.set(IDENTITY_HEADER, encodeIdentity(identity));
  headers.set(ROOM_HEADER, code);
  const stub = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(code));
  return stub.fetch(new Request(request, { headers }));
}
