import { getAuth } from "@papergenerals/auth";
import { roomCodeSchema } from "@papergenerals/game";
import { type Identity, IDENTITY_HEADER, ROOM_HEADER } from "./game-room";

const WS_PATH = /^\/api\/rooms\/([A-Za-z0-9]{4,8})\/ws$/;
const GUEST_ID = /^[A-Za-z0-9_-]{8,40}$/;

/**
 * Handles `/api/rooms/:code/ws` WebSocket upgrades: authenticates the visitor
 * (Better Auth session, or a guest id + nickname from the query string) and
 * forwards the socket to the room's Durable Object.
 */
export async function handleRoomRequest(
  request: Request,
  env: Env
): Promise<Response | null> {
  const url = new URL(request.url);
  const match = WS_PATH.exec(url.pathname);
  if (!match) return null;
  const code = match[1]!.toUpperCase();
  if (!roomCodeSchema.safeParse(code).success)
    return new Response("Bad room code", { status: 400 });
  if (request.headers.get("Upgrade") !== "websocket")
    return new Response("Expected websocket", { status: 426 });

  const identity = await resolveIdentity(request, url);
  if (!identity) return new Response("Missing identity", { status: 401 });

  const headers = new Headers(request.headers);
  headers.set(IDENTITY_HEADER, encodeURIComponent(JSON.stringify(identity)));
  headers.set(ROOM_HEADER, code);
  const stub = env.GAME_ROOM.get(env.GAME_ROOM.idFromName(code));
  return stub.fetch(new Request(request, { headers }));
}

async function resolveIdentity(
  request: Request,
  url: URL
): Promise<Identity | null> {
  try {
    const session = await getAuth().api.getSession({
      headers: request.headers,
    });
    if (session?.user) {
      return {
        id: session.user.id,
        name: session.user.name || session.user.email.split("@")[0] || "棋手",
        image: session.user.image ?? null,
        guest: false,
      };
    }
  } catch (error) {
    console.error("session lookup failed", error);
  }
  const guestId = url.searchParams.get("guest");
  if (!guestId || !GUEST_ID.test(guestId)) return null;
  const rawName = (url.searchParams.get("name") ?? "").trim().slice(0, 16);
  return {
    id: `guest:${guestId}`,
    name: rawName || `游客${guestId.slice(0, 4)}`,
    image: null,
    guest: true,
  };
}
