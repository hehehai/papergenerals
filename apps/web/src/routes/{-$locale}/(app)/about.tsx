import type { SetPieceType, Side } from "@papergenerals/game";
import { site } from "@papergenerals/common";
import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import type { ReactNode } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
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
import { PieceCharacter } from "@/components/features/game/common/piece-character";
import { AppCard } from "@/components/features/pwa/app-card";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/(app)/about")({
  component: AboutComponent,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("about-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({ locale: params.locale, ...loaderData, url: "/about" }),
});

function AboutComponent() {
  const c = useIntlayer("about-page");
  const { locale } = useLocale();
  const HOW: {
    piece: [SetPieceType, Side];
    title: ReactNode;
    text: ReactNode;
  }[] = [
    {
      piece: ["N", "r"],
      title: c.how.friendsTitle,
      text: c.how.friendsText,
    },
    { piece: ["P", "b"], title: c.how.drawTitle, text: c.how.drawText },
    {
      piece: ["K", "b"],
      title: c.how.computerTitle,
      text: c.how.computerText,
    },
  ];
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
          {c.titlePrefix}
          {locale === "en" ? " " : null}
          <Underline color="#e0572e" seed="about-title">
            {locale === "en" ? (
              <>
                Paper <span className="text-crayon-red">G</span>enerals
              </>
            ) : (
              <>
                纸上<span className="text-crayon-red">谈</span>兵
              </>
            )}
          </Underline>
        </h1>
        <p className="mt-4 font-hand text-2xl text-ink-soft">{c.subtitle}</p>

        <DoodleCard
          className="mt-8 px-6 py-6 sm:px-8"
          rotate={-0.6}
          seed="about-intro"
          tape
          tone="white"
        >
          <p className="font-read text-[1.05rem] text-ink-soft leading-loose">
            {c.intro}
          </p>
        </DoodleCard>

        <h2 className="mt-12 font-hand text-4xl">{c.howTitle}</h2>
        <ul className="mt-4 grid gap-5 sm:grid-cols-3">
          {HOW.map((h, i) => (
            <li key={h.piece.join("")}>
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

        <AppCard className="mt-12" />

        <div className="mt-12 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <StickyNote className="max-w-md text-xl" rotate={-2} tone="yellow">
            {c.note}
          </StickyNote>
          <div className="flex flex-wrap gap-3">
            <DoodleButton render={<LocalizedLink to="/feedback" />} tone="blue">
              {c.feedback}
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
