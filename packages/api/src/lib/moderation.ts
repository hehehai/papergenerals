/**
 * 内容安全 in the API (docs/内容安全.md §4): nicknames and other public text
 * the user types go through the server's word filter (built-in lists + the
 * moderators' words, cached a minute — packages/db moderation.ts).
 * Names and short texts are refused rather than masked: the person is
 * right there and can pick another one.
 */
import type { DbType } from "@papergenerals/db";
import { serverTextFilter } from "@papergenerals/db/moderation";
import { appError } from "./errors";

/** Refuse a name with a listed word or contact details (`name_blocked`). */
export async function assertCleanName(db: DbType, name: string) {
  if (!(await serverTextFilter(db)).check(name).clean)
    throw appError("BAD_REQUEST", "name_blocked", "这个名字不太合适，换一个吧");
}

/** Refuse a public text (个人简介, AI 润色的提示) with a listed word or contact details. */
export async function assertCleanText(db: DbType, text: string) {
  if (!(await serverTextFilter(db)).check(text).clean)
    throw appError(
      "BAD_REQUEST",
      "text_blocked",
      "这段文字里有不合适的内容，改一改吧"
    );
}

/**
 * A name as others see it (an account's old name, never refused here):
 * listed words masked; contact details → `fallback`.
 */
export async function shownName(db: DbType, name: string, fallback: string) {
  const filter = await serverTextFilter(db);
  const result = filter.check(name);
  if (result.refuse) return fallback;
  return result.hits.length ? filter.mask(name, result.hits) : name;
}
