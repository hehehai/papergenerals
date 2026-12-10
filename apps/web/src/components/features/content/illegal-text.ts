import type {
  ChessIllegalReason,
  ShogiIllegalReason,
  Variant,
  XiangqiIllegalReason,
} from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";

type Words = { value: string };

/**
 * The words for a `whyIllegal` reason code (illegal-move.content.ts), by
 * variant: a catalogue looked up by id, kept in this one hook. Unknown
 * codes (and null) give null; the page then says something general.
 */
export function useIllegalText() {
  const c = useIntlayer("illegal-move");
  const words: {
    xiangqi: Record<XiangqiIllegalReason, Words>;
    chess: Record<ChessIllegalReason, Words>;
    shogi: Record<ShogiIllegalReason, Words>;
  } = c;
  return (variant: Variant, reason: string | null): string | null => {
    if (!reason) return null;
    const table = words[variant] as Record<string, Words | undefined>;
    return table?.[reason]?.value ?? null;
  };
}
