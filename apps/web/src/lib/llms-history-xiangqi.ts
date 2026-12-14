import { getIntlayer } from "intlayer";
import { type AppLocale } from "@/lib/i18n";
import { TIMELINE } from "@/content/history-xiangqi";
import { quickText } from "./llms-quick";
import { HEAD } from "./llms-words";
import { plain, paras, section, prose, heading, link } from "./llms-format";

const PATH = "/history-of-xiangqi";

export function historyXiangqiLinks(locale: AppLocale): string[] {
  const t = getIntlayer("history-xiangqi-page", locale);
  return [link(t, PATH, locale)];
}

export function historyXiangqiFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("history-xiangqi-page", locale);
  const items = t.timeline.items as unknown as Record<
    string,
    { when: unknown; title: unknown; text: unknown }
  >;
  return [
    ...heading(t, PATH, locale),
    ...section(t.timeline.heading, [
      ...TIMELINE.map((stop) => {
        const w = items[stop.id]!;
        return `- ${w.when}${colon}${w.title}. ${plain(w.text)}`;
      }),
      "",
    ]),
    ...prose(t.name),
    ...prose(t.early),
    ...prose(t.tang),
    ...prose(t.song),
    ...prose(t.books),
    ...prose(t.river),
    ...prose(t.related),
    ...prose(t.modern),
    ...section(
      t.fun.heading,
      t.fun.items.flatMap((i) => [`**${i.title}** ${plain(i.text)}`, ""])
    ),
    ...section(t.puzzle.heading, paras([t.puzzle.intro, t.puzzle.hint])),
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
