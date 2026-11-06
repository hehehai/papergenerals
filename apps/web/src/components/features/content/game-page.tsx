/**
 * A famous game's page (`/games/<variant>/<slug>`, docs/内容页开发.md §6),
 * for chess and xiangqi alike: key facts, a replay board, the story and the
 * game in parts with diagrams, 「试一试」 boards, what to learn, the full
 * move list with its sources, and links to more games. Everything but the
 * boards is server-rendered; the boards start as pictures.
 *
 * One page per game: its route calls `useIntlayer("game-<slug>-page")`
 * (dictionary keys must be literal) and hands the words to `FamousGamePage`.
 * Every game dictionary has the shape of the Opera Game's.
 */
import type { ReactNode } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import {
  LocalizedLink,
  type LocalizedTo,
} from "@/components/i18n/localized-link";
import { FAMOUS_GAMES, gamePath } from "@/content/games";
import {
  gameLabels,
  puzzleAnswer,
  xiangqiGameMoves,
} from "@/content/games/labels";
import type { FamousGame } from "@/content/games/types";
import { toLocale } from "@/lib/i18n";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { MoveList } from "./move-list";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";

const START: Record<FamousGame["variant"], { fen: string; figure: string }> = {
  chess: {
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    figure: "chess-start",
  },
  xiangqi: {
    fen: "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w",
    figure: "xiangqi-start",
  },
};

/** The words of a game page (every `game-<slug>-page` has this shape). */
export type GameWords = ReturnType<typeof useIntlayer<"game-opera-game-page">>;

type Text = { value: string };

function Facts({
  title,
  rows,
}: {
  title: ReactNode;
  rows: readonly { label: Text; value: Text }[];
}) {
  return (
    <NoteBox title={title}>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        {rows.map((row) => (
          <div className="contents" key={row.label.value}>
            <dt className="font-cute text-ink">{row.label.value}</dt>
            <dd>{row.value.value}</dd>
          </div>
        ))}
      </dl>
    </NoteBox>
  );
}

/** Up to three other games: same game first, then the same level. */
export function moreGames(game: FamousGame): FamousGame[] {
  const others = FAMOUS_GAMES.filter((g) => g !== game);
  const score = (g: FamousGame) =>
    (g.variant === game.variant ? 2 : 0) + (g.level === game.level ? 1 : 0);
  return [...others]
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3)
    .sort((a, b) => FAMOUS_GAMES.indexOf(a) - FAMOUS_GAMES.indexOf(b));
}

function MoreGames({ game }: { game: FamousGame }) {
  const hub = useIntlayer("games-page");
  const items = hub.items as unknown as Record<
    string,
    { title: Text; line: Text }
  >;
  return (
    <ArticleSection heading={hub.more.heading} id="more-games">
      <ul className="mt-4 space-y-3 font-read text-[1.05rem] text-ink-soft">
        {moreGames(game).map((g) => (
          <li key={g.slug}>
            <LocalizedLink
              className={LINK_CLASS}
              to={gamePath(g) as LocalizedTo}
            >
              {items[g.slug]!.title.value}
            </LocalizedLink>
            {hub.dash}
            {items[g.slug]!.line.value}
          </li>
        ))}
      </ul>
      <p className="mt-4 font-read text-[1.05rem]">
        <LocalizedLink className={LINK_CLASS} to="/games">
          {hub.more.all}
        </LocalizedLink>
      </p>
    </ArticleSection>
  );
}

export function FamousGamePage({
  game,
  c: words,
}: {
  game: FamousGame;
  /** The game's dictionary (`useIntlayer("game-<slug>-page")`), shaped like GameWords. */
  c: unknown;
}) {
  const c = words as GameWords;
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const path = gamePath(game);
  const labels = gameLabels(game, locale);
  const start = (game.variant === "chess" && game.start) || START[game.variant];
  const figureText = c.figures as unknown as Record<
    string,
    { alt: Text; caption: Text }
  >;
  const puzzleText = c.puzzles as unknown as Record<
    string,
    { title: Text; prompt: Text; alt: Text }
  >;
  const renderPuzzle = (pid: string) => {
    const p = game.puzzles.find((x) => x.id === pid)!;
    const { played, past } = puzzleAnswer(game, p, locale);
    // Past a resignation the board plays on: say where the game stopped.
    const answer = past.length
      ? `${played.join(" ")} ${ui.island.pastEnd.value} ${past.join(" ")}`
      : played.join(" ");
    return (
      <div className="mt-10" id={pid} key={pid}>
        <h3 className="font-cute text-[1.35rem] text-ink">
          {puzzleText[pid]!.title.value}
        </h3>
        <p className="mt-1 font-read text-[1.05rem] text-ink-soft">
          {puzzleText[pid]!.prompt.value}
        </p>
        <BoardIsland
          alt={puzzleText[pid]!.alt.value}
          caption={
            <details className="mt-1 font-read text-[1rem] text-ink-soft">
              <summary className="dd-focus cursor-pointer font-hand text-[1.2rem] text-pencil">
                {ui.island.answer}
              </summary>
              <p className="mt-1 font-medium">{answer}</p>
            </details>
          }
          fen={p.fen}
          figure={pid}
          mode={{ kind: "puzzle", solution: p.solution, answer }}
          variant={game.variant}
        />
      </div>
    );
  };
  const toc = [
    { id: "replay", label: c.replay.heading.value },
    ...c.sections.map((s) => ({ id: String(s.id), label: s.heading.value })),
    { id: "moves", label: ui.moveList.title.value },
  ];
  return (
    <ArticleLayout
      about={[
        gameThing(game.variant === "chess" ? "chess" : "xiangqi"),
        ...game.people.map((p) => ({
          "@type": "Person",
          name: p.name,
          ...(p.sameAs && { sameAs: p.sameAs }),
        })),
      ]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
        { name: ui.crumbs.games.value, path: "/games" },
      ]}
      description={c.meta.description.value}
      figures={game.figures.map((f) => f.id)}
      lead={
        <>
          <p className="font-hand text-[1.6rem] text-pencil leading-snug">
            {c.subtitle}
          </p>
          <p className="mt-3">
            <Rich text={c.lead.value} />
          </p>
          <Facts rows={c.facts.rows} title={c.facts.title} />
        </>
      }
      path={path}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.replay.heading} id="replay">
        <Paragraphs items={[c.replay.intro]} />
        <BoardIsland
          alt={c.replay.alt.value}
          fen={start.fen}
          figure={start.figure}
          mode={
            game.variant === "chess"
              ? { kind: "replay", pgn: game.pgn, labels }
              : { kind: "replay", moves: xiangqiGameMoves(game), labels }
          }
          variant={game.variant}
        />
      </ArticleSection>
      {c.sections.map((s) => {
        const id = String(s.id);
        const place = game.places[id];
        const split = place?.puzzles?.length
          ? (place.puzzlesAfter ?? s.paragraphs.length)
          : s.paragraphs.length;
        return (
          <ArticleSection heading={s.heading} id={id} key={id}>
            <Paragraphs items={s.paragraphs.slice(0, split)} />
            {place?.puzzles?.map((pid) => renderPuzzle(pid))}
            <Paragraphs items={s.paragraphs.slice(split)} />
            {place?.figures?.map((fid) => (
              <ContentFigure
                alt={figureText[fid]!.alt.value}
                caption={figureText[fid]!.caption.value}
                id={fid}
                key={fid}
              />
            ))}
          </ArticleSection>
        );
      })}
      <ArticleSection heading={ui.moveList.title} id="moves">
        <MoveList labels={labels} />
        <p className="mt-4 font-read text-[0.95rem] text-pencil leading-relaxed">
          {c.movesNote}
        </p>
        <h3 className="mt-6 font-cute text-[1.2rem] text-ink">
          {c.sourcesTitle}
        </h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 font-read text-[0.95rem] text-ink-soft">
          {game.sources.map((s) => (
            <li key={s.url}>
              <a
                className={LINK_CLASS}
                href={s.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                {s.name}
              </a>
            </li>
          ))}
        </ul>
      </ArticleSection>
      <MoreGames game={game} />
    </ArticleLayout>
  );
}
