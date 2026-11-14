#!/usr/bin/env node
/**
 * 漏翻检查: Chinese text written straight into code (outside *.content.ts
 * dictionaries and comments) anywhere in src/, except the paths in EXCLUDED
 * (/panel, dev pages, hidden billing, server fallbacks). See
 * docs/多语言开发.md.
 *
 *   pnpm --filter web check:i18n
 *
 * Brand / language names that stay Chinese on purpose are in ALLOWED; a
 * line that must keep Chinese for another reason (board decoration, date
 * pattern) ends with an `// i18n-keep: <why>` comment.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../src/", import.meta.url));

/**
 * Every file under src/ must be free of Chinese text outside dictionaries,
 * except these paths (relative to src/), each with the reason it may keep
 * Chinese. Since phase 2 the whole user-facing site is bilingual, so new
 * files are checked automatically.
 */
const EXCLUDED = {
  // 管理后台: Chinese only (docs/多语言开发.md §7)
  "routes/(admin)": "/panel is Chinese only",
  "components/features/panel": "/panel is Chinese only",
  "components/shared/data-table": "tables of /panel",
  "components/shared/reason-dialog.tsx": "ban reason dialog of /panel",
  "components/ui/sidebar.tsx": "/panel sidebar",
  "components/ui/pagination.tsx": "tables of /panel",
  "hooks/use-copy.ts": "used by /panel only",
  // dev-only preview pages (404 in production)
  "routes/{-$locale}/(app)/dev.doodle.tsx": "dev preview page",
  "routes/{-$locale}/(app)/dev.sets.tsx": "dev preview page",
  "routes/{-$locale}/(app)/dev.avatars.tsx": "dev preview page",
  "routes/{-$locale}/(app)/dev.stickers.tsx": "dev preview page",
  // the printed sheets of /printables: 中文 and English on one page on
  // purpose (dev page /dev/print → PDFs, docs/内容页开发.md §9)
  "components/features/printables/print-sheets.tsx": "bilingual printed sheets",
  // the one-page cheat sheets: their printed words in both languages
  "components/features/printables/cheat-sheets.tsx": "printed cheat sheets",
  // paid plans are hidden (site.billingEnabled = false): /prices and
  // /account/subscription are 404; translate them when billing comes back
  "routes/{-$locale}/(app)/prices.tsx": "hidden billing",
  "routes/{-$locale}/(app)/(user)/account/subscription.tsx": "hidden billing",
  "components/features/app/profile/subscription-tab.tsx": "hidden billing",
  "lib/subscription.ts": "hidden billing (also used by /panel)",
  // server code: Chinese fallback messages next to error codes (the pages
  // translate the codes), and names stored for both players
  "game-server": "room server: Chinese fallbacks next to error codes",
  "functions/sign-in-password.ts": "server function: fallbacks next to codes",
  // unit tests (pnpm --filter web test): not shipped, name the UI in Chinese
  "game/__tests__": "unit tests",
  "pwa/__tests__": "unit tests",
};

/** Chinese that stays on purpose (the 纸上谈兵 wordmark, language names…). */
const ALLOWED = new Set(["纸上谈兵", "纸上", "谈", "兵", "中文", "中", "封禁"]);

/** A line ending in this comment may keep Chinese (say why after it). */
const KEEP = "i18n-keep";

const CJK = /[㐀-鿿！-～　-〿]+/g;

const excluded = Object.keys(EXCLUDED).map((p) => join(root, p));
const isExcluded = (file) =>
  excluded.some((p) => file === p || file.startsWith(p + "/"));

function files() {
  return readdirSync(root, { recursive: true })
    .map((f) => join(root, String(f)))
    .filter(
      (f) => /\.(tsx?|mjs)$/.test(f) && statSync(f).isFile() && !isExcluded(f)
    );
}

/** Blank out comments, keeping line numbers. */
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/(^|[^:"'`])\/\/.*$/gm, (m, p) => p + " ".repeat(m.length - 1));
}

let problems = 0;
const all = files();
for (const file of all) {
  if (file.endsWith(".content.ts")) continue;
  const source = readFileSync(file, "utf8").split("\n");
  const lines = stripComments(source.join("\n")).split("\n");
  lines.forEach((line, i) => {
    if (source[i]?.includes(KEEP)) return;
    const hits = (line.match(CJK) ?? []).filter((h) => !ALLOWED.has(h));
    if (hits.length === 0) return;
    problems++;
    console.log(
      `${relative(root, file)}:${i + 1}  ${hits.join(" ")}  ← move it into a *.content.ts dictionary`
    );
  });
}

if (problems) {
  console.log(`\n${problems} line(s) with Chinese text outside dictionaries.`);
  process.exit(1);
}
console.log(
  `check-i18n: ok (${all.length} files checked, ${Object.keys(EXCLUDED).length} paths excluded)`
);
