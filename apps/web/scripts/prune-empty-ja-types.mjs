#!/usr/bin/env node
/**
 * Prunes empty `ja` skeletons from Intlayer's generated `.intlayer/types/*.ts`
 * for Phase 2 dictionaries that intentionally do not have Japanese translations
 * yet (see intlayer.config.ts & scripts/check-i18n.mjs).
 *
 * Without this, Intlayer 9.7 emits `"ja": { ... null ... }` in `.intlayer/types`
 * for EN/ZH-only dictionaries, causing TypeScript to widen `useIntlayer(...)`
 * into a union with empty objects. Runtime behavior is unaffected (untranslated
 * `/ja/...` routes 302 to English in `src/locale-routing.ts`).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const webDir = fileURLToPath(new URL("../", import.meta.url));
const unmergedDir = path.join(webDir, ".intlayer/unmerged_dictionary");
const typesDir = path.join(webDir, ".intlayer/types");

function hasAnyJaTranslation(node) {
  if (!node || typeof node !== "object") return false;
  if (Array.isArray(node)) return node.some(hasAnyJaTranslation);
  if (node.nodeType === "translation" && node.translation) {
    const val = node.translation.ja;
    return val !== undefined && val !== null && val !== "";
  }
  return Object.values(node).some(hasAnyJaTranslation);
}

if (fs.existsSync(unmergedDir) && fs.existsSync(typesDir)) {
  let pruned = 0;
  for (const file of fs.readdirSync(unmergedDir)) {
    if (!file.endsWith(".json")) continue;
    const key = file.replace(/\.json$/, "");
    const rawDict = JSON.parse(
      fs.readFileSync(path.join(unmergedDir, file), "utf8")
    );
    const items = Array.isArray(rawDict) ? rawDict : [rawDict];
    if (items.some((d) => hasAnyJaTranslation(d.content))) continue;

    const typeFile = path.join(typesDir, `${key}.ts`);
    if (!fs.existsSync(typeFile)) continue;
    const raw = fs.readFileSync(typeFile, "utf8");
    const m = /^([\s\S]*?export default )(\{[\s\S]*\})( as const;\s*)$/.exec(
      raw
    );
    if (!m) continue;
    const obj = JSON.parse(m[2]);
    if (obj?.content?.translation && "ja" in obj.content.translation) {
      delete obj.content.translation.ja;
      fs.writeFileSync(
        typeFile,
        `${m[1]}${JSON.stringify(obj, null, 2)}${m[3]}`
      );
      pruned++;
    }
  }
  if (pruned > 0 && !process.env.CI) {
    console.log(`prune-empty-ja-types: pruned ${pruned} EN/ZH-only type(s)`);
  }
}
