import {
  MATCH_CLOSE,
  type MatchServerMessage,
  matchRequestSchema,
  roomCodeSchema,
} from "@papergenerals/game";
import { ROOM_HEADER } from "./game-room";
import { encodeIdentity, IDENTITY_HEADER, resolveIdentity } from "./identity";
import { MATCH_REQUEST_HEADER, MATCHMAKER_NAME } from "./matchmaker";

const ROOM_PATH = /^\/api\/rooms\/([A-Za-z0-9]{4,8})\/(ws|state|send|debug)$/;
const MATCH_PATH = "/api/match/ws";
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
      return Response.json({ error: "消息太大了" }, { status: 413 });
  }

  const identity = await resolveIdentity(request, url);
  if (!identity)
    return action === "ws"
      ? new Response("Missing identity", { status: 401 })
      : Response.json(
          { error: "身份信息丢失了，请刷新页面再试" },
          { status: 401 }
        );

  const headers = new Headers(request.headers);
  headers.set(IDENTITY_HEADER, encodeIdentity(identity));
  headers.set(ROOM_HEADER, code);
  const stub = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(code));
  return stub.fetch(new Request(request, { headers }));
}

/**
 * Handles `/api/match/ws?mode=friendly|ranked&tc=10+5` (quick matchmaking):
 * authenticates like rooms and forwards the socket to the global Matchmaker.
 * Rejections are delivered as an `error` message on an accepted socket, since
 * browsers cannot read the body of a failed WebSocket handshake.
 */
export async function handleMatchRequest(
  request: Request,
  env: Env
): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== MATCH_PATH) return null;
  if (request.headers.get("Upgrade") !== "websocket")
    return new Response("Expected websocket", { status: 426 });

  const parsed = matchRequestSchema.safeParse({
    mode: url.searchParams.get("mode"),
    tc: url.searchParams.get("tc"),
  });
  if (!parsed.success)
    return rejectSocket("bad_request", "匹配参数不对，请刷新页面再试");

  const identity = await resolveIdentity(request, url);
  if (!identity)
    return rejectSocket("missing_identity", "身份信息丢失了，请刷新页面再试");
  if (parsed.data.mode === "ranked" && identity.guest)
    return rejectSocket("login_required", "积分赛需要先登录，游客可以打友谊赛");

  const headers = new Headers(request.headers);
  headers.set(IDENTITY_HEADER, encodeIdentity(identity));
  headers.set(MATCH_REQUEST_HEADER, JSON.stringify(parsed.data));
  const stub = env.MATCHMAKER.get(env.MATCHMAKER.idFromName(MATCHMAKER_NAME));
  return stub.fetch(new Request(request, { headers }));
}

function rejectSocket(
  code: Extract<MatchServerMessage, { t: "error" }>["code"],
  message: string
): Response {
  const pair = new WebSocketPair();
  const [client, server] = [pair[0], pair[1]];
  server.accept();
  server.send(
    JSON.stringify({ t: "error", code, message } satisfies MatchServerMessage)
  );
  server.close(MATCH_CLOSE.rejected, code);
  return new Response(null, { status: 101, webSocket: client });
}
