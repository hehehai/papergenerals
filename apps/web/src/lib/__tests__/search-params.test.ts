import { describe, expect, it } from "vite-plus/test";
import { z } from "zod";
import { regexes } from "zod/v4/core";
import {
  EMAIL_RE,
  emailLinkSearch,
  feedbackPanelSearch,
  pricesSearch,
  roomSearch,
  signinSearch,
  usersPanelSearch,
} from "../search-params";

// The zod schemas these routes used before (the reference).
const signinSchema = z.object({
  mode: z.enum(["email", "email-otp", "password"]).default("email").nullish(),
  error: z.string().nullish(),
  error_description: z.string().nullish(),
});
const emailLinkSchema = z.object({
  token: z.coerce.string(),
  email: z.email(),
});
const feedbackSchema = z.object({
  search: z.string().catch(""),
  status: z.enum(["ALL", "PENDING", "REPLIED"]).catch("PENDING"),
  userId: z.string().optional().catch(undefined),
  sortBy: z.enum(["createdAt", "updatedAt"]).catch("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).catch("desc"),
  page: z.number().int().positive().catch(1),
});
const usersSchema = z.object({
  search: z.string().catch(""),
  role: z.enum(["ALL", "ADMIN", "USER"]).catch("ALL"),
  status: z.enum(["all", "normal", "ban"]).catch("all"),
  dateFrom: z.coerce.date().optional().catch(undefined),
  dateTo: z.coerce.date().optional().catch(undefined),
  sortOrder: z.enum(["asc", "desc"]).catch("desc"),
  page: z.number().int().positive().catch(1),
});

const VALUES: unknown[] = [
  undefined,
  null,
  "",
  "email",
  "email-otp",
  "password",
  "bogus",
  "ALL",
  "PENDING",
  "REPLIED",
  "ADMIN",
  "USER",
  "all",
  "normal",
  "ban",
  "createdAt",
  "updatedAt",
  "asc",
  "desc",
  "2026-01-02",
  "not a date",
  "a@b.co",
  "A.B+c@ex-ample.org",
  "x@y",
  "x@@y.com",
  "tok-123",
  0,
  1,
  2,
  -3,
  2.5,
  1e30,
  Number.NaN,
  true,
  false,
  [],
  ["a"],
  {},
];

/** Every input with up to two keys from `keys` set to any of VALUES (and absent). */
function* inputs(keys: string[]) {
  yield {};
  for (const a of keys)
    for (const va of VALUES) {
      yield { [a]: va };
      for (const b of keys)
        if (b !== a)
          for (const vb of [
            VALUES[0],
            VALUES[3],
            VALUES[21],
            VALUES[27],
            VALUES[8],
            VALUES[19],
          ])
            yield { [a]: va, [b]: vb };
    }
}

/** zod's result (or "throws"), and ours, the same way. */
const run = (fn: () => unknown) => {
  try {
    return { ok: fn() };
  } catch {
    return "throws";
  }
};

function agree(
  schema: z.ZodType,
  ours: (input: Record<string, unknown>) => unknown,
  keys: string[]
) {
  let n = 0;
  for (const input of inputs(keys)) {
    const want = run(() => schema.parse(input));
    const got = run(() => ours(input));
    expect(got, JSON.stringify(input)).toStrictEqual(want);
    if (typeof got === "object")
      expect(Object.keys(got.ok as object)).toEqual(
        Object.keys((want as { ok: object }).ok)
      );
    n++;
  }
  return n;
}

const pricesSchema = z.object({ checkout_id: z.string().optional() });

describe("route search checks agree with the zod schemas they replaced", () => {
  it("/prices", () => {
    agree(pricesSchema, pricesSearch, ["checkout_id", "x"]);
  });
  it("/signin", () => {
    expect(
      agree(signinSchema, signinSearch, [
        "mode",
        "error",
        "error_description",
        "x",
      ])
    ).toBeGreaterThan(500);
  });
  it("/verify-email, /reset-password", () => {
    expect(EMAIL_RE.source).toBe(regexes.email.source.replaceAll("\\-", "-"));
    expect(
      agree(emailLinkSchema, emailLinkSearch, ["token", "email", "x"])
    ).toBeGreaterThan(200);
  });
  it("/panel/feedback", () => {
    agree(feedbackSchema, feedbackPanelSearch, [
      "search",
      "status",
      "userId",
      "sortBy",
      "sortOrder",
      "page",
    ]);
  });
  it("/panel/users", () => {
    agree(usersSchema, usersPanelSearch, [
      "search",
      "role",
      "status",
      "dateFrom",
      "dateTo",
      "sortOrder",
      "page",
    ]);
  });
});

describe("/r/$code", () => {
  it("watch link: ?watch=1 (parsed as a number) or true; nothing else", () => {
    expect(roomSearch({ watch: 1 })).toEqual({ watch: true });
    expect(roomSearch({ watch: "1" })).toEqual({ watch: true });
    expect(roomSearch({ watch: true })).toEqual({ watch: true });
    expect(roomSearch({})).toEqual({});
    expect(roomSearch({ watch: 0 })).toEqual({});
    expect(roomSearch({ watch: "yes" })).toEqual({});
  });
});
