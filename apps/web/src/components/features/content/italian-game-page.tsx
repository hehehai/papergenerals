/**
 * /openings/chess/italian-game 意大利开局 (第五批, project threads/63.md):
 * the dictionary's sections in order, with the blocks the data puts
 * between their paragraphs (src/content/openings/italian-game.ts:
 * diagrams, replays, two 「试一试」防守 boards and a lichess puzzle);
 * 「快问快答」 just before 「接下来」.
 * Words: italian-game.content.ts (docs/内容页开发.md).
 */
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import { cmv } from "@/content/coords";
import {
  ITALIAN_BLOCKS,
  ITALIAN_DEFENDS,
  ITALIAN_FIGURE_IDS,
  ITALIAN_PUZZLE,
  ITALIAN_REPLAYS,
  type ItalianBlock,
  italianDefendFigure,
} from "@/content/openings/italian-game";
import { gameThing } from "@/lib/json-ld";
import { cn } from "@/lib/utils";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland, type DefendGroup } from "./board-island";
import { ContentFigure } from "./content-figure";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { H3, META, PROSE, PROSE_SM, SUMMARY } from "./typography";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** A translated text (an intlayer node). */
type T = { value: string };

/** The dictionary (italian-game.content.ts), as the page reads it. */
interface Words {
  meta: { description: T };
  title: T;
  lead: T;
  crumb: T;
  facts: { title: T; items: readonly T[] };
  sections: readonly {
    id: string;
    heading: T;
    paragraphs: readonly T[];
  }[];
  figures: Record<string, { alt: T; caption: T }>;
  replays: Record<string, { title: T; alt: T; caption: T }>;
  defends: Record<
    string,
    { title: T; prompt: T; alt: T; answer: T; groups: Record<string, T> }
  >;
  puzzle: { title: T; intro: T; alt: T; hint: T };
  labels: { hint: T; answer: T; source: T; answerLabel: T };
  quick: readonly { q: T; a: T }[];
}

/** A section's id as a plain string (the dictionary may hand out nodes). */
const idOf = (id: unknown): string =>
  typeof id === "string"
    ? id
    : String((id as { value?: string } | null)?.value ?? id);

function Figures({ ids, w }: { ids: string[]; w: Words }) {
  return (
    <div
      className={cn(
        ids.length > 1 && "content-wide mt-2 grid gap-x-8 sm:grid-cols-2"
      )}
    >
      {ids.map((id) => (
        <ContentFigure
          alt={w.figures[id]!.alt.value}
          caption={<Rich text={w.figures[id]!.caption.value} />}
          id={id}
          key={id}
        />
      ))}
    </div>
  );
}

function Replay({ id, w }: { id: string; w: Words }) {
  const line = ITALIAN_REPLAYS[id]!;
  const words = w.replays[id]!;
  return (
    <div>
      <h3 className={`mt-10 ${H3}`}>{words.title.value}</h3>
      <BoardIsland
        alt={words.alt.value}
        caption={
          <span className={PROSE_SM}>
            <Rich text={words.caption.value} />
          </span>
        }
        fen={START}
        figure="chess-start"
        mode={{
          kind: "replay",
          moves: line.uci.split(" ").map(cmv),
          labels: line.san,
        }}
        variant="chess"
      />
    </div>
  );
}

function Defend({ id, w }: { id: string; w: Words }) {
  const p = ITALIAN_DEFENDS.find((x) => x.id === id)!;
  const words = w.defends[id]!;
  const groups: DefendGroup[] = p.groups.map((g) => ({
    moves: g.moves.map(cmv),
    good: g.good,
    why: words.groups[g.key]!.value,
    ...(g.reply && { reply: cmv(g.reply) }),
  }));
  return (
    <div className="scroll-mt-20" id={id}>
      <h3 className={`mt-10 ${H3}`}>{words.title.value}</h3>
      <p className={`mt-3 ${PROSE}`}>
        <Rich text={words.prompt.value} />
      </p>
      <BoardIsland
        alt={words.alt.value}
        caption={
          <details className={`mt-1 ${PROSE_SM}`}>
            <summary className={SUMMARY}>{w.labels.answerLabel.value}</summary>
            <p className="mt-1">
              <Rich text={words.answer.value} />
            </p>
          </details>
        }
        fen={p.fen}
        figure={italianDefendFigure(p).id}
        mode={{
          kind: "defend",
          groups,
          best: cmv(p.best),
          answer: p.bestSan,
        }}
        variant="chess"
      />
    </div>
  );
}

/** The lichess puzzle (CC0): mate in two through f7. */
function Puzzle({ w }: { w: Words }) {
  const ui = useIntlayer("content-ui");
  const p = ITALIAN_PUZZLE;
  return (
    <div className="scroll-mt-20" id={p.id}>
      <h3 className={`mt-10 ${H3}`}>{w.puzzle.title.value}</h3>
      <p className={`mt-3 ${PROSE}`}>
        <Rich text={w.puzzle.intro.value} />
      </p>
      <BoardIsland
        alt={w.puzzle.alt.value}
        caption={
          <>
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {w.labels.hint.value} / {w.labels.answer.value}
              </summary>
              <p className="mt-1">
                {w.labels.hint.value}
                {ui.colon}
                <Rich text={w.puzzle.hint.value} />
              </p>
              <p>
                {w.labels.answer.value}
                {ui.colon}
                <strong>{p.answer}</strong>
              </p>
            </details>
            <p className={`mt-1 ${META}`}>
              <a
                className={LINK_CLASS}
                href={`https://lichess.org/training/${p.ref}`}
                rel="noopener noreferrer"
                target="_blank"
              >
                {w.labels.source.value} #{p.ref}
              </a>
            </p>
          </>
        }
        fen={p.fen}
        figure={p.id}
        mode={{
          kind: "puzzle",
          solution: p.solution,
          answer: p.answer,
          goal: p.goal,
        }}
        variant="chess"
      />
    </div>
  );
}

function Block({ block, w }: { block: ItalianBlock; w: Words }): ReactNode {
  switch (block.kind) {
    case "figures":
      return <Figures ids={block.ids} w={w} />;
    case "replay":
      return <Replay id={block.id} w={w} />;
    case "defend":
      return <Defend id={block.id} w={w} />;
    case "puzzle":
      return <Puzzle w={w} />;
    case "facts":
      return (
        <NoteBox title={w.facts.title.value}>
          <ul className="mt-2 list-disc space-y-1.5 pl-6">
            {w.facts.items.map((item) => (
              <li key={item.value}>
                <Rich text={item.value} />
              </li>
            ))}
          </ul>
        </NoteBox>
      );
  }
}

export function ItalianGamePage() {
  const c = useIntlayer("italian-game-page");
  const ui = useIntlayer("content-ui");
  const w = c as unknown as Words;
  const sections = w.sections;
  const next = sections.find((s) => idOf(s.id) === "next");
  const body = sections.filter((s) => idOf(s.id) !== "next");
  const toc = [
    ...body.map((s) => ({ id: idOf(s.id), label: s.heading.value })),
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    ...(next ? [{ id: idOf(next.id), label: next.heading.value }] : []),
  ];
  /** A section's paragraphs with its blocks in between. */
  const section = (s: (typeof sections)[number]) => {
    const out: ReactNode[] = [];
    let from = 0;
    (ITALIAN_BLOCKS[idOf(s.id)] ?? []).forEach(({ at, block }, i) => {
      if (at > from) {
        out.push(
          <Paragraphs items={s.paragraphs.slice(from, at)} key={`p${from}`} />
        );
        from = at;
      }
      out.push(<Block block={block} key={`b${i}`} w={w} />);
    });
    out.push(<Paragraphs items={s.paragraphs.slice(from)} key="rest" />);
    return (
      <ArticleSection
        heading={s.heading.value}
        id={idOf(s.id)}
        key={idOf(s.id)}
      >
        {out}
      </ArticleSection>
    );
  };
  return (
    <ArticleLayout
      about={[gameThing("chess")]}
      byline="stockfish"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
        { name: w.crumb.value, path: "/openings/chess" },
      ]}
      description={w.meta.description.value}
      figures={ITALIAN_FIGURE_IDS}
      lead={<Rich text={w.lead.value} />}
      path="/openings/chess/italian-game"
      title={w.title.value}
      toc={toc}
    >
      {body.map(section)}
      <QuickAnswers items={w.quick} />
      {next && section(next)}
    </ArticleLayout>
  );
}
