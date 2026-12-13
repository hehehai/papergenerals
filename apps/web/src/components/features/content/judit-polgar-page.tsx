/**
 * /players/judit-polgar 朱迪特·波尔加与传奇女子国际象棋手 (project threads/91.md),
 * for young learners, parents, and chess beginners: why Judit Polgár is widely
 * regarded as the strongest female chess player in history (2735 peak, World
 * No. 8, beating 11 world champions including Kasparov and Carlsen), the Polgár
 * sisters' home-education story and breaking Fischer's youngest-GM record at
 * 15, a full 42-move replay of Polgár vs. Kasparov (Moscow 2002), two
 * Stockfish-verified 「试一试」 puzzles from Polgár's tournament games, an
 * overview table of six legendary Women's World Champions (Menchik to Ju
 * Wenjun), three takeaways for young players, quick answers, and sources.
 * Server-rendered (docs/内容页开发.md). Words: judit-polgar.content.ts;
 * data: src/content/players/judit-polgar.ts.
 */
import { useIntlayer } from "react-intlayer";
import {
  CHAMPION_IDS,
  LESSON_CARDS,
  POLGAR_KASPAROV_FIGURE,
  POLGAR_KASPAROV_GAME,
  POLGAR_PUZZLES,
  POLGAR_SOURCES,
  polgarKasparovMoves,
} from "@/content/players/judit-polgar";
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
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { Paragraphs, Rich } from "./rich-text";
import { H4, PROSE_SM } from "./typography";

const PATH = "/players/judit-polgar";

export function JuditPolgarPage() {
  const c = useIntlayer("judit-polgar-page");
  const ui = useIntlayer("content-ui");

  const toc = [
    { id: "why-strongest", label: c.whyStrongest.heading.value },
    { id: "family-and-gm", label: c.family.heading.value },
    { id: "kasparov-game", label: c.game.heading.value },
    { id: "try-it", label: c.tryIt.heading.value },
    { id: "champions", label: c.champions.heading.value },
    { id: "lessons", label: c.lessons.heading.value },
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
        POLGAR_KASPAROV_FIGURE.id,
        ...POLGAR_PUZZLES.map((p) => p.figure),
      ]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.whyStrongest.heading} id="why-strongest">
        <IllustratedIntro
          alt={c.art.queen.value}
          src="/images/content/player-polgar-queen.webp"
          items={c.whyStrongest.paragraphs}
        />
      </ArticleSection>

      <ArticleSection heading={c.family.heading} id="family-and-gm">
        <IllustratedIntro
          alt={c.art.desk.value}
          src="/images/content/player-polgar-desk.webp"
          items={c.family.paragraphs}
        />
        <PlayerNote
          title={c.family.championsNoteTitle.value}
          items={c.family.championsNote}
        />
      </ArticleSection>

      <ArticleSection heading={c.game.heading} id="kasparov-game">
        <Paragraphs items={c.game.paragraphs} />
        <PlayerReplay
          words={c.game}
          figure={POLGAR_KASPAROV_FIGURE.id}
          moves={polgarKasparovMoves()}
          labels={POLGAR_KASPAROV_GAME.san}
        />
        <Paragraphs items={[c.game.after]} />
      </ArticleSection>

      <PlayerPuzzles words={c.tryIt} puzzles={POLGAR_PUZZLES} />

      <ArticleSection heading={c.champions.heading} id="champions">
        <IllustratedIntro
          alt={c.art.crowns.value}
          src="/images/content/player-polgar-crowns.webp"
          items={[c.champions.intro]}
        />
        {/* Phones: each row becomes a card with column labels via data-label. */}
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th
                  className="w-[24%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.champions.columns.name}
                </th>
                <th
                  className="w-[22%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.champions.columns.years}
                </th>
                <th
                  className="w-[14%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.champions.columns.titles}
                </th>
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.champions.columns.highlight}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {CHAMPION_IDS.map((id) => {
                const row = c.champions.rows[id]!;
                return (
                  <tr
                    className="border-[rgb(47_43_58/0.16)] border-b max-sm:mb-3 max-sm:block max-sm:rounded-2xl max-sm:border max-sm:bg-white/70 max-sm:p-3"
                    key={id}
                  >
                    <th
                      className={`${CELL} text-left font-bold`}
                      data-label={c.champions.columns.name.value}
                      scope="row"
                    >
                      {row.name.value}
                    </th>
                    <td
                      className={CELL}
                      data-label={c.champions.columns.years.value}
                    >
                      {row.years.value}
                    </td>
                    <td
                      className={`${CELL} font-cute text-crayon-red`}
                      data-label={c.champions.columns.titles.value}
                    >
                      {row.titles.value}
                    </td>
                    <td
                      className={CELL}
                      data-label={c.champions.columns.highlight.value}
                    >
                      <Rich text={row.highlight.value} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <PlayerNote
          title={c.champions.noteTitle.value}
          items={c.champions.note}
        />
      </ArticleSection>

      <ArticleSection heading={c.lessons.heading} id="lessons">
        <Paragraphs items={[c.lessons.intro]} />
        <div className="content-wide mt-6 grid gap-5 sm:grid-cols-3">
          {LESSON_CARDS.map((card) => {
            const item = c.lessons.items[card.id]!;
            return (
              <PlayerCard
                key={card.id}
                card={card}
                title={item.title.value}
                words={item}
                compact
              />
            );
          })}
        </div>
      </ArticleSection>

      <QuickAnswers items={c.quick} />

      <PlayerSources words={c.sources} sources={POLGAR_SOURCES} />

      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
