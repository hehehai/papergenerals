/**
 * Local cost measurement (C1, docs/评估-成本.md): with `PG_METER=1` in
 * `.dev.vars` (never set in production), every Worker request logs one
 * `[meter] {...}` line — the D1 statements it ran with their rows read /
 * written (D1's own `meta`, the numbers it bills), its R2 operations by
 * class, and the Durable Object calls it made. Off: the env is returned
 * untouched and nothing is logged.
 */

export interface MeterTally {
  d1: number;
  d1RowsRead: number;
  d1RowsWritten: number;
  r2A: number;
  r2B: number;
  doCalls: number;
  /**
   * Writes run through raw() (drizzle's `.returning()`, Better Auth): D1
   * gives no meta for them, so they are counted by table here instead.
   */
  rawWrites: Record<string, number>;
}

export const meterOn = (env: unknown) =>
  (env as { PG_METER?: string }).PG_METER === "1";

const emptyTally = (): MeterTally => ({
  d1: 0,
  d1RowsRead: 0,
  d1RowsWritten: 0,
  r2A: 0,
  r2B: 0,
  doCalls: 0,
  rawWrites: {},
});

type Meta = { rows_read?: number; rows_written?: number } | undefined;

function countMeta(t: MeterTally, meta: Meta) {
  t.d1RowsRead += meta?.rows_read ?? 0;
  t.d1RowsWritten += meta?.rows_written ?? 0;
}

/** A D1 statement whose results are counted (bind returns a counted one). */
function meterStatement(
  stmt: D1PreparedStatement,
  t: MeterTally,
  sql: string
): D1PreparedStatement {
  return new Proxy(stmt, {
    get(target, prop) {
      const value = Reflect.get(target, prop) as unknown;
      if (typeof value !== "function") return value;
      if (prop === "bind")
        return (...args: unknown[]) =>
          meterStatement(
            (value as (...a: unknown[]) => D1PreparedStatement).apply(
              target,
              args
            ),
            t,
            sql
          );
      if (
        prop === "run" ||
        prop === "all" ||
        prop === "first" ||
        prop === "raw"
      )
        return async (...args: unknown[]) => {
          t.d1++;
          const out = await (
            value as (...a: unknown[]) => Promise<unknown>
          ).apply(target, args);
          if (prop === "run" || prop === "all")
            countMeta(t, (out as { meta?: Meta }).meta);
          else if (prop === "raw" && Array.isArray(out)) {
            t.d1RowsRead += out.length; // (raw() has no meta: rows returned)
            const write =
              /^\s*(insert into|update|delete from)\s+"?(\w+)/i.exec(sql);
            if (write) {
              const k = `${write[1]!.toLowerCase()} ${write[2]}`;
              t.rawWrites[k] = (t.rawWrites[k] ?? 0) + 1;
            }
          }
          return out;
        };
      return (value as (...a: unknown[]) => unknown).bind(target);
    },
  });
}

/** The statement a metered one wraps (for batch). */
const RAW = Symbol("raw statement");

function meterD1(db: D1Database, t: MeterTally): D1Database {
  return new Proxy(db, {
    get(target, prop) {
      const value = Reflect.get(target, prop) as unknown;
      if (prop === "prepare")
        return (sql: string) => {
          const stmt = target.prepare(sql);
          const metered = meterStatement(stmt, t, sql);
          (metered as unknown as Record<symbol, unknown>)[RAW] = stmt;
          return metered;
        };
      if (prop === "batch")
        return async (stmts: D1PreparedStatement[]) => {
          t.d1 += stmts.length;
          const results = await target.batch(stmts);
          for (const r of results) countMeta(t, r.meta);
          return results;
        };
      return typeof value === "function"
        ? (value as (...a: unknown[]) => unknown).bind(target)
        : value;
    },
  });
}

const R2_CLASS_A = new Set([
  "put",
  "list",
  "createMultipartUpload",
  "resumeMultipartUpload",
]);
const R2_CLASS_B = new Set(["get", "head"]);

function meterR2(bucket: R2Bucket, t: MeterTally): R2Bucket {
  return new Proxy(bucket, {
    get(target, prop) {
      const value = Reflect.get(target, prop) as unknown;
      if (typeof value !== "function") return value;
      return (...args: unknown[]) => {
        if (R2_CLASS_A.has(String(prop))) t.r2A++;
        else if (R2_CLASS_B.has(String(prop))) t.r2B++;
        return (value as (...a: unknown[]) => unknown).apply(target, args);
      };
    },
  });
}

/** A Durable Object namespace whose stubs count their calls. */
function meterNamespace<T extends DurableObjectNamespace>(
  ns: T,
  t: MeterTally
): T {
  return new Proxy(ns, {
    get(target, prop) {
      const value = Reflect.get(target, prop) as unknown;
      if (prop !== "get" || typeof value !== "function")
        return typeof value === "function"
          ? (value as (...a: unknown[]) => unknown).bind(target)
          : value;
      return (...args: unknown[]) => {
        const stub = Reflect.apply(
          value as (...a: unknown[]) => object,
          target,
          args
        );
        return new Proxy(stub, {
          get(s, p) {
            const v = Reflect.get(s, p) as unknown;
            if (typeof v !== "function" || p === "then") return v;
            return (...a: unknown[]) => {
              t.doCalls++;
              // (Reflect.apply: on an RPC stub `.apply` would be a remote method)
              return Reflect.apply(v as (...x: unknown[]) => unknown, s, a);
            };
          },
        });
      };
    },
  });
}

/** The env with metered bindings, and the tally they fill. */
export function meterEnv(env: Env): { env: Env; tally: MeterTally } {
  const tally = emptyTally();
  const e = { ...env } as Record<string, unknown>;
  if (env.DB) e.DB = meterD1(env.DB, tally);
  if (env.R2) e.R2 = meterR2(env.R2, tally);
  for (const k of ["GAME_ROOM", "PLAYER_ROOMS"] as const)
    if (env[k]) e[k] = meterNamespace(env[k] as DurableObjectNamespace, tally);
  return { env: e as unknown as Env, tally };
}

/** One `[meter]` line for a finished request. */
export function logMeter(request: Request, status: number, tally: MeterTally) {
  const url = new URL(request.url);
  console.log(
    `[meter] ${JSON.stringify({
      method: request.method,
      path: url.pathname,
      status,
      ...tally,
    })}`
  );
}
