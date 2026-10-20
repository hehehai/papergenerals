import { isRoomCode } from "@papergenerals/game";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { getIntlayer } from "intlayer";
import { RoomView } from "@/components/features/game/room/room-view";
import { toLocale } from "@/lib/i18n";
import { roomSearch } from "@/lib/search-params";
import { createPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/r/$code")({
  params: {
    parse: ({ code }) => {
      const normalized = code.toUpperCase();
      if (!isRoomCode(normalized)) throw notFound();
      return { code: normalized };
    },
    stringify: ({ code }) => ({ code }),
  },
  validateSearch: roomSearch,
  // Static meta dictionary (ssr: false skips loaders on the server).
  head: ({ params }) => {
    const { meta } = getIntlayer("room-page", toLocale(params.locale));
    const head = createPageMeta({
      locale: params.locale,
      title: String(meta.title({ code: params.code })),
      description: String(meta.description),
      og: "room",
      ogAlt: String(meta.ogAlt),
      noIndex: true,
    });
    const ogTitle = String(meta.ogTitle({ code: params.code }));
    return {
      ...head,
      meta: head.meta.map((m) =>
        m.property === "og:title" || m.name === "twitter:title"
          ? { ...m, content: ogTitle }
          : m
      ),
    };
  },
  ssr: false,
  component: RoomRoute,
});

function RoomRoute() {
  const { code } = Route.useParams();
  const { watch } = Route.useSearch();
  return <RoomView code={code} watch={!!watch} />;
}
