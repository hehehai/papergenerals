import type { EngineLevel } from "@papergenerals/game";
import { useMemo } from "react";
import { useIntlayer } from "react-intlayer";

/** Engine level names and blurbs in the page's language. */
export function useLevelText(): Record<
  EngineLevel,
  { label: string; blurb: string }
> {
  const { levels } = useIntlayer("ai-game");
  return useMemo(
    () => ({
      novice: {
        label: levels.novice.label.value,
        blurb: levels.novice.blurb.value,
      },
      normal: {
        label: levels.normal.label.value,
        blurb: levels.normal.blurb.value,
      },
      expert: {
        label: levels.expert.label.value,
        blurb: levels.expert.blurb.value,
      },
      master: {
        label: levels.master.label.value,
        blurb: levels.master.blurb.value,
      },
    }),
    [levels]
  );
}
