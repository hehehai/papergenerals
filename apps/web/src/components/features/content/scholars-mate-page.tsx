/**
 * /checkmates/chess/scholars-mate 学者杀法（四步杀）: the quick mates as
 * replays with their final pictures, how many moves a win can take, and a
 * 「试一试」防守 board where every legal move of Black is answered (good
 * ones with the reason, bad ones with White's reply). Data:
 * src/content/checkmates/scholars-mate.ts; the replays' PGN is read by the
 * live board only (the page never loads chess.js).
 */
import { useIntlayer } from "react-intlayer";
import {
  CHESS_START_FEN,
  DEFEND_PUZZLES,
  defendFigure,
  QUICK_MATES,
  uciMove,
} from "@/content/checkmates/scholars-mate";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland, type DefendGroup } from "./board-island";
import { ContentFigure } from "./content-figure";
import { Paragraphs, Rich } from "./rich-text";
import { H3, PROSE_SM, SUMMARY } from "./typography";

type QuickKey = keyof typeof QUICK_MATES;
/** Which replay goes in which section, after how many paragraphs. */
const REPLAYS: Record<string, { key: QuickKey; after: number }> = {
  what: { key: "scholars", after: 1 },
  "fools-mate": { key: "fools", after: 1 },
  fastest: { key: "three", after: 2 },
};

export function ScholarsMatePage() {
  const c = useIntlayer("checkmates-scholars-mate-page");
  const ui = useIntlayer("content-ui");
  const defendGroups = (i: number): DefendGroup[] =>
    DEFEND_PUZZLES[i]!.groups.map((g) => ({
      moves: g.moves.map(uciMove),
      good: g.good,
      why: c.groups[g.key as keyof typeof c.groups].value,
      ...(g.reply && { reply: uciMove(g.reply) }),
    }));
  const toc = c.sections.map((s) => ({
    id: String(s.id),
    label: s.heading.value,
  }));

  const replay = (key: QuickKey) => {
    const q = QUICK_MATES[key];
    const words = c.replays[key];
    return (
      <div key={key}>
        <h3 className={`mt-10 ${H3}`}>{words.title}</h3>
        <BoardIsland
          alt={c.replayAlt.value}
          caption={
            <span className="font-medium text-ink-soft">
              {q.san
                .map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}.${m}` : m))
                .join(" ")}
            </span>
          }
          fen={CHESS_START_FEN}
          figure="chess-start"
          mode={{ kind: "replay", pgn: q.pgn, labels: q.san }}
          variant="chess"
        />
        <ContentFigure
          alt={words.alt.value}
          caption={words.caption}
          id={q.figure.id}
        />
      </div>
    );
  };

  const defend = (i: number) => {
    const puzzle = DEFEND_PUZZLES[i]!;
    const words = i === 0 ? c.defend.qh5 : c.defend.qf3;
    return (
      <div key={puzzle.id}>
        <h3 className={`mt-10 ${H3}`}>{words.title}</h3>
        <p className={`mt-3 ${PROSE_SM}`}>{words.prompt}</p>
        <BoardIsland
          alt={words.alt.value}
          caption={
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>{c.defend.answerLabel}</summary>
              <p className="mt-1 font-medium">{words.answer}</p>
            </details>
          }
          fen={puzzle.fen}
          figure={defendFigure(puzzle).id}
          mode={{
            kind: "defend",
            groups: defendGroups(i),
            best: uciMove(puzzle.best),
            answer: puzzle.bestSan,
          }}
          variant="chess"
        />
      </div>
    );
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
      figures={[
        ...Object.values(QUICK_MATES).map((q) => q.figure.id),
        ...DEFEND_PUZZLES.map((p) => p.id),
      ]}
      lead={<Rich text={c.lead.value} />}
      path="/checkmates/chess/scholars-mate"
      title={c.title.value}
      toc={toc}
    >
      <NoteBox title={c.facts.title}>
        <dl className="mt-2 grid gap-x-4 gap-y-1.5 sm:grid-cols-[auto_1fr]">
          {c.facts.rows.map((row, i) => (
            <div className="contents" key={i}>
              <dt className="font-semibold text-ink">{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </NoteBox>
      {c.sections.map((s) => {
        const id = String(s.id);
        const place = REPLAYS[id];
        const split = place ? place.after : s.paragraphs.length;
        return (
          <ArticleSection heading={s.heading} id={id} key={id}>
            {id === "defend" ? (
              <>
                <Paragraphs items={s.paragraphs.slice(0, -1)} />
                {defend(0)}
                <Paragraphs items={s.paragraphs.slice(-1)} />
                {defend(1)}
              </>
            ) : (
              <>
                <Paragraphs items={s.paragraphs.slice(0, split)} />
                {place && replay(place.key)}
                <Paragraphs items={s.paragraphs.slice(split)} />
              </>
            )}
          </ArticleSection>
        );
      })}
    </ArticleLayout>
  );
}
