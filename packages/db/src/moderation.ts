/**
 * The word filter the server uses (docs/内容安全.md): the built-in lists
 * plus the moderators' words in D1 (`moderation_words`), read at most once
 * per MODERATION_TTL_MS per Worker isolate — a chat line or a nickname
 * never waits for D1 otherwise. Rooms (GameRoom Durable Objects) use the
 * same cache: rooms in one isolate share it.
 *
 * A failed read keeps the last filter (or the built-in one) and tries again
 * after MODERATION_RETRY_MS: filtering never stops because D1 hiccuped.
 * In-flight reads are not shared between requests (Workers do not like a
 * promise of one request settling another's); two requests at the same
 * moment may both read once.
 */
import {
  builtinFilter,
  type CustomWord,
  type HitCategory,
  TextFilter,
} from "@papergenerals/common/moderation";
import type { DbType } from "./index";
import { moderationWords } from "./schema/moderation";

/** How long a filter is used before the moderators' words are read again. */
export const MODERATION_TTL_MS = 60_000;
/** After a failed read: try again this much sooner than a full TTL. */
export const MODERATION_RETRY_MS = 10_000;

let cached: { at: number; filter: TextFilter } | null = null;

/** The moderators' words (all of them; the table is small). */
export async function loadCustomWords(db: DbType): Promise<CustomWord[]> {
  const rows = await db
    .select({
      word: moderationWords.word,
      kind: moderationWords.kind,
      category: moderationWords.category,
    })
    .from(moderationWords);
  return rows.map((r) => ({
    word: r.word,
    kind: r.kind,
    category: r.category as HitCategory,
  }));
}

/** The server's filter (cached, see above). */
export async function serverTextFilter(
  db: DbType,
  now = Date.now()
): Promise<TextFilter> {
  if (cached && now - cached.at < MODERATION_TTL_MS) return cached.filter;
  try {
    const filter = new TextFilter(await loadCustomWords(db));
    cached = { at: now, filter };
  } catch (error) {
    console.error("[moderation] could not read moderation_words", error);
    cached = {
      at: now - MODERATION_TTL_MS + MODERATION_RETRY_MS,
      filter: cached?.filter ?? builtinFilter(),
    };
  }
  return cached.filter;
}

/** Drop this isolate's cache (after a moderator's change, and in tests). */
export function forgetServerTextFilter() {
  cached = null;
}
