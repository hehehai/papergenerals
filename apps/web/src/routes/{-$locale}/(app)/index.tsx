import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import {
  HomeView,
  preloadHomeParts,
} from "@/components/features/game/home/home-view";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/(app)/")({
  // `?create=room`: the installed app's 「创建房间」 shortcut opens the dialog.
  validateSearch: (s: Record<string, unknown>): { create?: "room" } =>
    s.create === "room" ? { create: "room" } : {},
  component: HomeComponent,
  loader: async ({ params }) => {
    // The page's lazy parts load with it (no fallbacks on navigations).
    const [content] = await Promise.all([
      getIntlayerAsync("home-page", toLocale(params.locale)),
      preloadHomeParts(),
    ]);
    return metaOf(content);
  },
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      fullTitle: true,
      url: "/",
    }),
});

function HomeComponent() {
  const { session } = Route.useRouteContext();
  const { create } = Route.useSearch();
  return (
    <HomeView
      openCreate={create === "room"}
      user={session ? { name: session.name, image: session.image } : null}
    />
  );
}
