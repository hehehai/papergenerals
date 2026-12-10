import {
  isVariant,
  type Side,
  type Variant,
  variantInfo,
} from "@papergenerals/game";
import { createFileRoute } from "@tanstack/react-router";
import { getIntlayer } from "intlayer";
import { AiGameView } from "@/components/features/game/ai/ai-game-view";
import { AiIntro } from "@/components/features/seo/page-intro";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/ai")({
  // ssr: false skips loaders on the server, so the meta dictionary is read
  // statically (both languages in this route's chunk, a few lines).
  head: ({ params }) =>
    createPageMeta({
      locale: params.locale,
      ...metaOf(getIntlayer("ai-page", toLocale(params.locale))),
      og: "ai",
      url: "/ai",
    }),
  // `?play=chess`: this tab is playing its saved chess game (set when a game
  // starts or is continued, so a refresh comes back to it). Links into /ai
  // (header, home page, menus) carry none and open the setup page.
  //
  // `?play=chess&fen=<FEN>&side=r`: start a new game from that position
  // (「从这个局面和电脑接着下」 on the content pages), the player taking
  // `side` (default: the side to move). The position is checked by the
  // rules (use-ai-game.ts startFromPosition); the address then becomes
  // `?play=chess`.
  validateSearch: (
    s: Record<string, unknown>
  ): { play?: Variant; variant?: Variant; fen?: string; side?: Side } => {
    const variant =
      isVariant(s.variant) && variantInfo(s.variant).playable
        ? s.variant
        : undefined;
    if (!isVariant(s.play) || !variantInfo(s.play).playable) {
      return variant ? { variant } : {};
    }
    const fen =
      typeof s.fen === "string" && s.fen.length <= 120 ? s.fen : undefined;
    const side = s.side === "r" || s.side === "b" ? s.side : undefined;
    return {
      play: s.play,
      ...(fen !== undefined && { fen }),
      ...(fen !== undefined && side && { side }),
    };
  },
  ssr: false,
  // What the server sends: the loader + a summary of the page (crawlers).
  pendingComponent: AiIntro,
  component: AiGameView,
});
