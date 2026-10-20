/**
 * 引流广告 (docs/内容安全.md §2.3): web addresses, e-mail addresses, phone
 * numbers and contact handles (微信 / QQ / Discord…), and lines asking
 * people to add or message someone elsewhere. A chat line with one is not
 * sent at all (masking a phone number still leaves half of it); a nickname
 * with one is refused.
 *
 * Runs on the folded text (fold.ts: lower case, full width → half width,
 * traditional → simplified) without leet, so digits stay digits.
 */

export type ContactKind = "url" | "email" | "phone" | "contact";

export interface ContactHit {
  kind: ContactKind;
  /** The matched part of the folded text (for the panel's test box). */
  text: string;
}

/** Our own addresses may be shared (room links). */
export const OWN_DOMAINS = ["papergenerals.com"] as const;

/**
 * Top-level domains that count. Not the ones that are also short words
 * people type after a full stop without a space (「ok.so」「game.in」
 * 「nice.gg」「jaja.de」).
 */
const TLDS =
  "com|net|org|cn|io|me|xyz|top|cc|co|tv|app|ly|info|biz|vip|club|site|shop|link|online|store|tk|ru|jp|uk|hk|tw|icu|bet|asia|cloud|mobi";

/** `name.tld`, `name 。com`, `name点com`, `name dot com`, `name[.]com`. */
const DOMAIN = new RegExp(
  `([a-z0-9][a-z0-9-]*(?:\\.[a-z0-9-]+)*)` +
    `(?:\\.|。|点|\\s*(?:\\[\\.\\]|\\(\\.\\)|\\[dot\\]|\\(dot\\)|\\bdot\\b|点|。)\\s*)` +
    `(${TLDS})(?![a-z0-9])`,
  "g"
);
/** A spaced dot only counts before the common ones (「go . me」 is English). */
const SPACED_DOMAIN =
  /([a-z0-9][a-z0-9-]{2,})\s+\.\s*(com|net|org|cn|xyz|top)(?![a-z0-9])/;
const SCHEME = /(?:https?|ftp)\s*:\s*\/\/|www\s*\.\s*[a-z0-9]/;
const EMAIL =
  /[a-z0-9._%+-]+\s*(?:@|\(at\)|\[at\])\s*[a-z0-9-]+\s*\.\s*[a-z]{2,}/;
/** Seven digits or more in a row, or three groups of 3+ joined by - or . (「1500-1600」 is a rating). */
const LONG_NUMBER = /\d{7,}|\d{3,}[-.]\d{3,}[-.]\d{3,}/;
/** Chinese mobile numbers written in groups: 138 1234 5678. */
const MOBILE = /1[3-9]\d[\s-]?\d{4}[\s-]?\d{4}/;
const INTL_PHONE = /\+\s*\d{1,3}[\s-]?\d{3,}[\s-]?\d{3,}/;

/** Asking to be contacted elsewhere: enough on their own. */
const SOLICIT = new RegExp(
  [
    "加我",
    "加微",
    "加v",
    "加vx",
    "加wx",
    "加q",
    "加扣",
    "加群",
    "进群",
    "入群",
    "群号",
    "扫码",
    "二维码",
    "私聊我",
    "私信我",
    "联系我",
    "加好友",
    "公众号",
    "add me",
    "dm me",
    "message me on",
    "text me",
    "follow me on",
    "subscribe to my",
    "check out my channel",
    "my channel",
    "join my server",
    "join my discord",
  ]
    .map((w) => w.replace(/ /g, "\\s*"))
    .join("|")
);

/** A contact service: only with a number or handle after it (「你有 QQ 吗」 is fine). */
const SERVICE =
  /(微信|威信|薇信|徽信|vx|v信|wx|wechat|weixin|qq|扣扣|企鹅号|whatsapp|telegram|tg|discord|snapchat|snap|instagram|insta|ig|line|kakao|skype|电话|手机号|手机|tel|抖音号|快手号|小红书)/g;
/** After a service: a number or handle (letters + digits, or @name). */
const HANDLE =
  /^(?:\s|[:：=是号为]|id|is|号码){0,5}(?:\d[\d\s-]{3,}\d|@\w{3,}|[a-z][a-z0-9_-]{2,}\d{2,}|[a-z0-9_]{3,}#\d{3,})/;

/**
 * The first contact detail / ad in a folded text, or null. `allowed`:
 * more domains that may be shared (the moderators' allow list).
 */
export function findContact(
  folded: string,
  allowed: readonly string[] = []
): ContactHit | null {
  const own = (domain: string) =>
    [...OWN_DOMAINS, ...allowed].some(
      (d) => domain === d || domain.endsWith(`.${d}`)
    );
  const hit = (kind: ContactKind, m: RegExpMatchArray | null) =>
    m ? { kind, text: m[0] } : null;
  const email = folded.match(EMAIL);
  if (email) return hit("email", email);
  for (const m of folded.matchAll(DOMAIN)) {
    const domain = `${m[1]}.${m[2]}`;
    if (!own(domain)) return { kind: "url", text: m[0] };
  }
  const scheme = folded.match(SCHEME);
  if (scheme) {
    // 「https://papergenerals.com/…」 is fine; any other address is not.
    const rest = folded.slice(scheme.index!).replace(SCHEME, "");
    const host = rest.match(/^[a-z0-9.-]+/)?.[0] ?? "";
    if (!own(host.replace(/^www\./, "")))
      return { kind: "url", text: scheme[0] };
  }
  const spaced = folded.match(SPACED_DOMAIN);
  if (spaced && !own(`${spaced[1]}.${spaced[2]}`)) return hit("url", spaced);
  const phone =
    folded.match(MOBILE) ??
    folded.match(INTL_PHONE) ??
    folded.match(LONG_NUMBER);
  if (phone) return hit("phone", phone);
  const ask = folded.match(SOLICIT);
  if (ask) return hit("contact", ask);
  for (const m of folded.matchAll(SERVICE)) {
    const after = folded.slice(m.index! + m[0].length);
    // A Latin service name must be a word of its own (「line」 not in 「online」).
    const before = folded[m.index! - 1] ?? "";
    if (/^[a-z]/.test(m[0]) && /[a-z]/.test(before)) continue;
    if (/^[a-z]/.test(m[0]) && /^[a-z]/.test(after)) continue;
    const handle = after.match(HANDLE);
    if (handle) return { kind: "contact", text: m[0] + handle[0] };
  }
  return null;
}
