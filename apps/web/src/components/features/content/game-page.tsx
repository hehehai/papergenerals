/**
 * A famous game's page (/games/chess/opera-game; the template for the
 * next ones, docs/内容页开发.md): key facts, a replay board, the story and
 * the game in three parts with diagrams, 「试一试」 boards, what to learn,
 * and the full move list with its sources. Everything but the boards is
 * server-rendered; the boards start as pictures.
 */
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import { OPERA_GAME } from "@/content/games/chess/opera-game";
import type { FamousGame } from "@/content/games/types";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { MoveList } from "./move-list";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";

const CHESS_START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/**
 * Where the diagrams and puzzles go: in which section, puzzles after its
 * first `puzzlesAfter` paragraphs (before the text gives the answer away),
 * diagrams at its end.
 */
const PLACES: Record<
  string,
  { figures: string[]; puzzles: string[]; puzzlesAfter?: number }
> = {
  middle: { figures: ["opera-game-qb3", "opera-game-castled"], puzzles: [] },
  finish: {
    figures: ["opera-game-final"],
    puzzles: ["opera-game-queen", "opera-game-mate"],
    puzzlesAfter: 1,
  },
};

function Facts({
  title,
  rows,
}: {
  title: ReactNode;
  rows: readonly { label: { value: string }; value: { value: string } }[];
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

export function OperaGamePage() {
  const c = useIntlayer("game-opera-game-page");
  const ui = useIntlayer("content-ui");
  const game: FamousGame = OPERA_GAME;
  const path = `/games/${game.variant}/${game.slug}`;
  const puzzle = (id: string) => game.puzzles.find((p) => p.id === id)!;
  const figureText = c.figures as unknown as Record<
    string,
    { alt: { value: string }; caption: { value: string } }
  >;
  const puzzleText = c.puzzles as unknown as Record<
    string,
    {
      title: { value: string };
      prompt: { value: string };
      alt: { value: string };
    }
  >;
  const renderPuzzle = (pid: string) => {
    const p = puzzle(pid);
    const san = game.san.slice(p.ply, p.ply + p.solution.length);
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
              <p className="mt-1 font-medium">{san.join(" ")}</p>
            </details>
          }
          fen={p.fen}
          figure={pid}
          mode={{
            kind: "puzzle",
            solution: p.solution,
            answer: san.join(" "),
          }}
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
        gameThing("chess"),
        {
          "@type": "Person",
          name: "Paul Morphy",
          sameAs: "https://en.wikipedia.org/wiki/Paul_Morphy",
        },
      ]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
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
          fen={CHESS_START}
          figure="chess-start"
          mode={{ kind: "replay", pgn: game.pgn, labels: game.san }}
          variant={game.variant}
        />
      </ArticleSection>
      {c.sections.map((s) => {
        const id = String(s.id);
        const place = PLACES[id];
        return (
          <ArticleSection heading={s.heading} id={id} key={id}>
            <Paragraphs
              items={s.paragraphs.slice(0, place?.puzzlesAfter ?? undefined)}
            />
            {place?.puzzles.map((pid) => renderPuzzle(pid))}
            {place?.puzzlesAfter !== undefined && (
              <Paragraphs items={s.paragraphs.slice(place.puzzlesAfter)} />
            )}
            {place?.figures.map((fid) => (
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
        <MoveList labels={game.san} />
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
    </ArticleLayout>
  );
}
