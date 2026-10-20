import { createFileRoute } from "@tanstack/react-router";
import { NavMainHeader } from "@/components/features/panel/layout/nav-main-header";
import { OrphanReportView } from "@/components/features/panel/storage/orphan-report-view";
import { createPageMeta } from "@/lib/seo";

const storageMeta = createPageMeta({
  title: "存储报告",
  description: "R2 里没人用的文件（只读报告）。",
  url: "/panel/storage",
  noIndex: true,
});

export const Route = createFileRoute("/(admin)/panel/storage")({
  component: RouteComponent,
  head: () => ({
    meta: storageMeta.meta,
    links: storageMeta.links,
  }),
});

function RouteComponent() {
  return (
    <div className="w-full">
      <NavMainHeader
        left={
          <h1 className="font-semibold text-xl tracking-[-0.03em]">存储报告</h1>
        }
      />
      <OrphanReportView />
    </div>
  );
}
