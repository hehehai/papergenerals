import { createFileRoute } from "@tanstack/react-router";
import { HomeView } from "@/components/features/game/home/home-view";
import { createPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/(app)/")({
  // `?create=room`: the installed app's 「创建房间」 shortcut opens the dialog.
  validateSearch: (s: Record<string, unknown>): { create?: "room" } =>
    s.create === "room" ? { create: "room" } : {},
  component: HomeComponent,
  // The site's default title / description in the page's language.
  head: ({ params }) => createPageMeta({ locale: params.locale, url: "/" }),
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
