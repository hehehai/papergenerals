/**
 * The word filter in rooms and room identities (docs/内容安全.md): the
 * server's filter (built-in lists + the moderators' words, cached for a
 * minute per isolate — packages/db moderation.ts), never a D1 read per
 * chat line.
 */
import { builtinFilter } from "@papergenerals/common/moderation";
import { createDb } from "@papergenerals/db";
import { serverTextFilter } from "@papergenerals/db/moderation";

/** The server's filter; the built-in one when there is no database at all. */
async function filterFor(db: D1Database | undefined) {
  try {
    return await serverTextFilter(createDb(db));
  } catch {
    return builtinFilter();
  }
}

export type ChatCheck =
  | { ok: true; text: string; masked: boolean }
  /** A web address, contact details or a spam word: not sent. */
  | { ok: false };

/** A free chat line: listed words → `***`; ads refused. */
export async function filterChat(
  db: D1Database | undefined,
  text: string
): Promise<ChatCheck> {
  const filter = await filterFor(db);
  const result = filter.check(text);
  if (result.refuse) return { ok: false };
  if (!result.hits.length) return { ok: true, text, masked: false };
  return { ok: true, text: filter.mask(text, result.hits), masked: true };
}

/**
 * A nickname as rooms show it: listed words masked (old names are not
 * changed in the database, only shown masked); a name with contact
 * details or spam is replaced by `fallback`.
 */
export async function displayName(
  db: D1Database | undefined,
  name: string,
  fallback: string
): Promise<string> {
  const filter = await filterFor(db);
  const result = filter.check(name);
  if (result.refuse) return fallback;
  return result.hits.length ? filter.mask(name, result.hits) : name;
}
