import { getIntlayer } from "intlayer";
import { type AppLocale } from "@/lib/i18n";
import { MASTER_CARDS } from "@/content/xiangqi-masters";
import { quickText } from "./llms-quick";
import { HEAD } from "./llms-words";
import { plain, paras, section, prose, heading, link } from "./llms-format";

const PATH = "/players/xiangqi-masters";

export function playersXiangqiLinks(locale: AppLocale): string[] {
  const t = getIntlayer("xiangqi-masters-page", locale);
  return [link(t, PATH, locale)];
}

export function playersXiangqiFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("xiangqi-masters-page", locale);
  const items = t.roster.items as unknown as Record<
    string,
    { tag: unknown; name: unknown; blurb: unknown }
  >;
  return [
    ...heading(t, PATH, locale),
    ...section(t.roster.heading, [
      ...MASTER_CARDS.map((card) => {
        const w = items[card.id]!;
        return `- ${w.name} (${w.tag})${colon}${plain(w.blurb)}`;
      }),
      "",
    ]),
    ...prose(t.grandmaster),
    ...prose(t.yang),
    ...prose(t.hu),
    ...prose(t.lu),
    ...prose(t.xu),
    ...prose(t.tang),
    ...prose(t.wang),
    ...prose(t.world2025),
    ...section(t.game.heading, [
      ...paras([t.game.intro]),
      ...t.game.highlights.map((h) => `- ${plain(h)}`),
      "",
    ]),
    ...section(
      t.puzzles.heading,
      paras([t.puzzles.intro, t.puzzles.p1.prompt, t.puzzles.p2.prompt])
    ),
    ...quickText(HEAD[locale].quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...t.sources.groups.flatMap((g) => [
        `**${g.title}**`,
        "",
        ...g.items.map((i) => `- ${i}`),
        "",
      ]),
    ]),
    ...prose(t.next),
  ];
}
