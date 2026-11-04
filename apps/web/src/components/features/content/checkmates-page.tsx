/**
 * /checkmates/xiangqi 象棋基本杀法: ten patterns, each with its picture (the
 * puzzle's mate in a mirror), a few sentences, a common mistake and a
 * 「试一试」 board (the puzzle; its answer is also in the page, folded).
 * Positions: src/content/checkmates/xiangqi.ts (docs/内容页开发.md).
 */
import { boardFromFen, notation, wxfNotation } from "@papergenerals/game";
import { useIntlayer, useLocale } from "react-intlayer";
import { XIANGQI_MATES } from "@/content/checkmates/xiangqi";
import { gameThing } from "@/lib/json-ld";
import { toLocale } from "@/lib/i18n";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { Paragraphs, Rich } from "./rich-text";

/** The answer of a pattern's puzzle as the page's language writes it. */
function answerOf(fen: string, locale: "zh" | "en", index: number) {
  const m = XIANGQI_MATES[index]!;
  const { board } = boardFromFen(fen);
  return locale === "en"
    ? wxfNotation(board, m.solution)
    : notation(board, m.solution);
}

export function CheckmatesXiangqiPage() {
  const c = useIntlayer("checkmates-xiangqi-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const patterns = XIANGQI_MATES.map((m, i) => ({
    mate: m,
    text: c.patterns[i]!,
  }));
  const toc = [
    { id: "basics", label: c.intro.heading.value },
    ...patterns.map(({ mate, text }) => ({
      id: mate.id,
      label: text.name.value,
    })),
    { id: "spot", label: c.spot.heading.value },
    { id: "next", label: c.next.heading.value },
  ];
  return (
    <ArticleLayout
      about={[gameThing("xiangqi")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={XIANGQI_MATES.map((m) => m.id)}
      lead={<Rich text={c.lead.value} />}
      path="/checkmates/xiangqi"
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.intro.heading} id="basics">
        <Paragraphs items={c.intro.paragraphs} />
      </ArticleSection>
      {patterns.map(({ mate, text }, i) => {
        const answer = answerOf(mate.fen, locale, i);
        return (
          <ArticleSection
            heading={
              <>
                <span className="mr-2 text-crayon-red">{i + 1}.</span>
                {text.name}
                <span className="ml-3 font-hand text-[0.6em] text-pencil">
                  {text.other}
                </span>
              </>
            }
            id={mate.id}
            key={mate.id}
          >
            <ContentFigure
              alt={text.figureAlt.value}
              caption={text.name}
              id={mate.id}
            />
            <Paragraphs items={text.paragraphs} />
            <NoteBox title={c.mistakeLabel} tone="blue">
              <p className="mt-1">
                <Rich text={text.mistake.value} />
              </p>
            </NoteBox>
            <h3 className="mt-8 font-cute text-[1.35rem] text-ink">
              {c.tryLabel} · {c.prompt}
            </h3>
            <BoardIsland
              alt={text.tryAlt.value}
              caption={
                <details className="mt-1 font-read text-[1rem] text-ink-soft">
                  <summary className="dd-focus cursor-pointer font-hand text-[1.2rem] text-pencil">
                    {c.hintLabel} / {c.answerLabel}
                  </summary>
                  <p className="mt-1">
                    {c.hintLabel}
                    {ui.colon}
                    {text.tryHint}
                  </p>
                  <p>
                    {c.answerLabel}
                    {ui.colon}
                    <strong>{answer}</strong>
                  </p>
                </details>
              }
              fen={mate.fen}
              figure={`${mate.id}-try`}
              mode={{ kind: "puzzle", solution: [mate.solution], answer }}
              variant="xiangqi"
            />
          </ArticleSection>
        );
      })}
      <ArticleSection heading={c.spot.heading} id="spot">
        <Paragraphs items={c.spot.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
