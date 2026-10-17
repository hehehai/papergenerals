import { roomCodeSchema } from "@papergenerals/game";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { RoomView } from "@/components/features/game/room-view";

export const Route = createFileRoute("/r/$code")({
  params: {
    parse: ({ code }) => {
      const normalized = code.toUpperCase();
      if (!roomCodeSchema.safeParse(normalized).success) throw notFound();
      return { code: normalized };
    },
    stringify: ({ code }) => ({ code }),
  },
  head: ({ params }) => ({
    meta: [
      { title: `房间 XQ-${params.code} · 纸上谈兵` },
      {
        name: "description",
        content: "来纸上谈兵杀一盘！打开链接就能坐到对面。",
      },
      { property: "og:title", content: `来纸上谈兵杀一盘 · XQ-${params.code}` },
    ],
  }),
  ssr: false,
  component: RoomRoute,
});

function RoomRoute() {
  const { code } = Route.useParams();
  return <RoomView code={code} />;
}
