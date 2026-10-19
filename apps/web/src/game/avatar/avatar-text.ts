/** Avatar element names in the page's language (avatar.content.ts). */
import type {
  AvatarBase,
  AvatarBg,
  AvatarColor,
  AvatarExpr,
} from "@papergenerals/game";
import { useMemo } from "react";
import { useIntlayer } from "react-intlayer";

type Text = { value: string };

export function useAvatarText() {
  const c = useIntlayer("avatar-elements");
  return useMemo(() => {
    // Element ids are data: dynamic lookups into the catalog.
    const pick =
      <K extends string>(table: unknown) =>
      (id: K) =>
        (table as Record<string, Text | undefined>)[id]?.value ?? id;
    return {
      base: pick<AvatarBase>(c.bases),
      expr: pick<AvatarExpr>(c.exprs),
      bg: pick<AvatarBg>(c.bgs),
      color: pick<AvatarColor>(c.colors),
    };
  }, [c]);
}
