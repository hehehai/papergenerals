/**
 * `validateSearch` of routes, without zod. Route definitions are part of
 * the first JavaScript every page loads (the route tree), so their search
 * checks are plain functions; each gives exactly what the zod schema it
 * replaced gave (lib/__tests__/search-params.test.ts checks them against
 * those schemas) and throws where it threw.
 */

type Search = Record<string, unknown>;

/** An invalid search: the route shows its error component. */
class SearchParamsError extends Error {
  constructor(key: string) {
    super(`Invalid search parameter: ${key}`);
    this.name = "SearchParamsError";
  }
}

const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T =>
  typeof v === "string" && (list as readonly string[]).includes(v);

/** Optional key with a fallback for bad values (zod `.optional().catch(undefined)`). */
function optionalCaught<T>(
  out: Record<string, unknown>,
  input: Search,
  key: string,
  parse: (v: unknown) => T | undefined
) {
  if (key in input)
    out[key] = input[key] === undefined ? undefined : parse(input[key]);
}

/** Optional, may be null (zod `.nullish()`): an absent key stays absent. */
function nullishString(
  out: Record<string, unknown>,
  input: Search,
  key: string
) {
  if (!(key in input)) return;
  const v = input[key];
  if (v != null && typeof v !== "string") throw new SearchParamsError(key);
  out[key] = v;
}

// ---------------------------------------------------------------- 登录

const SIGNIN_MODES = ["email", "email-otp", "password"] as const;
type SigninMode = (typeof SIGNIN_MODES)[number];

export interface SigninSearch {
  mode?: SigninMode | null;
  error?: string | null;
  error_description?: string | null;
}

/** /signin: the sign-in form to show (default 邮箱), an OAuth error. */
export function signinSearch(input: SigninSearch & Search): SigninSearch {
  const out: Record<string, unknown> = {};
  const mode = input.mode;
  if (mode === undefined) out.mode = "email";
  else if (mode === null || oneOf(SIGNIN_MODES, mode)) out.mode = mode;
  else throw new SearchParamsError("mode");
  nullishString(out, input, "error");
  nullishString(out, input, "error_description");
  return out as SigninSearch;
}

// ---------------------------------------------------------------- 会员 (hidden)

export interface PricesSearch {
  checkout_id?: string;
}

/** /prices: the checkout a payment came back from. */
export function pricesSearch(input: PricesSearch & Search): PricesSearch {
  const out: Record<string, unknown> = {};
  if ("checkout_id" in input) {
    const v = input.checkout_id;
    if (v !== undefined && typeof v !== "string")
      throw new SearchParamsError("checkout_id");
    out.checkout_id = v;
  }
  return out as PricesSearch;
}

// ---------------------------------------------------------------- email links

/** zod's `z.email()` pattern (the same regex, without its needless escapes). */
export const EMAIL_RE =
  /^(?:[A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;

export interface EmailLinkSearch {
  token: string;
  email: string;
}

/** /verify-email, /reset-password: the link's token and address. */
export function emailLinkSearch(
  input: Partial<EmailLinkSearch> & Search
): EmailLinkSearch {
  // (zod `z.coerce.string()`: any value given, even undefined, as text)
  if (!("token" in input)) throw new SearchParamsError("token");
  const email = input.email;
  if (typeof email !== "string" || !EMAIL_RE.test(email))
    throw new SearchParamsError("email");
  return { token: String(input.token), email };
}

// ---------------------------------------------------------------- /panel

const positiveInt = (v: unknown) =>
  typeof v === "number" && Number.isSafeInteger(v) && v > 0 ? v : 1;

export interface FeedbackPanelSearch {
  search: string;
  status: "ALL" | "PENDING" | "REPLIED";
  userId?: string;
  sortBy: "createdAt" | "updatedAt";
  sortOrder: "asc" | "desc";
  page: number;
}

/** /panel/feedback: filters, sort and page (bad values fall back). */
export function feedbackPanelSearch(
  input: Partial<FeedbackPanelSearch> & Search
): FeedbackPanelSearch {
  const out: Record<string, unknown> = {
    search: typeof input.search === "string" ? input.search : "",
    status: oneOf(["ALL", "PENDING", "REPLIED"], input.status)
      ? input.status
      : "PENDING",
  };
  optionalCaught(out, input, "userId", (v) =>
    typeof v === "string" ? v : undefined
  );
  out.sortBy = oneOf(["createdAt", "updatedAt"], input.sortBy)
    ? input.sortBy
    : "createdAt";
  out.sortOrder = oneOf(["asc", "desc"], input.sortOrder)
    ? input.sortOrder
    : "desc";
  out.page = positiveInt(input.page);
  return out as unknown as FeedbackPanelSearch;
}

export interface UsersPanelSearch {
  search: string;
  role: "ALL" | "ADMIN" | "USER";
  status: "all" | "normal" | "ban";
  dateFrom?: Date;
  dateTo?: Date;
  sortOrder: "asc" | "desc";
  page: number;
}

/** zod `z.coerce.date()`: `new Date(value)`, invalid dates rejected. */
const coerceDate = (v: unknown) => {
  const d = new Date(v as string);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

/** /panel/users: filters, sort and page (bad values fall back). */
export function usersPanelSearch(
  input: Partial<Record<keyof UsersPanelSearch, unknown>> & Search
): UsersPanelSearch {
  const out: Record<string, unknown> = {
    search: typeof input.search === "string" ? input.search : "",
    role: oneOf(["ALL", "ADMIN", "USER"], input.role) ? input.role : "ALL",
    status: oneOf(["all", "normal", "ban"], input.status)
      ? input.status
      : "all",
  };
  optionalCaught(out, input, "dateFrom", coerceDate);
  optionalCaught(out, input, "dateTo", coerceDate);
  out.sortOrder = oneOf(["asc", "desc"], input.sortOrder)
    ? input.sortOrder
    : "desc";
  out.page = positiveInt(input.page);
  return out as unknown as UsersPanelSearch;
}

// ---------------------------------------------------------------- 房间

export interface RoomSearch {
  /** 观战链接: never take a seat. */
  watch?: 1;
}

/**
 * /r/$code: `?watch=1` (also `true`) opens the room as a spectator; anything
 * else is ignored. Kept as `1`, so links built by the router read `?watch=1`
 * like the shared ones.
 */
export function roomSearch(input: Search): RoomSearch {
  const v = input.watch;
  return v === 1 || v === "1" || v === true || v === "true" ? { watch: 1 } : {};
}
