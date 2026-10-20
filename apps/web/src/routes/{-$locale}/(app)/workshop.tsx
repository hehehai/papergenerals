import type { PieceSetDesigns } from "@papergenerals/game";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { getIntlayer } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { WorkshopView } from "@/components/features/game/workshop/workshop-view";
import { toLocale } from "@/lib/i18n";
import { client, orpc } from "@/lib/orpc";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/(app)/workshop")({
  component: WorkshopComponent,
  // Static meta dictionary (ssr: false skips loaders on the server).
  head: ({ params }) =>
    createPageMeta({
      locale: params.locale,
      ...metaOf(getIntlayer("workshop-page", toLocale(params.locale))),
      url: "/workshop",
    }),
  ssr: false,
});

function WorkshopComponent() {
  const c = useIntlayer("workshop-page");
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
        {c.loading}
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
                name: c.setName.value,
                designs,
              });
              await remote.refetch();
            }
          : undefined
      }
    />
  );
}
