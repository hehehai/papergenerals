import { getAuth } from "@papergenerals/auth";
import {
  type AvatarConfig,
  avatarFromSeed,
  avatarOf,
  guestAvatarSeed,
} from "@papergenerals/game";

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

const GUEST_ID = /^[A-Za-z0-9_-]{8,40}$/;

/**
 * Better Auth session → registered identity; otherwise a guest identity from
 * `?guest=<id>&name=<nickname>`. Null when neither is present/valid.
 */
export async function resolveIdentity(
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
        avatar: avatarOf(session.user),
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
