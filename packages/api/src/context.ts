import { getAuth } from "@papergenerals/auth";
import { createDb } from "@papergenerals/db";

export async function createContext({ req }: { req: Request }) {
  const session = await getAuth().api.getSession({
    headers: req.headers,
  });

  return {
    session,
    db: createDb(),
    /** Visitor IP (set by Cloudflare; "local" in dev). For rate limiting. */
    ip: req.headers.get("cf-connecting-ip") ?? "local",
  };
}

export type Context = Awaited<ReturnType<typeof createContext>>;
