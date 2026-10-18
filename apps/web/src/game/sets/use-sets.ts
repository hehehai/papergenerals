import type { BuiltinArtId } from "@papergenerals/game";
import { useEffect, useSyncExternalStore } from "react";
import {
  type CharacterSetDef,
  ensureSetsLoaded,
  getLoadedSet,
  missingSetIds,
  setsVersion,
  subscribeSets,
} from "./index";

function loadedSets(ids: readonly BuiltinArtId[], _version: number) {
  const out: Partial<Record<BuiltinArtId, CharacterSetDef>> = {};
  for (const id of ids) {
    const def = getLoadedSet(id);
    if (def) out[id] = def;
  }
  return out;
}

/**
 * The definitions of the listed character sets, loading the missing chunks
 * (the component re-renders when they arrive). Unloaded ones are absent.
 */
export function useCharacterSets(
  ids: readonly BuiltinArtId[]
): Partial<Record<BuiltinArtId, CharacterSetDef>> {
  const version = useSyncExternalStore(subscribeSets, setsVersion, setsVersion);
  const key = [...new Set(ids)].sort().join(",");
  useEffect(() => {
    const missing = missingSetIds(
      key ? (key.split(",") as BuiltinArtId[]) : []
    );
    if (missing.length) void ensureSetsLoaded(missing);
  }, [key]);
  return loadedSets(ids, version);
}
