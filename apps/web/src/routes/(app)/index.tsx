import { site } from "@papergenerals/common";
import { createFileRoute } from "@tanstack/react-router";
import { createPageMeta } from "@/lib/seo";

const homeMeta = createPageMeta({ url: "/" });

// Placeholder home — replaced by the game lobby.
export const Route = createFileRoute("/(app)/")({
  component: HomeComponent,
  head: () => ({ meta: homeMeta.meta, links: homeMeta.links }),
});

function HomeComponent() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="text-balance font-medium text-4xl tracking-tight sm:text-5xl">
        {site.name} · {site.nameZh}
      </h1>
      <p className="mt-4 text-balance text-muted-foreground text-lg">
        {site.descriptionZh}
      </p>
      <p className="mt-2 text-balance text-muted-foreground text-sm">
        {site.description}
      </p>
    </div>
  );
}
