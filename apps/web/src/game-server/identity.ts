import { getAuth } from "@papergenerals/auth";
import { createDb, eq } from "@papergenerals/db";
import { userRatings } from "@papergenerals/db/schema/game";
import { DEFAULT_RATING } from "@papergenerals/game";

/** Who is on the other end of a socket. Set by the Worker after auth. */
export interface Identity {
  id: string;
  name: string;
  image: string | null;
  guest: boolean;
}

/** Header the Worker uses to hand the authenticated identity to a Durable Object. */
export const IDENTITY_HEADER = "x-pg-identity";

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

/** Current rating of a registered user (default rating if never played). */
export async function lookupRating(
  db: D1Database,
  userId: string
): Promise<number | null> {
  try {
    const row = await createDb(db)
      .select({ rating: userRatings.rating })
      .from(userRatings)
      .where(eq(userRatings.userId, userId))
      .get();
    return row?.rating ?? DEFAULT_RATING.rating;
  } catch (error) {
    console.error("rating lookup failed", error);
    return null;
  }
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
