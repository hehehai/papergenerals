import { useCallback } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import type { RoomNotice } from "@/game/use-room";

/** HUD toast text of a room notice, in the page's language. */
export function useNoticeText() {
  const { notices } = useIntlayer("room");
  const { locale } = useLocale();
  return useCallback(
    (notice: RoomNotice) => {
      // Notice codes come from the server at runtime: dynamic lookup.
      const known = (notices as Record<string, { value: string } | undefined>)[
        notice.code
      ];
      if (known) return known.value;
      // Unknown code: the server's Chinese message, on Chinese pages only.
      if (notice.text && locale === "zh") return notice.text;
      return notices.unknown.value;
    },
    [notices, locale]
  );
}
