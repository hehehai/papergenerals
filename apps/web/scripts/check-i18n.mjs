#!/usr/bin/env node
/**
 * 漏翻检查: Chinese text written straight into code (outside *.content.ts
 * dictionaries and comments) in the parts of the site that are already
 * bilingual. See docs/多语言开发.md.
 *
 *   pnpm --filter web check:i18n
 *
 * Add a file or folder to TRANSLATED once it is fully translated (phase 2
 * extends the list). Brand / language names that stay Chinese on purpose
 * are in ALLOWED.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../src/", import.meta.url));

/** Paths (relative to src/) whose code must not contain Chinese text. */
const TRANSLATED = [
  "components/i18n",
  "components/features/app/layout",
  "components/features/app/auth",
  "components/features/app/account",
  "components/features/app/feedback",
  "components/features/app/profile/account-tab.tsx",
  "components/features/app/profile/session-tab.tsx",
  "components/features/app/profile/data-management-tab.tsx",
  "components/features/app/profile/profile-form.tsx",
  "components/features/app/profile/social-links-field.tsx",
  "components/features/app/profile/profile-social-links.ts",
  "components/features/app/profile/change-email-dialog.tsx",
  "components/features/app/profile/change-password-dialog.tsx",
  "components/features/app/profile/set-password-dialog.tsx",
  "components/features/app/profile/verify-email-dialog.tsx",
  "components/features/game/home-view.tsx",
  "components/features/game/home-cards.tsx",
  "components/features/game/open-rooms.tsx",
  "components/features/game/create-room.tsx",
  "components/features/game/join-room.tsx",
  "components/features/game/sound-settings.tsx",
  "lib/auth-errors.ts",
  "lib/validation.ts",
  "routes/{-$locale}/route.tsx",
  "routes/{-$locale}/(auth)",
  "routes/{-$locale}/(app)/route.tsx",
  "routes/{-$locale}/(app)/index.tsx",
  "routes/{-$locale}/(app)/about.tsx",
  "routes/{-$locale}/(app)/404.tsx",
  "routes/{-$locale}/(app)/$.tsx",
  "routes/{-$locale}/(app)/(user)/feedback.tsx",
  "routes/{-$locale}/(app)/(user)/account/route.tsx",
  "routes/{-$locale}/(app)/(user)/account/index.tsx",
  "routes/{-$locale}/(app)/(user)/account/profile.tsx",
  "routes/{-$locale}/(app)/(user)/account/settings.tsx",
  "routes/{-$locale}/(app)/(user)/account/avatar.tsx",
];

/** Chinese that stays on purpose (the 纸上谈兵 wordmark, language names…). */
const ALLOWED = new Set(["纸上", "谈", "兵", "中文", "中", "封禁"]);

const CJK = /[㐀-鿿！-～　-〿]+/g;

function files(path) {
  const full = join(root, path);
  if (statSync(full).isFile()) return [full];
  return readdirSync(full, { recursive: true })
    .map((f) => join(full, String(f)))
    .filter((f) => /\.(tsx?|mjs)$/.test(f) && statSync(f).isFile());
}

/** Blank out comments, keeping line numbers. */
function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/(^|[^:"'`])\/\/.*$/gm, (m, p) => p + " ".repeat(m.length - 1));
}

let problems = 0;
for (const file of TRANSLATED.flatMap(files)) {
  if (file.endsWith(".content.ts")) continue;
  const lines = stripComments(readFileSync(file, "utf8")).split("\n");
  lines.forEach((line, i) => {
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
console.log(`check-i18n: ok (${TRANSLATED.length} translated paths)`);
