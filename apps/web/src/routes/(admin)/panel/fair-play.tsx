import { createFileRoute } from "@tanstack/react-router";
import { FairPlayView } from "@/components/features/panel/fair-play/fair-play-view";
import { NavMainHeader } from "@/components/features/panel/layout/nav-main-header";
import { createPageMeta } from "@/lib/seo";

const fairPlayMeta = createPageMeta({
  title: "可疑对局",
  description: "同一对账号短时间内大量对局、同一网络 / 浏览器的对局（只读）。",
  url: "/panel/fair-play",
  noIndex: true,
});

export const Route = createFileRoute("/(admin)/panel/fair-play")({
  component: RouteComponent,
  head: () => ({
    meta: fairPlayMeta.meta,
    links: fairPlayMeta.links,
  }),
});

function RouteComponent() {
  return (
    <div className="w-full">
      <NavMainHeader
        left={
          <h1 className="font-semibold text-xl tracking-[-0.03em]">可疑对局</h1>
        }
      />
      <FairPlayView />
    </div>
  );
}
