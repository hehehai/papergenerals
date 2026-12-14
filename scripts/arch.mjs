#!/usr/bin/env node
/**
 * Architecture check (docs/架构.md): the module graph of the workspace's
 * TypeScript sources, its cycles and the layer rules.
 *
 *   node scripts/arch.mjs            check: layer violations and runtime
 *                                    import cycles → exit 1 (pnpm run check)
 *   node scripts/arch.mjs --report   the map: files and lines per area, the
 *                                    largest files, fan-in / fan-out, cycles
 *                                    (also through type-only imports)
 *   node scripts/arch.mjs --json     the numbers as JSON (before / after)
 *
 * No dependencies: imports are read with regular expressions (the sources
 * are formatted by oxfmt), `import type` / all-`type` specifiers are type
 * edges (erased at build time), `import("…")` is a lazy edge (a separate
 * chunk: allowed in cycles, counted for layers).
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = new Set(process.argv.slice(2));

/** Source roots: workspace package name → its src directory. */
const PACKAGES = {
  "@papergenerals/game": "packages/game/src",
  "@papergenerals/api": "packages/api/src",
  "@papergenerals/auth": "packages/auth/src",
  "@papergenerals/common": "packages/common/src",
  "@papergenerals/db": "packages/db/src",
  "@papergenerals/email": "packages/email/src",
};
const WEB = "apps/web/src";
const ROOTS = [WEB, ...Object.values(PACKAGES)];
const GENERATED = [
  /routeTree\.gen\.ts$/,
  /worker-configuration\.d\.ts$/,
  /\/\.intlayer\//,
];
const EXTS = [".ts", ".tsx"];

// ------------------------------------------------------------------ layers

/**
 * Areas of the code, most specific first (a file belongs to the first
 * whose prefix matches).
 */
const AREAS = [
  ["game-core", "packages/game/src/"],
  ["api", "packages/api/src/"],
  ["server-pkgs", "packages/auth/src/"],
  ["server-pkgs", "packages/db/src/"],
  ["server-pkgs", "packages/email/src/"],
  ["common", "packages/common/src/"],
  ["web/board", "apps/web/src/game/board/"],
  ["web/game", "apps/web/src/game/"],
  ["web/game-server", "apps/web/src/game-server/"],
  ["web/sw", "apps/web/src/sw/"],
  ["web/pwa", "apps/web/src/pwa/"],
  ["web/components/doodle", "apps/web/src/components/doodle/"],
  ["web/components/ui", "apps/web/src/components/ui/"],
  ["web/components/features", "apps/web/src/components/features/"],
  ["web/components", "apps/web/src/components/"],
  ["web/routes", "apps/web/src/routes/"],
  ["web/lib", "apps/web/src/lib/"],
  ["web/hooks", "apps/web/src/hooks/"],
  ["web/root", "apps/web/src/"],
];
const areaOf = (file) => AREAS.find(([, p]) => file.startsWith(p))?.[0];

/** Test files may reach anywhere. */
const isTest = (file) => /\/__tests__\/|\/src\/test\/|\.test\.tsx?$/.test(file);

/** The 2D entry and every shared board part must obey the same WebGL boundary. */
const FLAT_BOARD_PARTS = new Set([
  `${WEB}/game/board/marks.ts`,
  `${WEB}/game/board/move-diff.ts`,
  `${WEB}/game/board/frame-policy.ts`,
  `${WEB}/game/board/ink.ts`,
  `${WEB}/game/board/ink-layer.ts`,
  `${WEB}/game/board/flat-page.ts`,
  `${WEB}/game/board/opening.ts`,
  `${WEB}/game/board/flat-sprite.ts`,
]);

/**
 * Layer rules: `from` (an area or a predicate) must not depend on `to` (a
 * workspace file prefix or an external package, matched by `test`).
 * Type-only imports are allowed unless `types: true`.
 */
const RULES = [
  {
    name: "game-core is pure logic",
    why: "packages/game: rules, engines, protocol and design data — no DOM, React, three.js or app code",
    from: (f) => areaOf(f) === "game-core",
    test: (dep) =>
      dep.external
        ? !["chess.js", "zod"].includes(dep.external)
        : !dep.file.startsWith("packages/game/src/"),
    types: true,
  },
  {
    name: "packages never import the app",
    why: "workspace packages are used by apps/web, not the other way round",
    from: (f) => f.startsWith("packages/"),
    test: (dep) => !dep.external && dep.file.startsWith("apps/"),
    types: true,
  },
  {
    name: "web/game does not import components or routes",
    why: "src/game is the runtime (3D board, audio, engine client, rooms); components use it, not the reverse",
    from: (f) => ["web/game", "web/board"].includes(areaOf(f)),
    test: (dep) =>
      !dep.external &&
      (dep.file.startsWith("apps/web/src/components/features/") ||
        dep.file.startsWith("apps/web/src/routes/")),
    types: true,
  },
  {
    name: "three.js stays in the renderer",
    why: "components, routes and hooks talk to the board through BoardScene / PiecePreview, never to three.js",
    from: (f) =>
      /^web\/(components|routes|lib|hooks|root)/.test(areaOf(f) ?? ""),
    test: (dep) => dep.external === "three",
  },
  {
    name: "the board's internals stay behind BoardScene",
    why: "src/game/board/* are the parts of BoardScene (overlay, pieces, camera, input, loop); only board-scene.ts, the 2D board (flat-board.ts, three-free parts) and the board's own modules use them",
    from: (f) =>
      areaOf(f) !== "web/board" &&
      f !== "apps/web/src/game/board-scene.ts" &&
      f !== "apps/web/src/game/flat-board.ts" &&
      !isTest(f),
    test: (dep) =>
      !dep.external && dep.file.startsWith("apps/web/src/game/board/"),
  },
  {
    name: "the 2D board has no three.js",
    why: "src/game/flat-board.ts is the board for devices without (good) WebGL: it may use the board's flat parts but never three.js or modules that load it",
    from: (f) => f === `${WEB}/game/flat-board.ts` || FLAT_BOARD_PARTS.has(f),
    test: (dep) =>
      dep.external === "three" ||
      (!dep.external &&
        [
          "apps/web/src/game/board-scene.ts",
          "apps/web/src/game/board-geometry.ts",
        ].includes(dep.file)) ||
      (!dep.external &&
        dep.file.startsWith("apps/web/src/game/board/") &&
        !FLAT_BOARD_PARTS.has(dep.file)),
  },
  {
    name: "the service worker stands alone",
    why: "src/sw is bundled on its own into /sw.js (plugins/pwa.ts): only its own modules — no React, three.js, packages or app code",
    from: (f) => areaOf(f) === "web/sw",
    test: (dep) => dep.external || !dep.file.startsWith("apps/web/src/sw/"),
    types: true,
  },
  {
    name: "the PWA runtime has no UI",
    why: "src/pwa (service worker registration, update / install / online state) is plain TypeScript; components/features/pwa draws it",
    from: (f) => areaOf(f) === "web/pwa",
    test: (dep) =>
      ["react", "react-dom", "three"].includes(dep.external) ||
      (!dep.external &&
        (dep.file.startsWith("apps/web/src/components/") ||
          dep.file.startsWith("apps/web/src/routes/") ||
          dep.file.startsWith("apps/web/src/game/"))),
  },
  {
    name: "the server does not import UI",
    why: "src/game-server (Durable Object, routes) runs in the Worker: no React, no components",
    from: (f) => areaOf(f) === "web/game-server",
    test: (dep) =>
      dep.external === "react" ||
      (!dep.external &&
        (dep.file.startsWith("apps/web/src/components/") ||
          dep.file.startsWith("apps/web/src/routes/"))),
  },
];

// ------------------------------------------------------------------ files

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXTS.some((e) => name.endsWith(e))) out.push(p);
  }
  return out;
}

const files = ROOTS.flatMap((r) => walk(join(ROOT, r)))
  .map((p) => relative(ROOT, p))
  .filter((f) => !GENERATED.some((g) => g.test(f)))
  .sort();
const fileSet = new Set(files);

function tryFile(base) {
  if (fileSet.has(base)) return base;
  for (const e of EXTS) if (fileSet.has(base + e)) return base + e;
  for (const e of EXTS)
    if (fileSet.has(`${base}/index${e}`)) return `${base}/index${e}`;
  // `.js` specifiers of TypeScript files
  if (base.endsWith(".js")) return tryFile(base.slice(0, -3));
  return null;
}

/** Resolve a specifier from `file`: { file } inside the workspace, else { external }. */
function resolveSpec(file, spec) {
  if (/\.(css|json)(\?.*)?$|\?url$/.test(spec)) return { asset: spec };
  if (spec.startsWith(".")) {
    const f = tryFile(join(dirname(file), spec));
    return f ? { file: f } : { unresolved: spec };
  }
  if (spec.endsWith("routeTree.gen")) return { asset: spec };
  if (spec.startsWith("@/")) {
    const f = tryFile(join(WEB, spec.slice(2)));
    return f ? { file: f } : { unresolved: spec };
  }
  for (const [pkg, src] of Object.entries(PACKAGES)) {
    if (spec === pkg) {
      const f = tryFile(join(src, "index"));
      return f ? { file: f } : { unresolved: spec };
    }
    if (spec.startsWith(`${pkg}/`)) {
      const f = tryFile(join(src, spec.slice(pkg.length + 1)));
      return f ? { file: f } : { unresolved: spec };
    }
  }
  // Non-code assets (css, images, ?url) and externals.
  if (/\.(css|svg|png|jpe?g|webp|woff2?|json|mp3)(\?.*)?$|\?url$/.test(spec))
    return { asset: spec };
  const parts = spec.split("/");
  return {
    external: spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0],
  };
}

const STATIC_RE =
  /(?:^|\n)[ \t]*(import|export)\s+(type\s+)?(?:([\s\S]*?)\s+from\s+)?["']([^"'\n]+)["']/g;
const DYNAMIC_RE = /\bimport\(\s*["']([^"'\n]+)["']\s*\)/g;

/** All specifiers of a named list are `type …`. */
function allTypes(clause) {
  if (!clause) return false;
  const m = /\{([\s\S]*)\}/.exec(clause);
  if (!m || /^[\s\S]*?\w[\s\S]*?,\s*\{/.test(clause)) return false;
  // a default / namespace import next to the braces is a value
  if (clause.replace(/\{[\s\S]*\}/, "").replace(/[\s,]/g, "")) return false;
  const names = m[1]
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return names.length > 0 && names.every((n) => n.startsWith("type "));
}

function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "))
    .replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
}

/**
 * The browser's own dialogs: user pages ask with the hand-drawn confirm box
 * (`askConfirm`, components/doodle/confirm-store.ts); only /panel may still
 * use them (it has shadcn dialogs anyway). `c.confirm(…)` (a dictionary
 * field) is not a call of the global.
 */
const NATIVE_DIALOG_RE =
  /(?<![\w$.])(?:(?:window|globalThis|self)\s*\.\s*)?(confirm|alert|prompt)\s*\(/g;
const mayUseNativeDialogs = (file) =>
  !file.startsWith(`${WEB}/`) ||
  isTest(file) ||
  file.startsWith(`${WEB}/components/features/panel/`) ||
  file.startsWith(`${WEB}/routes/(admin)/`);
const nativeDialogs = [];

/** file → [{ dep, kind: "value" | "type" | "lazy" }] */
const graph = new Map();
const lines = new Map();
const externalsByArea = new Map();
const unresolved = [];
for (const file of files) {
  const raw = readFileSync(join(ROOT, file), "utf8");
  lines.set(file, raw.split("\n").length - (raw.endsWith("\n") ? 1 : 0));
  const src = stripComments(raw);
  if (!mayUseNativeDialogs(file))
    for (const m of src.matchAll(NATIVE_DIALOG_RE)) {
      // `prompt(): Promise<void>` declares a method (a type), it calls nothing.
      if (/^[^)\n]*\)\s*:/.test(src.slice(m.index + m[0].length))) continue;
      nativeDialogs.push(
        `${file}:${src.slice(0, m.index).split("\n").length}: ${m[0]}…)`
      );
    }
  const edges = [];
  for (const m of src.matchAll(STATIC_RE)) {
    const [, keyword, typeKw, clause, spec] = m;
    // `export const x = …` etc. never reach here: they have no `from "…"`
    // right after; `export { a }` without from neither.
    if (keyword === "export" && !clause) continue;
    const kind = typeKw || allTypes(clause) ? "type" : "value";
    edges.push({ spec, kind });
  }
  for (const m of src.matchAll(DYNAMIC_RE))
    edges.push({ spec: m[1], kind: "lazy" });
  const resolved = [];
  for (const e of edges) {
    const r = resolveSpec(file, e.spec);
    if (r.unresolved) unresolved.push(`${file}: ${r.unresolved}`);
    if (r.file || r.external) resolved.push({ ...r, kind: e.kind });
    if (r.external && !isTest(file)) {
      const a = areaOf(file);
      if (!externalsByArea.has(a)) externalsByArea.set(a, new Set());
      externalsByArea.get(a).add(r.external);
    }
  }
  graph.set(file, resolved);
}

// ------------------------------------------------------------------ cycles

/** Strongly connected components (Tarjan) over the edges `use` accepts. */
function cycles(use) {
  let index = 0;
  const idx = new Map();
  const low = new Map();
  const stack = [];
  const on = new Set();
  const out = [];
  const strong = (v) => {
    idx.set(v, index);
    low.set(v, index++);
    stack.push(v);
    on.add(v);
    for (const e of graph.get(v) ?? []) {
      if (!e.file || !use(e)) continue;
      const w = e.file;
      if (!idx.has(w)) {
        strong(w);
        low.set(v, Math.min(low.get(v), low.get(w)));
      } else if (on.has(w)) low.set(v, Math.min(low.get(v), idx.get(w)));
    }
    if (low.get(v) === idx.get(v)) {
      const comp = [];
      let w;
      do {
        w = stack.pop();
        on.delete(w);
        comp.push(w);
      } while (w !== v);
      const self = (graph.get(v) ?? []).some((e) => e.file === v && use(e));
      if (comp.length > 1 || self) out.push(comp.sort());
    }
  };
  for (const f of files) if (!idx.has(f)) strong(f);
  return out;
}

const runtimeCycles = cycles((e) => e.kind === "value");
const allCycles = cycles((e) => e.kind !== "lazy");

// ------------------------------------------------------------------ rules

const violations = [];
for (const [file, edges] of graph) {
  if (isTest(file)) continue;
  for (const rule of RULES) {
    if (!rule.from(file)) continue;
    for (const e of edges) {
      if (e.kind === "type" && !rule.types) continue;
      if (rule.test(e))
        violations.push({
          rule: rule.name,
          file,
          dep: e.file ?? e.external,
          kind: e.kind,
        });
    }
  }
}

// ------------------------------------------------------------------ report

const source = files.filter((f) => !isTest(f));
const fanIn = new Map(files.map((f) => [f, 0]));
for (const [file, edges] of graph)
  for (const e of edges)
    if (e.file && e.file !== file) fanIn.set(e.file, fanIn.get(e.file) + 1);
const fanOut = (f) =>
  new Set((graph.get(f) ?? []).filter((e) => e.file).map((e) => e.file)).size;
const byLines = [...source].sort((a, b) => lines.get(b) - lines.get(a));
const sum = (fs) => fs.reduce((n, f) => n + lines.get(f), 0);
const areas = new Map();
for (const f of source) {
  const a = areaOf(f) ?? "?";
  if (!areas.has(a)) areas.set(a, []);
  areas.get(a).push(f);
}
// Hand-written UI kit (shadcn) and data files are not "our" big files.
const isCodeOfInterest = (f) =>
  !/\.content\.ts$|\/components\/ui\/|\.d\.ts$/.test(f);
const ofInterest = byLines.filter(isCodeOfInterest);

const numbers = {
  files: source.length,
  testFiles: files.length - source.length,
  lines: sum(source),
  maxLines: { file: ofInterest[0], lines: lines.get(ofInterest[0]) },
  over500: ofInterest.filter((f) => lines.get(f) > 500).length,
  over800: ofInterest.filter((f) => lines.get(f) > 800).length,
  runtimeCycles: runtimeCycles.length,
  typeCycles: allCycles.length,
  violations: violations.length,
};

if (args.has("--json")) {
  console.log(
    JSON.stringify(
      {
        ...numbers,
        top: ofInterest.slice(0, 30).map((f) => [f, lines.get(f)]),
        cycles: allCycles,
        runtimeCycleList: runtimeCycles,
        violations,
      },
      null,
      2
    )
  );
  process.exit(0);
}

const rel = (f) =>
  f.replace(/^apps\/web\/src\//, "web:").replace(/^packages\//, "pkg:");

if (args.has("--report")) {
  console.log("# Module map\n");
  console.log(
    `${numbers.files} source files (${numbers.lines} lines) + ${numbers.testFiles} test files; ` +
      `${numbers.over500} files over 500 lines, ${numbers.over800} over 800 (UI kit, dictionaries not counted)\n`
  );
  console.log("## Areas\n");
  console.log("| area | files | lines | largest |");
  console.log("| --- | ---: | ---: | --- |");
  for (const [a, fs] of [...areas].sort((x, y) => sum(y[1]) - sum(x[1]))) {
    const big = [...fs].sort((x, y) => lines.get(y) - lines.get(x))[0];
    console.log(
      `| ${a} | ${fs.length} | ${sum(fs)} | ${rel(big)} (${lines.get(big)}) |`
    );
  }
  console.log("\n## Largest files (code)\n");
  for (const f of ofInterest.slice(0, 25))
    console.log(
      `${String(lines.get(f)).padStart(5)}  ${rel(f)}  (in ${fanIn.get(f)}, out ${fanOut(f)})`
    );
  console.log("\n## Most imported (fan-in)\n");
  for (const f of [...source]
    .sort((a, b) => fanIn.get(b) - fanIn.get(a))
    .slice(0, 15))
    console.log(`${String(fanIn.get(f)).padStart(4)}  ${rel(f)}`);
  console.log("\n## Most dependencies (fan-out)\n");
  for (const f of [...source]
    .sort((a, b) => fanOut(b) - fanOut(a))
    .slice(0, 15))
    console.log(`${String(fanOut(f)).padStart(4)}  ${rel(f)}`);
  console.log("\n## Area dependencies (value imports)\n");
  const pairs = new Map();
  for (const [file, edges] of graph) {
    if (isTest(file)) continue;
    for (const e of edges) {
      if (!e.file || e.kind === "type") continue;
      const a = areaOf(file);
      const b = areaOf(e.file);
      if (a === b) continue;
      const k = `${a} → ${b}`;
      pairs.set(k, (pairs.get(k) ?? 0) + 1);
    }
  }
  for (const [k, n] of [...pairs].sort())
    console.log(`${String(n).padStart(4)}  ${k}`);
  console.log("\n## External packages per area\n");
  for (const [a, set] of [...externalsByArea].sort())
    console.log(`- ${a}: ${[...set].sort().join(", ")}`);
  console.log(
    `\n## Cycles: ${runtimeCycles.length} at runtime, ${allCycles.length} counting type-only imports\n`
  );
  for (const c of allCycles) {
    const runtime = runtimeCycles.some((r) => r.join() === c.join());
    console.log(
      `- ${runtime ? "RUNTIME" : "types"}: ${c.map(rel).join(" ↔ ")}`
    );
  }
  if (unresolved.length) {
    console.log("\n## Unresolved\n");
    for (const u of unresolved) console.log(`- ${u}`);
  }
}

if (violations.length || runtimeCycles.length || nativeDialogs.length) {
  console.error(
    `\narch: ${violations.length} layer violation(s), ${runtimeCycles.length} runtime import cycle(s), ${nativeDialogs.length} native dialog(s)`
  );
  for (const d of nativeDialogs)
    console.error(
      `  ✗ native dialog: ${rel(d)}\n      user pages use askConfirm() (components/doodle/confirm-store.ts), not the browser's confirm / alert / prompt`
    );
  for (const v of violations) {
    const why = RULES.find((r) => r.name === v.rule)?.why;
    console.error(
      `  ✗ ${v.rule}: ${rel(v.file)} → ${rel(v.dep)}${v.kind === "type" ? " (type)" : ""}\n      ${why}`
    );
  }
  for (const c of runtimeCycles)
    console.error(`  ✗ cycle: ${c.map(rel).join(" ↔ ")}`);
  process.exit(1);
}
console.log(
  `arch: ok (${numbers.files} files, ${RULES.length} layer rules, no runtime import cycles; ${allCycles.length} type-only cycles)`
);
