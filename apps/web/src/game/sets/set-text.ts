/**
 * Names of the built-in sets in the page's language (dictionary:
 * sets.content.ts): set name / hint, gallery category, character names.
 */
import type { BuiltinArtId, SetPieceType } from "@papergenerals/game";
import { useMemo } from "react";
import { useIntlayer } from "react-intlayer";
import type { SetCategory } from "./index";

export interface PieceSetText {
  /** 「海洋派对」 / Ocean Party (the id for unknown sets). */
  setName: (id: BuiltinArtId) => string;
  /** 「海里的朋友们」 */
  setHint: (id: BuiltinArtId) => string;
  /** 「动物」 / Animals */
  category: (category: SetCategory) => string;
  /** The set's character for a piece type (「章鱼船长」). */
  character: (id: BuiltinArtId, type: SetPieceType) => string;
}

type Text = { value: string };
type SetText = {
  name: Text;
  hint: Text;
  characters: Partial<Record<SetPieceType, Text>>;
};

export function usePieceSetText(): PieceSetText {
  const c = useIntlayer("piece-sets");
  return useMemo(() => {
    // Catalog keyed by set id: the ids are data, so this is a dynamic lookup.
    const sets = c.sets as unknown as Record<string, SetText | undefined>;
    const categories = c.categories as unknown as Record<string, Text>;
    return {
      setName: (id) => sets[id]?.name.value ?? id,
      setHint: (id) => sets[id]?.hint.value ?? "",
      category: (cat) => categories[cat]?.value ?? cat,
      character: (id, type) =>
        sets[id]?.characters[type]?.value ?? sets[id]?.name.value ?? id,
    };
  }, [c]);
}
