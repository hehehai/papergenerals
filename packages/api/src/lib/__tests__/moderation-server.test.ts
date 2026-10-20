import { builtinFilter, TextFilter } from "@papergenerals/common/moderation";
import { createDb } from "@papergenerals/db";
import {
  forgetServerTextFilter,
  MODERATION_RETRY_MS,
  MODERATION_TTL_MS,
  serverTextFilter,
} from "@papergenerals/db/moderation";
import { checkChangedName, newAccountName } from "@papergenerals/auth/names";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { assertCleanName, assertCleanText, shownName } from "../moderation";

vi.spyOn(console, "error").mockImplementation(() => {});

/** A D1 with only `moderation_words` (drizzle reads it with raw()). */
function fakeD1(rows: { word: string; kind: string; category: string }[]) {
  const d1 = {
    reads: 0,
    fail: false,
    rows,
    prepare: () => {
      const stmt = {
        bind: () => stmt,
        raw: async () => {
          d1.reads++;
          if (d1.fail) throw new Error("D1 down");
          return d1.rows.map((r) => [r.word, r.kind, r.category]);
        },
        all: async () => {
          d1.reads++;
          if (d1.fail) throw new Error("D1 down");
          return { results: d1.rows };
        },
      };
      return stmt;
    },
  };
  return d1;
}

const dbOf = (d1: ReturnType<typeof fakeD1>) =>
  createDb(d1 as unknown as Parameters<typeof createDb>[0]);

const codeOf = async (p: Promise<unknown>) => {
  try {
    await p;
    return null;
  } catch (error) {
    return (error as { data?: { code?: string } }).data?.code ?? "?";
  }
};

beforeEach(() => forgetServerTextFilter());

describe("the server's filter (built-in + D1, cached)", () => {
  it("reads the moderators' words at most once per TTL", async () => {
    const d1 = fakeD1([{ word: "noob", kind: "block", category: "custom" }]);
    const db = dbOf(d1);
    const t0 = 1_000_000;
    const f1 = await serverTextFilter(db, t0);
    expect(f1.check("noob").hits).toHaveLength(1);
    expect(f1.check("傻逼").hits).toHaveLength(1); // built-in still there
    for (let i = 1; i < 50; i++) await serverTextFilter(db, t0 + i * 1000);
    expect(d1.reads).toBe(1);
    // a word added in the panel shows up after the TTL
    d1.rows.push({ word: "菜狗", kind: "block", category: "custom" });
    expect((await serverTextFilter(db, t0 + 59_999)).check("菜狗").clean).toBe(
      true
    );
    const later = await serverTextFilter(db, t0 + MODERATION_TTL_MS);
    expect(later.check("你个菜狗").hits.map((h) => h.word)).toEqual(["菜狗"]);
    expect(d1.reads).toBe(2);
  });

  it("allow-list words from D1 undo a built-in hit", async () => {
    const db = dbOf(
      fakeD1([{ word: "牛逼", kind: "allow", category: "custom" }])
    );
    expect((await serverTextFilter(db)).check("牛逼").clean).toBe(true);
  });

  it("D1 down: the built-in filter (or the last one), retried sooner", async () => {
    const d1 = fakeD1([{ word: "noob", kind: "block", category: "custom" }]);
    d1.fail = true;
    const db = dbOf(d1);
    const t0 = 5_000_000;
    const f = await serverTextFilter(db, t0);
    expect(f).toBe(builtinFilter());
    expect(f.check("傻逼").hits).toHaveLength(1);
    await serverTextFilter(db, t0 + MODERATION_RETRY_MS - 1);
    expect(d1.reads).toBe(1);
    d1.fail = false;
    const g = await serverTextFilter(db, t0 + MODERATION_RETRY_MS);
    expect(d1.reads).toBe(2);
    expect(g.check("noob").hits).toHaveLength(1);
    // failing again later keeps the last good filter
    d1.fail = true;
    const h = await serverTextFilter(db, t0 + MODERATION_RETRY_MS + 60_000);
    expect(h).toBe(g);
  });
});

describe("names and public text in the API", () => {
  const db = () => dbOf(fakeD1([]));

  it("assertCleanName: listed words and contact details refused", async () => {
    expect(await codeOf(assertCleanName(db(), "小明"))).toBeNull();
    expect(await codeOf(assertCleanName(db(), "Scunthorpe"))).toBeNull();
    expect(await codeOf(assertCleanName(db(), "傻逼"))).toBe("name_blocked");
    expect(await codeOf(assertCleanName(db(), "f u c k"))).toBe("name_blocked");
    expect(await codeOf(assertCleanName(db(), "加我vx123456"))).toBe(
      "name_blocked"
    );
    expect(await codeOf(assertCleanName(db(), "evil.com"))).toBe(
      "name_blocked"
    );
  });

  it("assertCleanText (个人简介, AI hint)", async () => {
    expect(await codeOf(assertCleanText(db(), "喜欢下棋"))).toBeNull();
    expect(await codeOf(assertCleanText(db(), "画一个裸照"))).toBe(
      "text_blocked"
    );
  });

  it("shownName: masked, or the fallback for contact details", async () => {
    expect(await shownName(db(), "小明", "棋手")).toBe("小明");
    expect(await shownName(db(), "shit head", "棋手")).toBe("*** head");
    expect(await shownName(db(), "qq 12345678", "棋手")).toBe("棋手");
  });
});

describe("account names (Better Auth hooks)", () => {
  const f = new TextFilter();
  const blocked = (fn: () => unknown) => {
    try {
      fn();
      return null;
    } catch (error) {
      return (error as { body?: { code?: string } }).body?.code ?? "?";
    }
  };

  it("sign-up with a bad name: refused", () => {
    expect(
      blocked(() =>
        newAccountName(f, { name: "傻逼", email: "a@b.c" }, "/sign-up/email")
      )
    ).toBe("NAME_BLOCKED");
    expect(
      newAccountName(f, { name: "小明", email: "a@b.c" }, "/sign-up/email")
    ).toBe("小明");
  });

  it("other ways in (Google, email link): replaced, never refused", () => {
    expect(
      newAccountName(
        f,
        { name: "Fuck Face", email: "kid@x.com" },
        "/callback/:id"
      )
    ).toBe("kid");
    expect(
      newAccountName(
        f,
        { name: "", email: "shithead@x.com" },
        "/magic-link/verify"
      )
    ).toBe("棋手");
    // a QQ address: the number is not a name (contact details)
    expect(
      newAccountName(f, { name: "", email: "123456789@qq.com" }, undefined)
    ).toBe("棋手");
    expect(
      newAccountName(f, { name: "", email: "lily@x.com" }, undefined)
    ).toBe("lily");
  });

  it("changing the name", () => {
    expect(blocked(() => checkChangedName(f, "王八蛋"))).toBe("NAME_BLOCKED");
    expect(blocked(() => checkChangedName(f, "王小八"))).toBeNull();
  });
});
