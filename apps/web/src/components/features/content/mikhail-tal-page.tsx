/**
 * /players/mikhail-tal 米哈伊尔·塔尔：「里加魔术师」与弃子攻杀艺术
 * (project threads/93.md), for kids learning chess, parents, and beginners:
 * who Mikhail Tal was, why he was called the Magician from Riga, career
 * milestones (1936–1992, 1960 World Champion at 23, 95-game unbeaten streak),
 * real vs. tactical sacrifices (with Botvinnik–Tal 1960 Game 6 21...Nf4
 * diagram), a 26-move replay of Tal vs. Smyslov (1959 Candidates) with
 * 19.Qxf7!!, two Stockfish-verified 「试一试」 puzzles, two common beginner
 * pitfalls, quick answers, and verified sources.
 * Server-rendered (docs/内容页开发.md). Words: mikhail-tal.content.ts;
 * data: src/content/players/mikhail-tal.ts.
 */
import { useIntlayer } from "react-intlayer";
import {
  BOTVINNIK_TAL_NF4_FIGURE,
  SACRIFICE_ROW_IDS,
  TAL_MILESTONE_IDS,
  TAL_PITFALL_CARDS,
  TAL_PUZZLES,
  TAL_SMYSLOV_GAME,
  TAL_SMYSLOV_QXF7_FIGURE,
  TAL_SOURCES,
  talSmyslovMoves,
} from "@/content/players/mikhail-tal";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "./article-layout";
import {
  CELL,
  IllustratedIntro,
  PlayerCard,
  PlayerNote,
  PlayerReplay,
  PlayerPuzzles,
  PlayerSources,
} from "./player-sections";
import { ContentFigure } from "./content-figure";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { Paragraphs, Rich } from "./rich-text";
import { H4, PROSE_SM } from "./typography";

const PATH = "/players/mikhail-tal";

export function MikhailTalPage() {
  const c = useIntlayer("mikhail-tal-page");
  const ui = useIntlayer("content-ui");

  const toc = [
    { id: "who-was-tal", label: c.story.heading.value },
    { id: "why-sacrifices", label: c.sacrifices.heading.value },
    { id: "famous-game", label: c.game.heading.value },
    { id: "try-it", label: c.tryIt.heading.value },
    { id: "pitfalls", label: c.pitfalls.heading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "sources", label: c.sources.heading.value },
    { id: "next", label: c.next.heading.value },
  ];

  return (
    <ArticleLayout
      about={[gameThing("chess")]}
      byline="historyStockfish"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={[
        BOTVINNIK_TAL_NF4_FIGURE.id,
        TAL_SMYSLOV_QXF7_FIGURE.id,
        ...TAL_PUZZLES.map((p) => p.figure),
      ]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.story.heading} id="who-was-tal">
        <IllustratedIntro
          alt={c.art.hat.value}
          src="/images/content/player-tal-hat.webp"
          items={c.story.paragraphs}
        />
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th
                  className="w-[16%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.story.columns.year}
                </th>
                <th
                  className="w-[30%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.story.columns.event}
                </th>
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.story.columns.note}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {TAL_MILESTONE_IDS.map((id) => {
                const row = c.story.rows[id]!;
                return (
                  <tr
                    className="border-[rgb(47_43_58/0.16)] border-b max-sm:block max-sm:py-3"
                    key={id}
                  >
                    <td
                      className={CELL}
                      data-label={c.story.columns.year.value}
                    >
                      <strong>{row.year.value}</strong>
                    </td>
                    <td
                      className={CELL}
                      data-label={c.story.columns.event.value}
                    >
                      {row.event.value}
                    </td>
                    <td
                      className={CELL}
                      data-label={c.story.columns.note.value}
                    >
                      <Rich text={row.note.value} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <PlayerNote
          title={c.story.quoteTitle.value}
          items={c.story.quoteNote}
        />
      </ArticleSection>

      <ArticleSection heading={c.sacrifices.heading} id="why-sacrifices">
        <IllustratedIntro
          alt={c.art.forest.value}
          src="/images/content/player-tal-forest.webp"
          items={c.sacrifices.paragraphs}
        />
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th
                  className="w-[18%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.sacrifices.columns.aspect}
                </th>
                <th
                  className="w-[41%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.sacrifices.columns.tactical}
                </th>
                <th
                  className="w-[41%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.sacrifices.columns.real}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {SACRIFICE_ROW_IDS.map((id) => {
                const row = c.sacrifices.rows[id]!;
                return (
                  <tr
                    className="border-[rgb(47_43_58/0.16)] border-b max-sm:block max-sm:py-3"
                    key={id}
                  >
                    <td
                      className={CELL}
                      data-label={c.sacrifices.columns.aspect.value}
                    >
                      <strong>{row.aspect.value}</strong>
                    </td>
                    <td
                      className={CELL}
                      data-label={c.sacrifices.columns.tactical.value}
                    >
                      <Rich text={row.tactical.value} />
                    </td>
                    <td
                      className={CELL}
                      data-label={c.sacrifices.columns.real.value}
                    >
                      <Rich text={row.real.value} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ContentFigure
          alt={c.sacrifices.figureAlt.value}
          caption={c.sacrifices.figureCaption.value}
          id={BOTVINNIK_TAL_NF4_FIGURE.id}
        />
        <Paragraphs items={[c.sacrifices.after]} />
      </ArticleSection>

      <ArticleSection heading={c.game.heading} id="famous-game">
        <Paragraphs items={c.game.paragraphs} />
        <PlayerReplay
          words={c.game}
          figure={TAL_SMYSLOV_QXF7_FIGURE.id}
          moves={talSmyslovMoves()}
          labels={TAL_SMYSLOV_GAME.san}
        />
        <Paragraphs items={[c.game.after]} />
      </ArticleSection>

      <PlayerPuzzles words={c.tryIt} puzzles={TAL_PUZZLES} />

      <ArticleSection heading={c.pitfalls.heading} id="pitfalls">
        <IllustratedIntro
          alt={c.art.scale.value}
          src="/images/content/player-tal-scale.webp"
          items={[c.pitfalls.intro]}
        />
        <div className="content-wide mt-6 grid gap-5 sm:grid-cols-2">
          {TAL_PITFALL_CARDS.map((card) => {
            const item = c.pitfalls.items[card.id]!;
            return (
              <PlayerCard
                key={card.id}
                card={card}
                title={item.title.value}
                words={item}
              />
            );
          })}
        </div>
      </ArticleSection>

      <QuickAnswers items={c.quick} />

      <PlayerSources words={c.sources} sources={TAL_SOURCES} />

      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
