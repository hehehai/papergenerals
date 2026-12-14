import { site } from "@papergenerals/common";
import { PAPERS, pdfPath, PRINTABLES } from "@/content/printables";
import { quickText } from "./llms-quick";
import { type Texts } from "./llms-words";
import { plain, paras, section, prose, heading } from "./llms-format";

export function families(t: Texts): string[] {
  const { locale, h } = t;
  const colon = h.colon;
  const k = t.kids;
  const p = t.parents;
  const l = t.lunar;
  const pr = t.printables;
  const shown = PRINTABLES.filter((x) => !x.lang || x.lang === locale);
  return [
    ...heading(k, "/xiangqi-for-kids", locale),
    ...prose(k.age),
    ...section(k.order.heading, [
      ...paras([k.order.intro]),
      ...k.order.steps.map((x, i) => `${i + 1}. ${plain(x)}`),
      "",
      ...paras([k.order.after]),
    ]),
    ...section(k.puzzle.heading, paras([k.puzzle.intro, k.puzzle.more])),
    ...k.sections.flatMap(prose),
    ...section(
      k.trouble.heading,
      k.trouble.items.flatMap((x) => [`- ${x.problem}${colon}${plain(x.fix)}`])
    ),
    "",
    ...quickText(h.quick, k.quick),
    ...prose(k.next),
    ...heading(p, "/for-parents", locale),
    ...p.sections.flatMap(prose),
    ...section(p.safety.heading, [
      ...paras([p.safety.intro]),
      ...p.safety.items.map((x) => `- ${x.title}${colon}${plain(x.text)}`),
      "",
    ]),
    ...section(p.parentsCan.heading, [
      ...p.parentsCan.items.map((x) => `- ${plain(x)}`),
      "",
    ]),
    ...prose(p.contact),
    ...heading(l, "/lunar-new-year", locale),
    ...prose(l.when),
    ...l.activities.items.flatMap((x) => section(x.title, paras(x.paragraphs))),
    ...section(l.classroom.heading, [
      ...paras([l.classroom.intro]),
      `${l.classroom.prep.title}${colon}`,
      ...l.classroom.prep.items.map((x) => `- ${plain(x)}`),
      "",
      ...l.classroom.steps.map(
        (x) => `- ${x.time} · ${x.title}${colon}${plain(x.text)}`
      ),
      "",
      ...paras([l.classroom.tips]),
    ]),
    ...heading(pr, "/printables", locale),
    ...section(h.files, [
      ...shown.map((x) => {
        const w =
          pr.items[
            (x.lang ? x.id.slice(0, -3) : x.id) as keyof typeof pr.items
          ];
        const files = PAPERS.map(
          (paper) => `${paper.toUpperCase()} ${site.url}${pdfPath(x.id, paper)}`
        ).join(" · ");
        return `- ${w.name}${colon}${plain(w.text)} (${files})`;
      }),
      "",
    ]),
    ...pr.sections.flatMap(prose),
    // 每日一题: how it works (the puzzles change every day: not listed).
    ...heading(t.puzzles, "/puzzles", locale),
    ...section(t.puzzles.toc.how, paras(t.puzzles.sections.how)),
    ...section(t.puzzles.toc.levels, paras(t.puzzles.sections.levels)),
    ...section(t.puzzles.toc.sources, paras(t.puzzles.sections.sources)),
    ...section(t.puzzles.toc.record, paras(t.puzzles.sections.record)),
    ...section(t.puzzles.toc.parents, paras(t.puzzles.sections.parents)),
    ...section(t.puzzles.toc.embed, paras(t.puzzles.sections.embed)),
  ];
}
