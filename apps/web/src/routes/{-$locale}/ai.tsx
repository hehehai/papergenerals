import { createFileRoute } from "@tanstack/react-router";
import { getIntlayer } from "intlayer";
import { AiGameView } from "@/components/features/game/ai-game-view";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/ai")({
  // ssr: false skips loaders on the server, so the meta dictionary is read
  // statically (both languages in this route's chunk, a few lines).
  head: ({ params }) =>
    createPageMeta({
      locale: params.locale,
      ...metaOf(getIntlayer("ai-page", toLocale(params.locale))),
      url: "/ai",
    }),
  ssr: false,
  component: AiGameView,
});
