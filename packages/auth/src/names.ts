/**
 * Account names and the word filter (内容安全, docs/内容安全.md §4), for
 * the databaseHooks in index.ts. Pure: the filter is passed in.
 */
import { sanitizeNickname } from "@papergenerals/common";
import type { TextFilter } from "@papergenerals/common/moderation";
import { APIError } from "better-auth/api";

const blocked = () =>
  new APIError("BAD_REQUEST", {
    code: "NAME_BLOCKED",
    message: "这个名字不太合适，换一个吧",
  });

/**
 * The name of a new account. Typed at sign-up (`/sign-up/email`) with a
 * listed word or contact details: refused. From elsewhere (Google / GitHub
 * profiles, email links and codes — no name, the part before the @): a
 * bad one is replaced (the address part, else 「棋手」), never refused —
 * signing in must not fail over a name the person did not type here.
 */
export function newAccountName(
  filter: TextFilter,
  user: { name?: string | null; email: string },
  path: string | undefined
) {
  const ok = (name: string) => !!name && filter.check(name).clean;
  const typed = sanitizeNickname(user.name ?? "");
  if (typed && !ok(typed) && path === "/sign-up/email") throw blocked();
  if (ok(typed)) return typed;
  const fromEmail = sanitizeNickname(user.email.split("@")[0]);
  return ok(fromEmail) ? fromEmail : "棋手";
}

/** A changed name (`/update-user`): refused if it has a listed word or contact details. */
export function checkChangedName(filter: TextFilter, name: string) {
  if (!filter.check(name).clean) throw blocked();
}
