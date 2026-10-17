import type { PieceSetDesigns } from "@papergenerals/game";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { WorkshopView } from "@/components/features/game/workshop-view";
import { client, orpc } from "@/lib/orpc";
import { createPageMeta } from "@/lib/seo";

const workshopMeta = createPageMeta({ title: "棋子工坊", url: "/workshop" });

export const Route = createFileRoute("/(app)/workshop")({
  component: WorkshopComponent,
  head: () => ({ meta: workshopMeta.meta, links: workshopMeta.links }),
  ssr: false,
});

function WorkshopComponent() {
  const { session } = Route.useRouteContext();
  const signedIn = !!session;
  const remote = useQuery({
    ...orpc.app.game.pieceSet.get.queryOptions(),
    enabled: signedIn,
  });
  const remoteDesigns: PieceSetDesigns | null = remote.data?.designs ?? null;
  if (signedIn && remote.isLoading)
    return (
      <div className="grid min-h-[60vh] place-items-center font-hand text-3xl text-pencil">
        翻出你的套装…
      </div>
    );
  return (
    <WorkshopView
      signedIn={signedIn}
      remoteDesigns={remoteDesigns}
      onSaveRemote={
        signedIn
          ? async (designs) => {
              await client.app.game.pieceSet.save({
                name: "我的套装",
                designs,
              });
              await remote.refetch();
            }
          : undefined
      }
    />
  );
}
