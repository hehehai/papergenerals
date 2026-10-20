/**
 * A D1 database for tests: an in-memory SQLite (node:sqlite) behind the
 * small part of the D1 API that drizzle's d1 driver uses, with the real
 * migrations applied. Good enough to test SQL (upserts, CHECK constraints);
 * not D1's network or limits.
 */
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { createDb } from "@papergenerals/db";

const MIGRATIONS = resolve(
  import.meta.dirname,
  "../../../../db/src/migrations"
);

type Params = SQLInputValue[];

function statement(db: DatabaseSync, query: string, params: Params = []) {
  const prepared = () => db.prepare(query);
  const self = {
    bind: (...next: unknown[]) =>
      statement(
        db,
        query,
        next.map((v) => (typeof v === "boolean" ? Number(v) : v)) as Params
      ),
    async all() {
      return { success: true, results: prepared().all(...params), meta: {} };
    },
    async run() {
      const result = prepared().run(...params);
      return {
        success: true,
        results: [],
        meta: {
          changes: Number(result.changes),
          last_row_id: Number(result.lastInsertRowid),
        },
      };
    },
    async raw() {
      const s = prepared();
      s.setReturnArrays(true);
      return s.all(...params);
    },
    async first(column?: string) {
      const row = prepared().get(...params) as
        | Record<string, unknown>
        | undefined;
      return column ? (row?.[column] ?? null) : (row ?? null);
    },
  };
  return self;
}

export function createTestD1() {
  const sqlite = new DatabaseSync(":memory:");
  for (const file of readdirSync(MIGRATIONS)
    .filter((f) => f.endsWith(".sql"))
    .sort())
    for (const part of readFileSync(resolve(MIGRATIONS, file), "utf8").split(
      "--> statement-breakpoint"
    ))
      if (part.trim()) sqlite.exec(part);
  const d1 = {
    prepare: (query: string) => statement(sqlite, query),
    async batch(statements: { run: () => Promise<unknown> }[]) {
      sqlite.exec("begin");
      try {
        const out = [];
        for (const s of statements) out.push(await s.run());
        sqlite.exec("commit");
        return out;
      } catch (error) {
        sqlite.exec("rollback");
        throw error;
      }
    },
    exec: async (query: string) => sqlite.exec(query),
  };
  return {
    sqlite,
    d1,
    db: createDb(d1 as unknown as Parameters<typeof createDb>[0]),
  };
}
