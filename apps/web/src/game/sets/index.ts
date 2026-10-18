/**
 * Registry of the built-in character sets (套装). Each set is a file in this
 * folder (`<id>.ts`, default export = `CharacterSetDef`, see ./kit.ts) loaded
 * lazily as its own chunk — only the sets used by the two players' designs
 * (or shown in the workshop gallery) are downloaded. The forest set is the
 * default and is bundled eagerly, so it is always available synchronously.
 *
 * Adding a set (docs/套装与贴纸开发.md):
 *   1. `sets/<id>.ts` with `export default defineSet({ id, names, bodies })`
 *   2. one entry in `CHARACTER_SETS` below
 *   3. `<id>` appended to `BUILTIN_ART_IDS` in packages/game/src/design.ts
 */
import {
  BUILTIN_ART_IDS,
  type BuiltinArtId,
  type PieceSetDesigns,
} from "@papergenerals/game";
import forest from "./forest";
import type { CharacterSetDef } from "./kit";

/** Gallery groups, in display order. Add one when a theme needs it. */
export const SET_CATEGORIES = ["动物", "美食", "奇幻", "古风", "日常"] as const;
export type SetCategory = (typeof SET_CATEGORIES)[number];

export interface SetEntry {
  /** 「海洋派对」 */
  name: string;
  /** One short line under the name: 「海里的朋友们」 */
  hint: string;
  category: SetCategory;
  /** `() => import("./<id>")` — the set's own chunk. */
  load: () => Promise<{ default: CharacterSetDef }>;
}

// prettier-ignore
export const CHARACTER_SETS: Record<BuiltinArtId, SetEntry> = {
  forest: { name: "森林套装", hint: "彩铅小动物", category: "动物", load: async () => ({ default: forest }) },
  ocean: { name: "海洋派对", hint: "海里的朋友们", category: "动物", load: () => import("./ocean") },
  sweets: { name: "甜品铺", hint: "甜甜的点心们", category: "美食", load: () => import("./sweets") },
  cats: { name: "喵喵军团", hint: "穿上戏服的猫咪", category: "动物", load: () => import("./cats") },
  heroes: { name: "古风小将", hint: "Q 版古代小军团", category: "古风", load: () => import("./heroes") },
  space: { name: "太空探险", hint: "银河里的小伙伴", category: "奇幻", load: () => import("./space") },
  dinos: { name: "恐龙乐园", hint: "侏罗纪的萌龙", category: "动物", load: () => import("./dinos") },
};

/** Set ids in gallery order (= `BUILTIN_ART_IDS` order). */
export const CHARACTER_SET_IDS: readonly BuiltinArtId[] = BUILTIN_ART_IDS;

export const isCharacterSetId = (id: string): id is BuiltinArtId =>
  (BUILTIN_ART_IDS as readonly string[]).includes(id);

// ---------------------------------------------------------------- loading

const loaded = new Map<BuiltinArtId, CharacterSetDef>([["forest", forest]]);
const pending = new Map<BuiltinArtId, Promise<CharacterSetDef>>();
let version = 0;
const listeners = new Set<() => void>();

/** Subscribe to "a set finished loading" (React: useSyncExternalStore). */
export function subscribeSets(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
/** Bumped every time a set finishes loading. */
export const setsVersion = () => version;

/** The set's definition if its chunk is already loaded (sync access). */
export const getLoadedSet = (id: BuiltinArtId): CharacterSetDef | null =>
  loaded.get(id) ?? null;

/** Load a set's chunk once; resolves with its definition. */
export function loadSet(id: BuiltinArtId): Promise<CharacterSetDef> {
  const hit = loaded.get(id);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(id);
  if (!p) {
    const entry = CHARACTER_SETS[id];
    if (!entry) return Promise.reject(new Error(`unknown set ${id}`));
    p = entry
      .load()
      .then(({ default: def }) => {
        if (def.id !== id)
          console.warn(`[sets] ${id}.ts exports id "${def.id}"`);
        loaded.set(id, def);
        version++;
        for (const fn of listeners) fn();
        return def;
      })
      .finally(() => pending.delete(id));
    pending.set(id, p);
  }
  return p;
}

/** Load every listed set (failures are logged, never thrown). */
export async function ensureSetsLoaded(
  ids: Iterable<BuiltinArtId>
): Promise<void> {
  await Promise.all(
    [...new Set(ids)].map((id) =>
      loadSet(id).catch((error: unknown) => {
        console.warn(`[sets] failed to load ${id}`, error);
      })
    )
  );
}

/** Built-in character sets a piece set refers to (shown or set aside). */
export function setIdsOf(
  ...sets: (PieceSetDesigns | null | undefined)[]
): BuiltinArtId[] {
  const ids = new Set<BuiltinArtId>();
  for (const s of sets)
    for (const d of Object.values(s?.pieces ?? {}))
      if (d?.art?.kind === "builtin") ids.add(d.art.id);
  return [...ids];
}

/** The subset of `ids` whose chunks are not loaded yet. */
export const missingSetIds = (ids: Iterable<BuiltinArtId>) =>
  [...ids].filter((id) => !loaded.has(id));

export type { Body, CharacterSetDef, Pal } from "./kit";
