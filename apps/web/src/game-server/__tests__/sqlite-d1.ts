/**
 * A tiny D1 stand-in over node:sqlite for tests of real SQL (G1 phase 3:
 * the 0007 migration and the room's game record): `prepare / bind / all /
 * raw / run / first`, `batch`, `exec`. Migrations are applied from
 * packages/db/src/migrations like wrangler does.
 */
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

const MIGRATIONS = resolve(
  import.meta.dirname,
  "../../../../../packages/db/src/migrations"
);

const value = (v: unknown) =>
  typeof v === "boolean" ? (v ? 1 : 0) : v === undefined ? null : v;

export function sqliteD1(db = new DatabaseSync(":memory:")) {
  const prepare = (query: string) => {
    let params: unknown[] = [];
    const run = () => db.prepare(query);
    const stmt = {
      bind(...values: unknown[]) {
        params = values.map(value);
        return stmt;
      },
      async all() {
        return {
          results: run().all(...(params as never[])),
          success: true,
          meta: {},
        };
      },
      async raw() {
        return run()
          .all(...(params as never[]))
          .map((row) => Object.values(row as object));
      },
      async run() {
        const r = run().run(...(params as never[]));
        return { results: [], success: true, meta: { changes: r.changes } };
      },
      async first(column?: string) {
        const row = run().get(...(params as never[])) as
          | Record<string, unknown>
          | undefined;
        if (!row) return null;
        return column ? row[column] : row;
      },
    };
    return stmt;
  };
  return {
    sqlite: db,
    prepare,
    async batch(stmts: { all(): Promise<unknown> }[]) {
      return Promise.all(stmts.map((s) => s.all()));
    },
    async exec(query: string) {
      db.exec(query);
      return { count: 1, duration: 0 };
    },
  };
}

/** Apply the migrations whose tag sorts before `upTo` (all when omitted). */
export function migrate(db: DatabaseSync, upTo?: string) {
  const files = readdirSync(MIGRATIONS)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const file of files) {
    if (upTo && file >= upTo) break;
    for (const part of readFileSync(`${MIGRATIONS}/${file}`, "utf8").split(
      "--> statement-breakpoint"
    ))
      if (part.trim()) db.exec(part);
  }
}

/** One migration file. */
export function applyMigration(db: DatabaseSync, prefix: string) {
  const file = readdirSync(MIGRATIONS).find((f) => f.startsWith(prefix))!;
  for (const part of readFileSync(`${MIGRATIONS}/${file}`, "utf8").split(
    "--> statement-breakpoint"
  ))
    if (part.trim()) db.exec(part);
}
