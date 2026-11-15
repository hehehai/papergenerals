/**
 * /openings/chess 国际象棋开局入门: three principles, beginners' mistakes,
 * the Italian Game for White (replay + why each move), Black's answer to
 * 1.e4 and the Fried Liver trap. Lines and pictures:
 * src/content/openings/chess.ts; words: openings-chess.content.ts
 * (docs/内容页开发.md).
 */
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import {
  FRIED_LIVER_LINE,
  ITALIAN_LINE,
  lineMoves,
  OPENING_FIGURES,
} from "@/content/openings/chess";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { Paragraphs, Rich } from "./rich-text";
import { H3, PROSE } from "./typography";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** Where the pictures go: after how many paragraphs of which section. */
const PLACES: Record<string, { after: number; figure: string | "replay" }[]> = {
  principles: [
    { after: 1, figure: "opening-center" },
    { after: 3, figure: "opening-castled" },
  ],
  mistakes: [{ after: 1, figure: "opening-early-queen" }],
  white: [
    { after: 2, figure: "opening-italian" },
    { after: 3, figure: "replay" },
  ],
  black: [{ after: 1, figure: "opening-black-e5" }],
  trap: [
    { after: 1, figure: "opening-two-knights" },
    { after: 2, figure: "opening-fried-liver" },
    { after: 2, figure: "replay" },
  ],
};

export function OpeningsChessPage() {
  const c = useIntlayer("openings-chess-page");
  const ui = useIntlayer("content-ui");
  const figureText = c.figures as unknown as Record<
    string,
    { alt: { value: string }; caption: ReactNode }
  >;
  const toc = c.sections.map((s) => ({
    id: String(s.id),
    label: s.heading.value,
  }));
  const figure = (id: string) => (
    <ContentFigure
      alt={figureText[id]!.alt.value}
      caption={figureText[id]!.caption}
      id={id}
      key={id}
    />
  );
  const replays: Record<string, ReactNode> = {
    white: (
      <BoardIsland
        alt={c.italian.replayAlt.value}
        fen={START}
        figure="chess-start"
        key="replay"
        mode={{
          kind: "replay",
          moves: lineMoves(ITALIAN_LINE),
          labels: ITALIAN_LINE.san,
        }}
        variant="chess"
      />
    ),
    trap: (
      <BoardIsland
        alt={c.trapReplayAlt.value}
        fen={START}
        figure="chess-start"
        key="replay"
        mode={{
          kind: "replay",
          moves: lineMoves(FRIED_LIVER_LINE),
          labels: FRIED_LIVER_LINE.san,
        }}
        variant="chess"
      />
    ),
  };
  /** A section's paragraphs with its pictures and replay board in between. */
  const body = (id: string, paragraphs: readonly { value: string }[]) => {
    const out: ReactNode[] = [];
    let from = 0;
    for (const place of PLACES[id] ?? []) {
      out.push(
        <Paragraphs
          items={paragraphs.slice(from, place.after)}
          key={`p${from}`}
        />,
        place.figure === "replay" ? replays[id] : figure(place.figure)
      );
      from = place.after;
    }
    out.push(<Paragraphs items={paragraphs.slice(from)} key="rest" />);
    return out;
  };
  return (
    <ArticleLayout
      byline="stockfish"
      about={[gameThing("chess")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={OPENING_FIGURES.map((f) => f.id)}
      lead={<Rich text={c.lead.value} />}
      path="/openings/chess"
      title={c.title.value}
      toc={toc}
    >
      {c.sections.map((s) => {
        const id = String(s.id);
        return (
          <ArticleSection heading={s.heading} id={id} key={id}>
            {body(id, s.paragraphs)}
            {id === "white" && (
              <>
                <h3 className={`mt-10 ${H3}`}>{c.italian.movesTitle}</h3>
                <ol className={`mt-2 space-y-3 ${PROSE}`}>
                  {c.italian.moves.map((m, i) => (
                    <li key={i}>
                      <Rich text={m.value} />
                    </li>
                  ))}
                </ol>
              </>
            )}
          </ArticleSection>
        );
      })}
    </ArticleLayout>
  );
}
