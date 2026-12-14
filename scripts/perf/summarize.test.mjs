import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

// Synthetic schema 1 fixtures, not measurements.
const run = {
  schema: 1,
  build: "fedcba0",
  locale: "ja",
  variant: "shogi",
  kind: "3d",
  quality: "high",
  ttfbMs: 0,
  fcpMs: 12,
  lcpMs: null,
  cls: 0.0001,
  boardVisibleMs: 17,
  boardReadyMs: 40,
  interactionMaxMs: null,
  rafMaxMs: 9,
};

function cli(input, ...args) {
  return spawnSync(
    process.execPath,
    [join(import.meta.dirname, "summarize.mjs"), ...args],
    {
      input,
      encoding: "utf8",
    }
  );
}
function result(...args) {
  const { status, stdout, stderr } = cli(...args);
  assert.equal(status, 0, stderr);
  return JSON.parse(stdout);
}

test("stdin NDJSON: median, nearest-rank p75, per-run deltas and explicit missing values", () => {
  const rows = [
    run,
    { ...run, boardVisibleMs: 35, interactionMaxMs: 16 },
    { ...run, boardVisibleMs: 60, boardReadyMs: 60 },
    { ...run, boardVisibleMs: 4 },
  ];
  const [group] = result(
    rows.map((r) => JSON.stringify(r)).join("\n"),
    "--device",
    "ipad"
  );
  assert.equal(group.runs, 4);
  assert.equal(group.selfReported.device, "ipad");
  assert.equal(group.selfReported.gpu, "unknown");
  assert.deepEqual(group.metrics.visibleToReadyMs, {
    n: 4,
    missing: 0,
    median: 14,
    p75: 23,
  });
  assert.deepEqual(group.metrics.interactionMaxMs, {
    n: 1,
    missing: 3,
    median: 16,
    p75: 16,
  });
  assert.deepEqual(group.metrics.lcpMs, {
    n: 0,
    missing: 4,
    median: null,
    p75: null,
  });
  assert.equal(group.metrics.ttfbMs.n, 4);
});

test("file and array input: split builds, locales, quality, missing board and manual labels", () => {
  const dir = mkdtempSync(join(tmpdir(), "pg-perf-"));
  try {
    const file = join(dir, "group.json");
    const items = [
      { ...run, locale: "zh" },
      { ...run, build: null },
      { ...run, quality: "mid" },
      { ...run, boardReadyMs: null, variant: null, kind: null, quality: null },
      {
        device: "android-phone",
        gpu: "low-end",
        cache: "cold",
        target: "preview",
        report: run,
      },
      {
        device: "android-phone",
        gpu: "low-end",
        cache: "warm",
        target: "preview",
        report: run,
      },
    ];
    writeFileSync(file, JSON.stringify(items, null, 2));
    const groups = result("", file);
    assert.equal(groups.length, items.length);
    assert.equal(groups[3].metrics.visibleToReadyMs.missing, 1);
    assert.equal(groups[4].selfReported.gpu, "low-end");
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test("allowlist output; no private fields, filenames, bad options or parser snippets on errors", () => {
  const extra = JSON.stringify({ ...run, token: "private" });
  assert.deepEqual(result(extra), result(JSON.stringify(run)));
  for (const args of [
    [""],
    ["", "private/missing"],
    [extra, "--device", "private"],
    [extra, "--private"],
    [`${extra}\nnot-json-private`],
    ...[
      { fcpMs: -1 },
      { lcpMs: undefined },
      { schema: 2 },
      { cls: "private" },
      { build: "private" },
      { quality: "2d" },
      { boardReadyMs: 1 },
    ].map((change) => [JSON.stringify({ ...run, ...change })]),
  ]) {
    const { status, stdout, stderr } = cli(...args);
    assert.equal(status, 1);
    assert.equal(stdout, "");
    assert.doesNotMatch(stderr, /private/);
  }
});
