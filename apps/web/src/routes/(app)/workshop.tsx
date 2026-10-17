import { createFileRoute } from "@tanstack/react-router";
import { createPageMeta } from "@/lib/seo";

const workshopMeta = createPageMeta({ title: "棋子工坊", url: "/workshop" });

// Placeholder — replaced by the piece workshop.
export const Route = createFileRoute("/(app)/workshop")({
  component: WorkshopComponent,
  head: () => ({ meta: workshopMeta.meta, links: workshopMeta.links }),
});

function WorkshopComponent() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="font-medium text-3xl tracking-tight">棋子工坊</h1>
      <p className="mt-3 text-muted-foreground">敬请期待 · Coming soon</p>
    </div>
  );
}
