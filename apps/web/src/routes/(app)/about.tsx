import type { PieceType, Side } from "@papergenerals/game";
import { site } from "@papergenerals/common";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  DoodleButton,
  DoodleCard,
  Grass,
  Flower,
  Rainbow,
  StickyNote,
  Sun,
  Underline,
  Whale,
} from "@/components/doodle";
import { PieceCharacter } from "@/components/features/game/piece-character";
import { createPageMeta } from "@/lib/seo";

const aboutMeta = createPageMeta({
  title: "关于",
  description: site.descriptionZh,
  url: "/about",
});

export const Route = createFileRoute("/(app)/about")({
  component: AboutComponent,
  head: () => ({
    meta: aboutMeta.meta,
    links: aboutMeta.links,
  }),
});

const HOW: { piece: [PieceType, Side]; title: string; text: string }[] = [
  {
    piece: ["N", "r"],
    title: "约朋友下一盘",
    text: "开个房间、把链接或房间号发给朋友，点开就能坐下对弈；也可以从房间列表里挑一个等人的房间。",
  },
  {
    piece: ["P", "b"],
    title: "画自己的棋子",
    text: "在棋子工坊里亲手画出帅、仕、相、马、车、炮、兵，下棋时它们就站在棋盘上。",
  },
  {
    piece: ["K", "b"],
    title: "和电脑练练",
    text: "没人陪的时候，就和电脑下一盘；登录后，每一盘的胜负都会记进战绩里。",
  },
];

function AboutComponent() {
  return (
    <div className="relative overflow-hidden px-4 pt-10 pb-20 sm:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Sun
          animate="spin"
          className="absolute top-3 right-3 w-16 sm:right-10 sm:w-24"
        />
        <Rainbow className="absolute top-14 right-[16%] hidden w-48 lg:block" />
      </div>
      <div className="relative mx-auto max-w-3xl">
        <h1 className="font-brush text-[clamp(3rem,12vw,4.5rem)] leading-none">
          关于
          <Underline color="#e0572e" seed="about-title">
            纸上<span className="text-crayon-red">谈</span>兵
          </Underline>
        </h1>
        <p className="mt-4 font-hand text-2xl text-ink-soft">
          {site.name} · 画在笔记本上的中国象棋
        </p>

        <DoodleCard
          className="mt-8 px-6 py-6 sm:px-8"
          rotate={-0.6}
          seed="about-intro"
          tape
          tone="white"
        >
          <p className="font-read text-[1.05rem] text-ink-soft leading-loose">
            {site.nameZh}
            是一款画在笔记本纸上的中国象棋。棋盘是铅笔描的格子，棋子是彩色铅笔涂出来的小人——你也可以亲手画一套自己的棋子，然后发一个链接，约朋友来下一盘。
          </p>
        </DoodleCard>

        <h2 className="mt-12 font-hand text-4xl">怎么玩</h2>
        <ul className="mt-4 grid gap-5 sm:grid-cols-3">
          {HOW.map((h, i) => (
            <li key={h.title}>
              <DoodleCard
                className="flex h-full items-center gap-3 px-4 py-4 text-left sm:flex-col sm:gap-0 sm:pt-4 sm:pb-5 sm:text-center"
                rotate={[-1.2, 0.8, -0.4][i]}
                seed={`about-how-${i}`}
                tone="paper"
              >
                <PieceCharacter side={h.piece[1]} size={88} type={h.piece[0]} />
                <div className="min-w-0">
                  <h3 className="text-2xl sm:mt-2">{h.title}</h3>
                  <p className="mt-1 font-read text-[0.95rem] text-pencil leading-relaxed">
                    {h.text}
                  </p>
                </div>
              </DoodleCard>
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <StickyNote className="max-w-md text-xl" rotate={-2} tone="yellow">
            有问题或建议？欢迎写张小纸条告诉我们 ✎
          </StickyNote>
          <div className="flex flex-wrap gap-3">
            <DoodleButton render={<Link to="/feedback" />} tone="blue">
              意见反馈
            </DoodleButton>
            <DoodleButton
              icon={<span className="i-hugeicons-github" />}
              render={
                <a
                  aria-label="GitHub"
                  href={site.githubUrl}
                  rel="noopener noreferrer"
                  target="_blank"
                />
              }
              tone="plain"
            >
              GitHub
            </DoodleButton>
          </div>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-4 bottom-2 flex items-end gap-2 sm:right-12"
      >
        <Grass className="w-10" />
        <Flower className="w-8" color="blue" />
        <Whale animate="bob" className="w-28 sm:w-36" />
      </div>
    </div>
  );
}
