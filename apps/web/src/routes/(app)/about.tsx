import { site } from "@papergenerals/common";
import { createFileRoute } from "@tanstack/react-router";
import { createPageMeta } from "@/lib/seo";

const aboutMeta = createPageMeta({
  title: `关于${site.nameZh}`,
  description: `${site.descriptionZh} ${site.description}`,
  url: "/about",
});

export const Route = createFileRoute("/(app)/about")({
  component: AboutComponent,
  head: () => ({
    meta: aboutMeta.meta,
    links: aboutMeta.links,
  }),
});

function AboutComponent() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-bold text-3xl">
        关于{site.nameZh}
        <span className="ml-3 font-medium text-muted-foreground text-xl">
          About {site.name}
        </span>
      </h1>

      <div className="mt-8 space-y-6 text-muted-foreground">
        <p>
          {site.nameZh}
          是一款画在笔记本纸上的中国象棋。棋盘是铅笔描的格子，棋子是彩色铅笔涂出来的——你也可以亲手画一套自己的棋子，然后发一个链接，约朋友来下一盘。
        </p>

        <p lang="en">
          {site.name} is Chinese chess (xiangqi), doodled on notebook paper.
          Draw your own pieces, share a room link, and play friends in a few
          seconds — no download needed.
        </p>

        <h2 className="font-semibold text-foreground text-xl">玩法</h2>
        <ul className="list-inside list-disc space-y-2">
          <li>分享链接开房间，和朋友实时对弈</li>
          <li>在棋子工坊里画出属于你的帅、仕、相、马、车、炮、兵</li>
          <li>注册账号，积累等级分，冲上排行榜</li>
        </ul>

        <h2 className="font-semibold text-foreground text-xl">联系我们</h2>
        <p>有问题或建议？欢迎通过意见反馈告诉我们。</p>

        <div className="flex gap-4">
          <a
            className="flex items-center gap-2 text-foreground hover:underline"
            href={site.githubUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            <span className="i-hugeicons-github" />
            GitHub
          </a>
        </div>
      </div>
    </div>
  );
}
