/**
 * /players/chess-prodigies 国际象棋神童与最年轻特级大师 (project threads/73.md),
 * for 8–15 year olds and the parents reading with them: what a GM is, how the
 * youngest-GM record fell, Gukesh becoming the youngest World Champion at 18,
 * six prodigies' childhood stories (piece-icon cards, no portraits/photos),
 * a 29-move replay of 13-year-old Magnus Carlsen vs. Sipke Ernst (2004), two
 * Stockfish-verified 「试一试」 checkmates (Carlsen at 13 & Judit Polgár at 10),
 * practical parent advice, quick answers, and verified sources.
 * Server-rendered (docs/内容页开发.md). Words: chess-prodigies.content.ts;
 * data: src/content/players/chess-prodigies.ts.
 */
import { useIntlayer } from "react-intlayer";
import {
  CARLSEN_ERNST_GAME,
  CARLSEN_NG6_FIGURE,
  carlsenErnstMoves,
  GM_RECORD_IDS,
  PRODIGY_CARDS,
  PRODIGY_PUZZLES,
  PRODIGY_SOURCES,
} from "@/content/players/chess-prodigies";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "./article-layout";
import {
  PlayerCard,
  PlayerNote,
  PlayerReplay,
  PlayerPuzzles,
  PlayerSources,
} from "./player-sections";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { Paragraphs, Rich } from "./rich-text";
import { PlayerTable } from "./player-table";

const PATH = "/players/chess-prodigies";

export function ChessProdigiesPage() {
  const c = useIntlayer("chess-prodigies-page");
  const ui = useIntlayer("content-ui");

  const toc = [
    { id: "what-is-gm", label: c.whatIsGm.heading.value },
    { id: "records", label: c.records.heading.value },
    { id: "youngest-champion", label: c.champion.heading.value },
    { id: "stories", label: c.stories.heading.value },
    { id: "prodigy-game", label: c.game.heading.value },
    { id: "try-it", label: c.tryIt.heading.value },
    { id: "for-parents", label: c.parents.heading.value },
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
      figures={[CARLSEN_NG6_FIGURE.id, ...PRODIGY_PUZZLES.map((p) => p.figure)]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.whatIsGm.heading} id="what-is-gm">
        <Paragraphs items={c.whatIsGm.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.records.heading} id="records">
        <Paragraphs items={[c.records.intro]} />
        <PlayerTable
          words={c.records}
          ids={GM_RECORD_IDS}
          rowClassName="border-[rgb(47_43_58/0.2)] border-b border-dashed align-top max-sm:block max-sm:py-3"
          columns={[
            { key: "year", width: "w-[10%]", header: "year" },
            {
              key: "player",
              width: "w-[26%]",
              className: "font-medium text-ink",
            },
            { key: "age", width: "w-[24%]" },
            { key: "note" },
          ]}
        />
        <PlayerNote title={c.records.afterTitle} items={c.records.afterNote} />
      </ArticleSection>

      <ArticleSection heading={c.champion.heading} id="youngest-champion">
        <Paragraphs items={c.champion.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.stories.heading} id="stories">
        <Paragraphs items={[c.stories.intro]} />
        <div className="content-wide mt-6 grid gap-5 sm:grid-cols-2">
          {PRODIGY_CARDS.map((card) => {
            const item = c.stories.items[card.id]!;
            return (
              <PlayerCard
                key={card.id}
                card={card}
                title={item.name.value}
                words={item}
              />
            );
          })}
        </div>
      </ArticleSection>

      <ArticleSection heading={c.game.heading} id="prodigy-game">
        <Paragraphs items={c.game.paragraphs} />
        <PlayerReplay
          words={c.game}
          figure={CARLSEN_NG6_FIGURE.id}
          moves={carlsenErnstMoves()}
          labels={CARLSEN_ERNST_GAME.san}
        />
        <Paragraphs items={[c.game.after]} />
      </ArticleSection>

      <PlayerPuzzles words={c.tryIt} puzzles={PRODIGY_PUZZLES} />

      <ArticleSection heading={c.parents.heading} id="for-parents">
        <Paragraphs items={c.parents.paragraphs} />
      </ArticleSection>

      <QuickAnswers items={c.quick} />

      <PlayerSources words={c.sources} sources={PRODIGY_SOURCES} />

      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
