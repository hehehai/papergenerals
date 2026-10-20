/**
 * Nicknames (account names and guest names), cleaned the same way on every
 * path: sign-up, profile edits, Better Auth's own endpoints (databaseHooks in
 * @papergenerals/auth), guests joining a room (game-server/identity.ts) and,
 * as a last line, the name a room shows.
 *
 * Counted in characters (code points), so "小明🙂" is 3, not 4.
 */

/** Longest nickname, in characters. */
export const NICKNAME_MAX = 20;
/** Guests' names are shorter (game/guest.ts, the room API). */
export const GUEST_NAME_MAX = 16;

/**
 * Invisible characters people use to fake names or break layouts: control
 * characters (C0, DEL, C1), zero-width spaces / joiners, direction marks
 * and overrides, word joiners and invisible operators, the BOM, the soft
 * hyphen, the Mongolian vowel separator and the Hangul fillers (which
 * render as blanks).
 */
const INVISIBLE =
  // oxlint-disable-next-line no-control-regex
  /[\u0000-\u001f\u007f-\u009f\u00ad\u115f\u1160\u180e\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u206f\u3164\ufeff\uffa0]/g;

/** Keep at most `max` characters (never splits an emoji's surrogate pair). */
export function truncateChars(text: string, max: number) {
  const chars = Array.from(text);
  return chars.length > max ? chars.slice(0, max).join("") : text;
}

/** Characters (code points) in `text`. */
export const charCount = (text: string) => Array.from(text).length;

/**
 * Drop invisible characters, fold runs of whitespace (including the
 * ideographic space) into one space and trim. Does not shorten.
 */
export function cleanNickname(raw: string) {
  return raw
    .normalize("NFC")
    .replace(/\s+/gu, " ")
    .replace(INVISIBLE, "")
    .replace(/ {2,}/g, " ")
    .trim();
}

/**
 * The stored / shown form: cleaned and cut to `max` characters (and trimmed
 * again, in case the cut left a space at the end). May be empty.
 */
export function sanitizeNickname(raw: unknown, max = NICKNAME_MAX) {
  if (typeof raw !== "string") return "";
  return truncateChars(cleanNickname(raw), max).trim();
}

/** Whether a nickname the user typed is acceptable as is (after cleaning). */
export function nicknameProblem(raw: string): "empty" | "too_long" | null {
  const clean = cleanNickname(raw);
  if (!clean) return "empty";
  if (charCount(clean) > NICKNAME_MAX) return "too_long";
  return null;
}
