import { isVariant, type Variant, variantInfo } from "@papergenerals/game";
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
  validateSearch: (s: Record<string, unknown>): { play?: Variant } =>
    isVariant(s.play) && variantInfo(s.play).playable ? { play: s.play } : {},
  ssr: false,
  // What the server sends: the loader + a summary of the page (crawlers).
  pendingComponent: AiIntro,
  component: AiGameView,
});
