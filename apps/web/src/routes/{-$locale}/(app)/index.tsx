import { createFileRoute } from "@tanstack/react-router";
import { HomeView } from "@/components/features/game/home/home-view";
import { createPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/(app)/")({
  component: HomeComponent,
  // The site's default title / description in the page's language.
  head: ({ params }) => createPageMeta({ locale: params.locale, url: "/" }),
});

function HomeComponent() {
  const { session } = Route.useRouteContext();
  return (
    <HomeView
      user={session ? { name: session.name, image: session.image } : null}
    />
  );
}
