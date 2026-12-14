#!/usr/bin/env node
// Offline only. See README.md for the #pg-perf capture protocol.
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

const labels = {
  target: ["preview", "production"],
  device: [
    "android-phone",
    "android-tablet",
    "iphone",
    "ipad",
    "desktop",
    "emulated",
  ],
  gpu: ["hardware", "low-end", "software"],
  cache: ["cold", "warm"],
};
const metrics = [
  "ttfbMs",
  "fcpMs",
  "lcpMs",
  "cls",
  "boardVisibleMs",
  "boardReadyMs",
  "interactionMaxMs",
  "rafMaxMs",
];

function read(file) {
  const text = readFileSync(file, "utf8").trim();
  try {
    const json = JSON.parse(text);
    return Array.isArray(json) ? json : [json];
  } catch {
    return text
      .split(/\r?\n/)
      .filter((line) => line.trim())
      .map((line) => JSON.parse(line));
  }
}

class InvalidField extends Error {}
function check(ok, field) {
  if (!ok) throw new InvalidField(field);
}

function groupKey(report, context) {
  const selfReported = {};
  for (const [key, allowed] of Object.entries(labels)) {
    const value = context[key];
    check(value === undefined || allowed.includes(value), key);
    selfReported[key] = value ?? "unknown";
  }

  const {
    schema,
    build,
    locale,
    variant,
    kind,
    quality,
    boardVisibleMs,
    boardReadyMs,
  } = report;
  check(schema === 1, "schema");
  check(
    build === null ||
      (typeof build === "string" && /^[a-f0-9]{7,12}$/.test(build)),
    "build"
  );
  check(["en", "zh", "ja"].includes(locale), "locale");
  if (boardReadyMs === null) {
    check(variant === null && kind === null && quality === null, "board");
  } else {
    check(["chess", "xiangqi", "shogi"].includes(variant), "variant");
    check(["high", "mid", "low", "2d"].includes(quality), "quality");
    check(kind === (quality === "2d" ? "2d" : "3d"), "kind");
  }
  for (const key of metrics) {
    const value = report[key];
    const valid =
      key === "cls"
        ? Number.isFinite(value) && Number(value.toFixed(4)) === value
        : Number.isSafeInteger(value);
    check(value === null || (valid && value >= 0), key);
  }
  check(
    boardReadyMs === null ||
      (boardVisibleMs !== null && boardReadyMs >= boardVisibleMs),
    "boardReadyMs"
  );
  // Don't echo arbitrary input, even when grouping or reporting an error.
  return { selfReported, build, locale, variant, kind, quality };
}

function stats(samples) {
  const values = samples.filter((v) => v !== null).sort((a, b) => a - b);
  const n = values.length;
  if (!n) return { n, missing: samples.length, median: null, p75: null };
  const m = Math.floor(n / 2);
  const median = n % 2 ? values[m] : values[m - 1] / 2 + values[m] / 2;
  return {
    n,
    missing: samples.length - n,
    median: Number(median.toFixed(5)),
    p75: values[Math.ceil(n * 0.75) - 1],
  };
}

function summarize({ values, positionals }) {
  const groups = new Map();
  for (const file of positionals.length ? positionals : [0]) {
    const rows = read(file);
    check(rows.length, "empty input");
    for (const row of rows) {
      const wrapped =
        !Object.hasOwn(row, "schema") && Object.hasOwn(row, "report");
      check(!wrapped || !Object.keys(values).length, "mixed labels");
      const report = wrapped ? row.report : row;
      const fields = groupKey(report, wrapped ? row : values);
      const key = JSON.stringify(fields);
      if (!groups.has(key)) groups.set(key, { fields, reports: [] });
      groups.get(key).reports.push(report);
    }
  }
  return Array.from(groups.values(), ({ fields, reports }) => {
    const summary = {};
    for (const key of metrics) summary[key] = stats(reports.map((r) => r[key]));
    summary.visibleToReadyMs = stats(
      reports.map((r) =>
        r.boardReadyMs === null ? null : r.boardReadyMs - r.boardVisibleMs
      )
    );
    return { ...fields, runs: reports.length, metrics: summary };
  });
}

try {
  const options = Object.fromEntries(
    Object.keys(labels).map((key) => [key, { type: "string" }])
  );
  const args = parseArgs({ options, allowPositionals: true });
  console.log(JSON.stringify(summarize(args), null, 2));
} catch (error) {
  // JSON.parse, fs and parseArgs errors can all contain private input.
  const reason = error instanceof InvalidField ? ` (${error.message})` : "";
  console.error(`Invalid #pg-perf input${reason}. See scripts/perf/README.md`);
  process.exitCode = 1;
}
