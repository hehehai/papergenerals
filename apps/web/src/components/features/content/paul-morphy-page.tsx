/**
 * /players/paul-morphy 保罗·莫菲：现代国际象棋开局法则之父 (project threads/92.md),
 * for children learning chess, parents, and beginners: why a player whose
 * serious career lasted under two years became the father of modern opening
 * principles, his New Orleans childhood and 1858 European tour, three golden
 * opening rules with hand-drawn board diagrams, a full 28-move replay of Louis
 * Paulsen vs. Paul Morphy (1857, 17...Qxf3!!), two Stockfish-verified 「试一试」
 * puzzles, quick answers, and verified sources.
 * Server-rendered (docs/内容页开发.md). Words: paul-morphy.content.ts;
 * data: src/content/players/paul-morphy.ts.
 */
import { useIntlayer } from "react-intlayer";
import {
  MORPHY_PUZZLES,
  MORPHY_SOURCES,
  MORPHY_TIMELINE_IDS,
  OPENING_PRINCIPLES,
  PAULSEN_MORPHY_GAME,
  PAULSEN_QXF3_FIGURE,
  paulsenMorphyMoves,
} from "@/content/players/paul-morphy";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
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

const PATH = "/players/paul-morphy";

export function PaulMorphyPage() {
  const c = useIntlayer("paul-morphy-page");
  const ui = useIntlayer("content-ui");

  const toc = [
    { id: "who-was-morphy", label: c.story.heading.value },
    { id: "opening-principles", label: c.principles.heading.value },
    { id: "paulsen-game", label: c.game.heading.value },
    { id: "try-it", label: c.tryIt.heading.value },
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
        ...OPENING_PRINCIPLES.map((p) => p.figure),
        PAULSEN_QXF3_FIGURE.id,
        ...MORPHY_PUZZLES.map((p) => p.figure),
      ]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.story.heading} id="who-was-morphy">
        <IllustratedIntro
          alt={c.art.ship.value}
          src="/images/content/player-morphy-ship.webp"
          items={c.story.paragraphs}
        />
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th
                  className="w-[14%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.story.columns.year}
                </th>
                <th
                  className="w-[26%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.story.columns.event}
                </th>
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.story.columns.detail}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {MORPHY_TIMELINE_IDS.map((id) => {
                const row = c.story.rows[id]!;
                return (
                  <tr
                    className="border-[rgb(47_43_58/0.15)] border-b last:border-b-0 max-sm:mb-4 max-sm:block max-sm:rounded-2xl max-sm:border-2 max-sm:border-[rgb(47_43_58/0.2)] max-sm:border-dashed max-sm:p-4"
                    key={id}
                  >
                    <td
                      className={`${CELL} font-cute text-crayon-red`}
                      data-label={c.story.columns.year.value}
                    >
                      {row.year.value}
                    </td>
                    <td
                      className={`${CELL} font-medium`}
                      data-label={c.story.columns.event.value}
                    >
                      {row.event.value}
                    </td>
                    <td
                      className={CELL}
                      data-label={c.story.columns.detail.value}
                    >
                      <Rich text={row.detail.value} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <PlayerNote
          title={c.story.laterTitle.value}
          items={c.story.laterNote}
        />
      </ArticleSection>

      <ArticleSection heading={c.principles.heading} id="opening-principles">
        <IllustratedIntro
          alt={c.art.opening.value}
          src="/images/content/player-morphy-opening.webp"
          items={c.principles.intro}
        />
        <div className="mt-6 space-y-8">
          {OPENING_PRINCIPLES.map((rule) => {
            const item = c.principles.items[rule.id]!;
            return (
              <PlayerCard
                key={rule.id}
                card={rule}
                title={item.title.value}
                words={item}
                id={`rule-${rule.id}`}
              >
                <div className="mt-4">
                  <ContentFigure
                    alt={item.alt.value}
                    caption={item.caption.value}
                    id={rule.figure}
                  />
                </div>
              </PlayerCard>
            );
          })}
        </div>
        <NoteBox title={c.principles.operaBoxTitle.value}>
          <p className="mt-2">
            <Rich text={c.principles.operaBoxText.value} />
          </p>
        </NoteBox>
      </ArticleSection>

      <ArticleSection heading={c.game.heading} id="paulsen-game">
        <IllustratedIntro
          alt={c.art.opera.value}
          src="/images/content/player-morphy-opera.webp"
          items={c.game.paragraphs}
        />
        <PlayerReplay
          words={c.game}
          figure={PAULSEN_QXF3_FIGURE.id}
          moves={paulsenMorphyMoves()}
          labels={PAULSEN_MORPHY_GAME.san}
        />
        <Paragraphs items={c.game.after} />
      </ArticleSection>

      <PlayerPuzzles words={c.tryIt} puzzles={MORPHY_PUZZLES} />

      <QuickAnswers items={c.quick} />

      <PlayerSources words={c.sources} sources={MORPHY_SOURCES} />

      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
