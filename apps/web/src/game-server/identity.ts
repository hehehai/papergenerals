import { getAuth } from "@papergenerals/auth";
import { GUEST_NAME_MAX, sanitizeNickname } from "@papergenerals/common";
import {
  type AvatarConfig,
  avatarFromSeed,
  avatarOf,
  guestAvatarSeed,
} from "@papergenerals/game";
import { displayName } from "./chat-filter";

/** Who is on the other end of a socket. Set by the Worker after auth. */
export interface Identity {
  id: string;
  name: string;
  image: string | null;
  /** 手绘组合头像: the saved one, or the fixed one of the id. */
  avatar: AvatarConfig;
  guest: boolean;
}

/** Header the Worker uses to hand the authenticated identity to a Durable Object. */
export const IDENTITY_HEADER = "x-pg-identity";
/** Header the Worker uses to hand the client's IP (cf-connecting-ip) to a room. */
export const IP_HEADER = "x-pg-ip";
/** Header the Worker uses to hand the browser's token (`deviceToken`) to a room. */
export const DEVICE_HEADER = "x-pg-device";

const GUEST_ID = /^[A-Za-z0-9_-]{8,40}$/;

/**
 * Better Auth session → registered identity; otherwise a guest identity from
 * `?guest=<id>&name=<nickname>`. Null when neither is present/valid.
 * Names go through the word filter (chat-filter.ts displayName): listed
 * words masked, names with contact details replaced — whatever the
 * database or the page says.
 */
export async function resolveIdentity(
  request: Request,
  url: URL,
  db?: D1Database
): Promise<Identity | null> {
  try {
    const session = await getAuth().api.getSession({
      headers: request.headers,
    });
    if (session?.user) {
      const name =
        sanitizeNickname(session.user.name) ||
        sanitizeNickname(session.user.email.split("@")[0]) ||
        "棋手";
      return {
        id: session.user.id,
        name: await displayName(db, name, "棋手"),
        image: session.user.image ?? null,
        avatar: avatarOf(session.user),
        guest: false,
      };
    }
  } catch (error) {
    console.error("session lookup failed", error);
  }
  const guestId = url.searchParams.get("guest");
  if (!guestId || !GUEST_ID.test(guestId)) return null;
  // Invisible characters dropped, cut to GUEST_NAME_MAX (common/nickname.ts).
  const name = sanitizeNickname(url.searchParams.get("name"), GUEST_NAME_MAX);
  const fallback = `游客${guestId.slice(0, 4)}`;
  return {
    id: `guest:${guestId}`,
    name: name ? await displayName(db, name, fallback) : fallback,
    image: null,
    avatar: avatarFromSeed(guestAvatarSeed(guestId)),
    guest: true,
  };
}

export const encodeIdentity = (identity: Identity) =>
  encodeURIComponent(JSON.stringify(identity));

export function decodeIdentity(raw: string | null): Identity | null {
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw)) as Identity;
  } catch {
    return null;
  }
}

/**
 * A browser's token for 防刷胜率 (G1 phase 3): every page sends its local
 * guest id (`?guest=`, also when signed in), so one browser used by two
 * accounts can be spotted. Rooms and the games table only ever see this
 * keyed hash (HMAC-SHA-256 with the server secret, 16 bytes base64url) —
 * never the guest id itself, never sent to clients. "" without a valid id.
 */
export async function deviceToken(
  secret: string | undefined,
  guestId: string | null
): Promise<string> {
  if (!secret || !guestId || !GUEST_ID.test(guestId)) return "";
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const mac = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, enc.encode(`device:${guestId}`))
  ).slice(0, 16);
  return btoa(String.fromCharCode(...mac))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}
