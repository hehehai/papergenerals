/**
 * Turning someone away (RoomDenial): over a WebSocket — accept it, say why
 * (`denied`), close with ROOM_DENIED_CLOSE, so the page can show the reason
 * instead of a dead connection — or as the HTTP 403 of a poll.
 */
import {
  ROOM_DENIED_CLOSE,
  type RoomDenial,
  type ServerMessage,
} from "@papergenerals/game";

/** Chinese fallback text of each denial (clients translate by code). */
export const DENIAL_TEXT: Record<RoomDenial["code"], string> = {
  spectators_full: "观众席坐满啦",
  no_spectators: "这一局不对外观战",
  kicked: "你被请出了这个房间",
  too_many_rooms: "你已经在 3 个房间里了",
  too_many_rooms_ip: "这个网络里开着的房间太多了",
  join_rate_limited: "进房间太频繁啦，歇一会儿再试",
  cooldown: "操作太快啦，过几分钟再来吧",
  left: "你在别的页面离开了这个房间",
};

const deniedMessage = (denied: RoomDenial): ServerMessage => ({
  t: "denied",
  denied,
});

/** Close an open socket with a denial (already accepted sockets). */
export function closeDenied(ws: WebSocket, denied: RoomDenial) {
  try {
    ws.send(JSON.stringify(deniedMessage(denied)));
    // Older clients only read errors: a toast-able notice too.
    ws.send(
      JSON.stringify({
        t: "error",
        code: "notice",
        message: DENIAL_TEXT[denied.code],
      } satisfies ServerMessage)
    );
    ws.close(ROOM_DENIED_CLOSE, denied.code);
  } catch {
    // already closed
  }
}

/** Answer a WebSocket upgrade with a denial (the socket closes right away). */
export function deniedSocket(denied: RoomDenial): Response {
  const pair = new WebSocketPair();
  const [client, server] = [pair[0], pair[1]];
  server.accept();
  closeDenied(server, denied);
  return new Response(null, { status: 101, webSocket: client });
}

/** The polling answer of a denial: 403 `{ error, code: "denied", denied }`. */
export const deniedJson = (denied: RoomDenial) =>
  Response.json(
    { error: DENIAL_TEXT[denied.code], code: "denied", denied },
    { status: 403, headers: { "cache-control": "no-store" } }
  );
