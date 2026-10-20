import { createFileRoute } from "@tanstack/react-router";
import { NavMainHeader } from "@/components/features/panel/layout/nav-main-header";
import { ModerationView } from "@/components/features/panel/moderation/moderation-view";
import { createPageMeta } from "@/lib/seo";

const moderationMeta = createPageMeta({
  title: "敏感词",
  description: "聊天和昵称的敏感词过滤：词表、白名单、在线测试。",
  url: "/panel/moderation",
  noIndex: true,
});

export const Route = createFileRoute("/(admin)/panel/moderation")({
  component: RouteComponent,
  head: () => ({
    meta: moderationMeta.meta,
    links: moderationMeta.links,
  }),
});

function RouteComponent() {
  return (
    <div className="w-full">
      <NavMainHeader
        left={
          <h1 className="font-semibold text-xl tracking-[-0.03em]">敏感词</h1>
        }
      />
      <ModerationView />
    </div>
  );
}
