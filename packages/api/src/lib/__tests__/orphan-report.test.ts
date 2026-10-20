import { describe, expect, it } from "vite-plus/test";
import {
  type ListBucket,
  ORPHAN_DAYS,
  orphanReport,
} from "../../services/panel/orphan-report";
import { createTestD1 } from "./d1-shim";

const DAY = 24 * 60 * 60_000;
const NOW = Date.UTC(2027, 6, 1);
const h = (c: string) => c.repeat(64);

/** A bucket that only lists (the report never writes or deletes). */
function bucket(objects: { key: string; size: number; uploaded: number }[]) {
  const calls: string[] = [];
  const b: ListBucket & Record<string, unknown> = {
    async list({ prefix, cursor, limit }) {
      calls.push(`list ${prefix} ${cursor ?? ""}`);
      const all = objects
        .filter((o) => o.key.startsWith(prefix))
        .sort((x, y) => x.key.localeCompare(y.key));
      const start = cursor ? Number(cursor) : 0;
      const page = all.slice(start, start + Math.min(limit, 2));
      return {
        objects: page.map((o) => ({ ...o, uploaded: new Date(o.uploaded) })),
        truncated: start + page.length < all.length,
        cursor: String(start + page.length),
      };
    },
  };
  // anything else would be a write: fail loudly
  for (const m of ["put", "delete", "createMultipartUpload"])
    b[m] = () => {
      throw new Error(`report must not ${m}`);
    };
  return { b, calls };
}

describe("孤儿文件报告 (plan A, read only)", () => {
  it("keeps what accounts name, lists the rest not used for 180 days", async () => {
    const { sqlite, db } = createTestD1();
    const old = NOW - 200 * DAY;
    const recent = NOW - 10 * DAY;
    sqlite.exec("pragma foreign_keys = off");
    sqlite.exec(
      `insert into piece_sets (id, user_id, name, designs) values ('s1', 'u1', 'mine', '${JSON.stringify(
        { pieces: { K: { art: { url: `/media/custom/${h("a")}.png` } } } }
      )}')`
    );
    const log = (
      key: string,
      user: string | null,
      guest: string | null,
      lastSeen: number
    ) =>
      sqlite.exec(
        `insert into uploads (key, kind, user_id, guest_id, bytes, created_at, last_seen_at) values ('${key}', 'workshop', ${user ? `'${user}'` : "null"}, ${guest ? `'${guest}'` : "null"}, 100, ${lastSeen}, ${lastSeen})`
      );
    log(`custom/${h("a")}.png`, "u1", null, old); // named by an account set: kept
    log(`custom/${h("b")}.png`, null, "g1", old); // guest, old: candidate
    log(`custom/${h("c")}.png`, null, "g2", recent); // guest, used lately: kept
    log(`custom/${h("d")}.png`, "u2", null, old); // account, no longer named: candidate
    const { b, calls } = bucket([
      { key: `custom/${h("a")}.png`, size: 100, uploaded: old },
      { key: `custom/${h("b")}.png`, size: 200, uploaded: old },
      { key: `custom/${h("c")}.png`, size: 300, uploaded: old },
      { key: `custom/${h("d")}.png`, size: 400, uploaded: old },
      { key: `custom/${h("e")}.png`, size: 500, uploaded: recent }, // no log, new
      { key: "ai/u3/x-1.png", size: 50, uploaded: old }, // AI picture nobody names
      { key: "feedback/u1/shot.png", size: 70, uploaded: old },
    ]);
    const r = await orphanReport(db, b, {}, NOW);
    expect(r.olderThanDays).toBe(ORPHAN_DAYS);
    expect(r.scanned).toBe(7);
    expect(r.roomRenewal).toBe(false);
    expect(r.totals.referenced).toEqual({ files: 1, bytes: 100 });
    expect(r.totals.guest_only).toEqual({ files: 2, bytes: 500 });
    expect(r.totals.unreferenced).toEqual({ files: 2, bytes: 450 });
    expect(r.totals.unknown).toEqual({ files: 2, bytes: 570 });
    expect(r.candidates.files).toBe(4);
    expect(r.candidates.bytes).toBe(200 + 400 + 50 + 70);
    expect(r.listed.map((o) => o.key).sort()).toEqual(
      [
        `custom/${h("b")}.png`,
        `custom/${h("d")}.png`,
        "ai/u3/x-1.png",
        "feedback/u1/shot.png",
      ].sort()
    );
    // every page of every prefix, through cursors (2 per page here)
    expect(calls.filter((c) => c.startsWith("list custom/"))).toHaveLength(3);
    expect(r.byPrefix["custom/"].guest_only.files).toBe(2);
  });

  it("stops at maxObjects and says so", async () => {
    const { db } = createTestD1();
    const objects = Array.from({ length: 9 }, (_, i) => ({
      key: `custom/${i}.png`,
      size: 1,
      uploaded: NOW - 400 * DAY,
    }));
    const r = await orphanReport(db, bucket(objects).b, { maxObjects: 4 }, NOW);
    expect(r.truncated).toBe(true);
    expect(r.scanned).toBe(4);
  });
});
