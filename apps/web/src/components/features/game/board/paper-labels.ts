import type { Variant } from "@papergenerals/game";
import { useMemo } from "react";
import { useIntlayer } from "react-intlayer";
import type { PaperLabels } from "@/game/board-scene";

/** The words handwritten on the paper around each game's board, in the page's language. */
export function usePaperLabels(): Record<Variant, PaperLabels> {
  const c = useIntlayer("board");
  const { paper, paperChess, paperShogi } = c;
  return useMemo(
    () => ({
      xiangqi: {
        title: paper.title.value,
        motto: paper.motto.value,
        redFirst: paper.redFirst.value,
      },
      chess: {
        title: paperChess.title.value,
        motto: paperChess.motto.value,
        redFirst: paperChess.redFirst.value,
      },
      shogi: {
        title: paperShogi.title.value,
        motto: paperShogi.motto.value,
        redFirst: paperShogi.redFirst.value,
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      paper.title.value,
      paper.motto.value,
      paper.redFirst.value,
      paperChess.title.value,
      paperChess.motto.value,
      paperChess.redFirst.value,
      paperShogi.title.value,
      paperShogi.motto.value,
      paperShogi.redFirst.value,
    ]
  );
}
