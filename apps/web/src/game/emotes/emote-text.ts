/**
 * Emote names in the page's language (dictionary: emotes.content.ts).
 */
import type { EmoteGroupId, EmoteId } from "@papergenerals/game";
import { useMemo } from "react";
import { useIntlayer } from "react-intlayer";

export interface EmoteText {
  /** 「好棋」 / Nice move */
  name: (id: EmoteId) => string;
  /** 「夸奖」 / Praise */
  group: (id: EmoteGroupId) => string;
}

type Text = { value: string };

export function useEmoteText(): EmoteText {
  const c = useIntlayer("emotes");
  return useMemo(() => {
    // Catalogs keyed by id (data, not code): dynamic lookups.
    const pick = (table: unknown) => (id: string) =>
      (table as Record<string, Text | undefined>)[id]?.value ?? id;
    return { name: pick(c.names), group: pick(c.groups) };
  }, [c]);
}
