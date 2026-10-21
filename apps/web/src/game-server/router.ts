import { roomCodeSchema } from "@papergenerals/game";
import { deniedJson, deniedSocket } from "./denied";
import { ROOM_HEADER } from "./game-room";
import {
  encodeIdentity,
  IDENTITY_HEADER,
  DEVICE_HEADER,
  deviceToken,
  IP_HEADER,
  resolveIdentity,
} from "./identity";
import { allowRate } from "./rate";
import { MAX_MESSAGE_BYTES } from "./room-limits";

const ROOM_PATH =
  /^\/api\/rooms\/([A-Za-z0-9]{4,8})\/(ws|state|send|leave|resign|debug)$/;

type Action = "ws" | "state" | "send" | "leave" | "resign" | "debug";

/**
 * Room endpoints, all authenticated the same way (Better Auth session, or a
 * guest id + nickname from the query string) and forwarded to the room's
 * Durable Object:
 * - `GET  /api/rooms/:code/ws`    WebSocket (normal transport); `?watch=1` never seats
 * - `GET  /api/rooms/:code/state` polling fallback: current RoomState (+ chat)
 * - `POST /api/rooms/:code/send`  polling fallback: one ClientMessage
 * - `POST /api/rooms/:code/leave` leave this room from another page (3-room list)
 * - `POST /api/rooms/:code/resign` resign my game here from another room's page (G1)
 * - `GET  /api/rooms/:code/debug` development only: DO diagnostics
 *
 * Rate limits (wrangler.toml): joins per person (RL_JOIN) and per IP
 * (RL_JOIN_IP), polls per IP (RL_POLL_IP). The rest is per room (room-limits.ts).
 */
export async function handleRoomRequest(
  request: Request,
  env: Env
): Promise<Response | null> {
  const url = new URL(request.url);
  const match = ROOM_PATH.exec(url.pathname);
  if (!match) return null;
  const code = match[1]!.toUpperCase();
  const action = match[2] as Action;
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
  if (action === "send" || action === "leave" || action === "resign") {
    if (request.method !== "POST")
      return new Response("Method not allowed", { status: 405 });
  }
  if (action === "send") {
    const length = Number(request.headers.get("content-length") ?? 0);
    if (length > MAX_MESSAGE_BYTES)
      return Response.json(
        { error: "消息太大了", code: "too_large" },
        { status: 413 }
      );
  }

  const ip = request.headers.get("cf-connecting-ip") ?? "";
  if (action === "state" && !(await allowRate(env, "RL_POLL_IP", ip || "?")))
    return Response.json(
      { error: "刷新太快啦", code: "poll_too_fast" },
      { status: 429, headers: { "cache-control": "no-store" } }
    );

  const identity = await resolveIdentity(request, url, env.DB);
  if (!identity)
    return action === "ws"
      ? new Response("Missing identity", { status: 401 })
      : Response.json(
          { error: "身份信息丢失了，请刷新页面再试", code: "no_identity" },
          { status: 401 }
        );

  if (action === "ws" || action === "leave" || action === "resign") {
    const [byPerson, byIp] = await Promise.all([
      allowRate(env, "RL_JOIN", identity.id),
      allowRate(env, "RL_JOIN_IP", ip || "?"),
    ]);
    if (!byPerson || !byIp)
      return action === "ws"
        ? deniedSocket({ code: "join_rate_limited" })
        : deniedJson({ code: "join_rate_limited" });
  }

  const headers = new Headers(request.headers);
  headers.set(IDENTITY_HEADER, encodeIdentity(identity));
  headers.set(IP_HEADER, ip);
  headers.set(
    DEVICE_HEADER,
    await deviceToken(env.BETTER_AUTH_SECRET, url.searchParams.get("guest"))
  );
  headers.set(ROOM_HEADER, code);
  const stub = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(code));
  return stub.fetch(new Request(request, { headers }));
}
