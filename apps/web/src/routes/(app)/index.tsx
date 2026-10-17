import { createFileRoute } from "@tanstack/react-router";
import { HomeView } from "@/components/features/game/home-view";
import { createPageMeta } from "@/lib/seo";

const homeMeta = createPageMeta({ url: "/" });

export const Route = createFileRoute("/(app)/")({
  component: HomeComponent,
  head: () => ({ meta: homeMeta.meta, links: homeMeta.links }),
});

function HomeComponent() {
  const { session } = Route.useRouteContext();
  return (
    <HomeView
      user={session ? { name: session.name, image: session.image } : null}
    />
  );
}
