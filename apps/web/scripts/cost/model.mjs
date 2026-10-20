#!/usr/bin/env node
/**
 * Cost model (C1, docs/评估-成本.md): what Paper Generals costs on Cloudflare
 * per month for a number of daily active users, from
 *   - prices (Cloudflare docs, checked 2026-10-20 — see PRICES),
 *   - what one room costs (rooms.json: the room-cost scenarios, regenerate with
 *     `PG_COST_OUT=$PWD/scripts/cost/rooms.json pnpm --filter web test room-cost`),
 *   - what one visit costs (VISIT: measured with the production build, the
 *     PG_METER log and the browser, docs/评估-成本.md §2),
 *   - assumptions about what a daily user does (PROFILES: low / base / high).
 *
 *   node scripts/cost/model.mjs [--rooms rooms.json] [--dau 1000,10000,100000]
 *                               [--logs-sample 1] [--logs-pricing events|gb|both]
 *                               [--home-poll 30] [--live-poll 25] [--room-poll 5]
 *                               [--json]
 * (--home-poll / --live-poll / --room-poll: what-ifs for the refresh
 * intervals of the rooms list, 「正在对局」 and the polling fallback, s.)
 *
 * Prints, per profile: usage per 1000 daily users a month, its cost at the
 * unit prices (no allowances), and for each DAU the monthly bill — once as
 * if this site had the Workers Paid allowances to itself ("alone") and once
 * on top of what the account's other Workers already use ("on this account").
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const ROOMS = JSON.parse(
  fs.readFileSync(arg("rooms", path.join(here, "rooms.json")), "utf8")
);
const DAUS = arg("dau", "1000,10000,100000").split(",").map(Number);
const LOG_SAMPLE = Number(arg("logs-sample", "1"));
const LOG_PRICING = arg("logs-pricing", "both"); // events (until 2026-11-30) | gb (from 2026-12-01) | both
const HOME_POLL_S = Number(arg("home-poll", "30"));
const LIVE_POLL_S = Number(arg("live-poll", "25"));
const ROOM_POLL_S = Number(arg("room-poll", "5"));

// ------------------------------------------------------------------ prices
/**
 * Workers Paid, checked 2026-10-20:
 * developers.cloudflare.com/workers/platform/pricing/ ,
 * /durable-objects/platform/pricing/ , /d1/platform/pricing/ , /r2/pricing/ ,
 * /workers/observability/logs/workers-logs/ , /observability/pricing/ ,
 * /email-service/platform/pricing/
 */
export const PRICES = {
  base: 5, // $/month (Workers Paid)
  workerRequests: { included: 10e6, per: 1e6, price: 0.3 },
  workerCpuMs: { included: 30e6, per: 1e6, price: 0.02 },
  doRequests: { included: 1e6, per: 1e6, price: 0.15 },
  doGbSeconds: { included: 400e3, per: 1e6, price: 12.5 },
  doRowsWritten: { included: 50e6, per: 1e6, price: 1.0 },
  doRowsRead: { included: 25e9, per: 1e6, price: 0.001 },
  d1RowsWritten: { included: 50e6, per: 1e6, price: 1.0 },
  d1RowsRead: { included: 25e9, per: 1e6, price: 0.001 },
  d1StorageGb: { included: 5, per: 1, price: 0.75 },
  r2StorageGb: { included: 10, per: 1, price: 0.015 },
  r2ClassA: { included: 1e6, per: 1e6, price: 4.5 },
  r2ClassB: { included: 10e6, per: 1e6, price: 0.36 },
  // Workers Logs until 2026-11-30: events
  logEvents: { included: 20e6, per: 1e6, price: 0.6 },
  // from 2026-12-01 (Cloudflare Observability): GB ingested + GB-month stored
  logIngestGb: { included: 50, per: 1, price: 0.25 },
  logStorageGbMonth: { included: 10, per: 1, price: 0.1 },
  emails: { included: 3000, per: 1000, price: 0.35 },
};

/**
 * What the account's other Workers already use a month (GraphQL Analytics,
 * 2026-09-21 → 2026-10-20): the allowances are per account, shared.
 */
export const ACCOUNT_OTHERS = {
  workerRequests: 2.62e6,
  workerCpuMs: 177.4e6, // hskread alone ~149M: no CPU allowance left
  doRequests: 0.3e6, // (estimate; chord-gateway's DO)
  doGbSeconds: 329.7e3, // chord-gateway: 82 % of the allowance
  doRowsWritten: 34e3,
  doRowsRead: 0,
  d1RowsWritten: 3.7e6,
  d1RowsRead: 14.5e9,
  d1StorageGb: 0.5,
  r2StorageGb: 2,
  r2ClassA: 35.6e3,
  r2ClassB: 266.5e3,
  logEvents: 3.2e6, // Workers Logs, all Workers (7-day count × 30/7)
  logIngestGb: 10,
  logStorageGbMonth: 2.3,
  emails: 0,
};

// ------------------------------------------------------------------ one visit
/**
 * Measured on the production build (vite preview + PG_METER, browser
 * request logs; docs/评估-成本.md §2.2). Worker requests only — static
 * files never run the Worker and are free.
 */
const VISIT = {
  /** A full page load: the page (SSR) + `/api/auth/get-session`. */
  pageLoad: { requests: 2, ssr: 1 },
  /** On the home page: the rooms list + 「正在对局」 count. */
  homeExtra: { requests: 2, d1Reads: 2 },
  /** Home page open: the rooms list every 30 s (a D1 read each). */
  homePerMinute: { requests: 60 / HOME_POLL_S, d1Reads: 60 / HOME_POLL_S },
  /** 「正在对局」 tab open: every 25 s (edge-cached: D1 at most every 15 s per colo). */
  liveTabPerMinute: { requests: 60 / LIVE_POLL_S },
  /** A link inside the site: the session check (server function). */
  spaNav: { requests: 1 },
  /** A lesson step: the session check + its voice line (R2 read). */
  lessonStep: { requests: 2, media: 1 },
  /** A picture of a custom set shown in a room (/media, R2 read). */
  mediaView: { requests: 1, media: 1 },
  /** A workshop picture uploaded (new): D1 counters + upload log, R2 head + put. */
  upload: { requests: 1, d1Written: 16, r2A: 1, r2B: 1, bytes: 150e3 },
  /** An email (sign-in link / sign-up / reset): ~15 D1 rows, 1 email. */
  email: { requests: 2, d1Written: 15, emails: 1 },
};

/** CPU ms per Worker request kind [low, base, high] (local warm → production observed). */
const CPU_MS = {
  ssr: [12, 30, 80],
  api: [4, 10, 25],
  poll: [3, 6, 12],
  media: [1, 2, 5],
  ws: [5, 15, 25],
};
/** DO billed time per event: handler CPU and local storage [low, base, high] ms. */
const DO_EVENT_MS = [5, 15, 35];
/** …plus each D1 round trip a room waits for (DO → D1 primary, APAC) ms. */
const D1_WAIT_MS = [30, 80, 200];
/** …plus each call into another DO (PlayerRooms) the room waits for, ms. */
const RPC_WAIT_MS = [5, 20, 60];
/** A PlayerRooms call itself (its own event: load + one storage write), ms. */
const PLAYERS_EVENT_MS = [5, 20, 60];
/**
 * One log event as stored (Workers Logs, measured from production events):
 * a Worker request ~3.1 KB (request headers and cf fields), a Durable Object
 * event (WebSocket message, RPC, alarm) ~0.9 KB.
 */
const LOG_KB = { worker: 3.1, do: 0.9 };
const DO_GB = 0.128; // every DO is billed as 128 MB

// ------------------------------------------------------------------ what a daily user does
const PROFILES = {
  low: {
    pageLoads: 3,
    homeLoads: 1,
    homeMinutes: 1,
    liveTabMinutes: 0,
    spaNavs: 3,
    lessonSteps: 0.5,
    mediaViews: 0.5,
    games: 0.3, // room games played (as a player)
    mix: { private: 0.7, public: 0.25, audience: 0.05 },
    pollingShare: 0.02,
    emptyRoomsPerGame: 0.3,
    uploads: 0.05,
    emails: 0.02,
    recordedShare: 0.3, // games with an account (stored in D1 `games`)
  },
  base: {
    pageLoads: 5,
    homeLoads: 1.5,
    homeMinutes: 3,
    liveTabMinutes: 0.5,
    spaNavs: 6,
    lessonSteps: 3,
    mediaViews: 3,
    games: 0.8,
    mix: { private: 0.5, public: 0.3, audience: 0.2 },
    pollingShare: 0.05,
    emptyRoomsPerGame: 0.5,
    uploads: 0.2,
    emails: 0.05,
    recordedShare: 0.5,
  },
  high: {
    pageLoads: 8,
    homeLoads: 2,
    homeMinutes: 6,
    liveTabMinutes: 2,
    spaNavs: 10,
    lessonSteps: 8,
    mediaViews: 8,
    games: 1.5,
    mix: { private: 0.4, public: 0.3, audience: 0.3 },
    pollingShare: 0.15,
    emptyRoomsPerGame: 1,
    uploads: 0.6,
    emails: 0.1,
    recordedShare: 0.7,
  },
};
const IX = { low: 0, base: 1, high: 2 };

// ------------------------------------------------------------------ one room → usage
/** Usage of one room scenario (rooms.json tallies), at a cost level. */
function roomUsage(t, level) {
  const i = IX[level];
  const get = (k) => t[k] ?? 0;
  const roomEvents = get("do.room.events");
  const wsIn = get("do.room.wsIn");
  const playersRpc = get("do.players.rpc") + get("do.players.alarm");
  const doRequests =
    roomEvents - wsIn - get("do.room.event.close") + wsIn / 20 + playersRpc;
  const gbSeconds =
    (DO_GB / 1000) *
    (roomEvents * DO_EVENT_MS[i] +
      get("wait.d1") * D1_WAIT_MS[i] +
      get("wait.rpc") * RPC_WAIT_MS[i] +
      get("wait.timerMs") +
      playersRpc * PLAYERS_EVENT_MS[i]);
  const workerRequests = get("worker.requests");
  const cpuMs =
    get("worker.ws.upgrade") * CPU_MS.ws[i] +
    (get("worker.poll.state") + get("worker.poll.send")) * CPU_MS.poll[i] +
    get("worker.api.createRoom") * CPU_MS.api[i];
  return {
    workerRequests,
    workerCpuMs: cpuMs,
    doRequests,
    doGbSeconds: gbSeconds,
    doRowsWritten: get("do.room.rowsWritten") + get("do.players.rowsWritten"),
    doRowsRead: get("do.room.rowsRead") + get("do.players.rowsRead"),
    d1RowsWritten: get("d1.rowsWritten"),
    d1RowsRead: get("d1.rowsRead"),
    logEvents: workerRequests + roomEvents + playersRpc,
    logKb:
      workerRequests * LOG_KB.worker + (roomEvents + playersRpc) * LOG_KB.do,
  };
}

const add = (a, b, k = 1) => {
  for (const [key, v] of Object.entries(b)) a[key] = (a[key] ?? 0) + v * k;
  return a;
};

/** Usage of one daily user for one day. */
function dauDay(level) {
  const p = PROFILES[level];
  const i = IX[level];
  const u = {};
  const req = (n, cpuKind) =>
    add(u, {
      workerRequests: n,
      workerCpuMs: n * CPU_MS[cpuKind][i],
      logEvents: n,
      logKb: n * LOG_KB.worker,
    });
  // pages
  req(p.pageLoads * VISIT.pageLoad.ssr, "ssr");
  req(p.pageLoads * (VISIT.pageLoad.requests - VISIT.pageLoad.ssr), "api");
  req(p.homeLoads * VISIT.homeExtra.requests, "api");
  add(u, { d1RowsRead: p.homeLoads * VISIT.homeExtra.d1Reads * 10 });
  req(p.homeMinutes * VISIT.homePerMinute.requests, "api");
  add(u, { d1RowsRead: p.homeMinutes * VISIT.homePerMinute.d1Reads * 10 });
  req(p.liveTabMinutes * VISIT.liveTabPerMinute.requests, "api");
  req(p.spaNavs * VISIT.spaNav.requests, "api");
  req(p.lessonSteps, "api");
  req(p.lessonSteps * VISIT.lessonStep.media, "media");
  add(u, { r2ClassB: p.lessonSteps * VISIT.lessonStep.media });
  req(p.mediaViews, "media");
  add(u, { r2ClassB: p.mediaViews });
  // uploads, emails
  req(p.uploads * VISIT.upload.requests, "api");
  add(u, {
    d1RowsWritten: p.uploads * VISIT.upload.d1Written,
    r2ClassA: p.uploads * VISIT.upload.r2A,
    r2ClassB: p.uploads * VISIT.upload.r2B,
    r2BytesAdded: p.uploads * VISIT.upload.bytes,
  });
  req(p.emails * VISIT.email.requests, "api");
  add(u, { d1RowsWritten: p.emails * VISIT.email.d1Written, emails: p.emails });
  // rooms: a game has two players → games / 2 rooms per daily user
  const rooms = p.games / 2;
  const R = (name) => roomUsage(ROOMS[name], level);
  add(u, R("ws-private"), rooms * p.mix.private);
  add(u, R("ws-public"), rooms * p.mix.public);
  add(u, R("ws-public-audience"), rooms * p.mix.audience);
  // polling players: the difference between a polled and a socket room, per player
  const pollDelta = {};
  add(pollDelta, R("poll-private"));
  add(pollDelta, R("ws-private"), -1);
  // (measured at the 5 s poll; the polling part scales with the interval)
  add(u, pollDelta, rooms * p.pollingShare * (5 / ROOM_POLL_S));
  add(u, R("ws-empty-room"), rooms * p.emptyRoomsPerGame);
  // stored games (D1): ~2 KB each
  add(u, { d1BytesAdded: rooms * p.recordedShare * 2000 });
  return u;
}

// ------------------------------------------------------------------ bill
const METERED = [
  "workerRequests",
  "workerCpuMs",
  "doRequests",
  "doGbSeconds",
  "doRowsWritten",
  "doRowsRead",
  "d1RowsWritten",
  "d1RowsRead",
  "r2ClassA",
  "r2ClassB",
  "emails",
];

/** Monthly usage for `dau` daily users (30 days), storage after `months`. */
function monthUsage(level, dau, months = 6) {
  const day = dauDay(level);
  const m = {};
  for (const [k, v] of Object.entries(day)) m[k] = v * dau * 30;
  // storage: what accumulates (uploads, stored games) after `months` months, + tutorial audio
  m.r2StorageGb = ((m.r2BytesAdded ?? 0) * months) / 1e9 + 0.021;
  m.d1StorageGb = ((m.d1BytesAdded ?? 0) * months) / 1e9 + 0.01;
  const events = (m.logEvents ?? 0) * LOG_SAMPLE;
  m.logEvents = events;
  m.logIngestGb = ((m.logKb ?? 0) * LOG_SAMPLE) / 1e6;
  m.logStorageGbMonth = m.logIngestGb * (7 / 30); // 7-day retention
  return m;
}

function priceOf(key, amount, used = 0) {
  const p = PRICES[key];
  const over =
    Math.max(0, amount + used - p.included) - Math.max(0, used - p.included);
  return (over / p.per) * p.price;
}

function bill(usage, others) {
  const items = {};
  const keys = [...METERED, "r2StorageGb", "d1StorageGb"];
  for (const k of keys) items[k] = priceOf(k, usage[k] ?? 0, others?.[k] ?? 0);
  const logsEvents = priceOf(
    "logEvents",
    usage.logEvents,
    others?.logEvents ?? 0
  );
  const logsGb =
    priceOf("logIngestGb", usage.logIngestGb, others?.logIngestGb ?? 0) +
    priceOf(
      "logStorageGbMonth",
      usage.logStorageGbMonth,
      others?.logStorageGbMonth ?? 0
    );
  items.logs =
    LOG_PRICING === "events"
      ? logsEvents
      : LOG_PRICING === "gb"
        ? logsGb
        : Math.max(logsEvents, logsGb);
  items.logsEvents = logsEvents;
  items.logsGb = logsGb;
  const total = Object.entries(items)
    .filter(([k]) => k !== "logsEvents" && k !== "logsGb")
    .reduce((s, [, v]) => s + v, 0);
  return { items, total };
}

/** Unit cost (no allowances) of `usage`. */
function unitCost(usage) {
  const items = {};
  for (const k of [...METERED, "r2StorageGb", "d1StorageGb"])
    items[k] = ((usage[k] ?? 0) / PRICES[k].per) * PRICES[k].price;
  items.logsEvents =
    (usage.logEvents / PRICES.logEvents.per) * PRICES.logEvents.price;
  items.logsGb =
    usage.logIngestGb * PRICES.logIngestGb.price +
    usage.logStorageGbMonth * PRICES.logStorageGbMonth.price;
  items.logs = Math.max(items.logsEvents, items.logsGb);
  return items;
}

// ------------------------------------------------------------------ output
const LABELS = {
  workerRequests: "Worker 请求",
  workerCpuMs: "Worker CPU",
  doRequests: "DO 请求",
  doGbSeconds: "DO 时长",
  doRowsWritten: "DO 存储写",
  doRowsRead: "DO 存储读",
  d1RowsWritten: "D1 写",
  d1RowsRead: "D1 读",
  d1StorageGb: "D1 存储",
  r2StorageGb: "R2 存储",
  r2ClassA: "R2 A 类",
  r2ClassB: "R2 B 类",
  logs: "日志",
  emails: "邮件",
};
const fmt = (n) =>
  n >= 1e9
    ? `${(n / 1e9).toFixed(2)}B`
    : n >= 1e6
      ? `${(n / 1e6).toFixed(2)}M`
      : n >= 1e3
        ? `${(n / 1e3).toFixed(1)}k`
        : n.toFixed(n < 10 ? 2 : 0);
const usd = (n) => `$${n < 10 ? n.toFixed(2) : n.toFixed(0)}`;

const out = {};
for (const level of Object.keys(PROFILES)) {
  const per1k = monthUsage(level, 1000);
  const unit = unitCost(per1k);
  out[level] = { per1kUsage: per1k, per1kCost: unit, tiers: {} };
  for (const dau of DAUS) {
    const u = monthUsage(level, dau);
    out[level].tiers[dau] = {
      alone: bill(u),
      onAccount: bill(u, ACCOUNT_OTHERS),
    };
  }
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify(out, null, 2));
} else {
  for (const [level, o] of Object.entries(out)) {
    console.log(
      `\n== ${level}${LOG_SAMPLE !== 1 ? ` (logs sampled ${LOG_SAMPLE})` : ""}`
    );
    console.log("per 1000 daily users a month (usage → cost at unit prices):");
    for (const k of Object.keys(LABELS)) {
      const amount = k === "logs" ? o.per1kUsage.logEvents : o.per1kUsage[k];
      console.log(
        `  ${LABELS[k].padEnd(10)} ${fmt(amount ?? 0).padStart(9)}  ${usd(o.per1kCost[k] ?? 0).padStart(7)}`
      );
    }
    const sum = Object.entries(o.per1kCost)
      .filter(([k]) => k !== "logsEvents" && k !== "logsGb")
      .reduce((s, [, v]) => s + v, 0);
    console.log(
      `  ${"合计".padEnd(10)} ${"".padStart(9)}  ${usd(sum).padStart(7)}  (logs by events ${usd(o.per1kCost.logsEvents)}, by GB ${usd(o.per1kCost.logsGb)})`
    );
    for (const [dau, t] of Object.entries(o.tiers)) {
      const top = Object.entries(t.onAccount.items)
        .filter(([k]) => LABELS[k])
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([k, v]) => `${LABELS[k]} ${usd(v)}`)
        .join(", ");
      console.log(
        `  DAU ${String(dau).padStart(6)}: alone ${usd(PRICES.base + t.alone.total).padStart(6)}  on this account +${usd(t.onAccount.total)}  (${top})`
      );
    }
  }
}
