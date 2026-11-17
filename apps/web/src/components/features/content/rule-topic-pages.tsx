/**
 * 规则小题 (第四批 A, project threads/49.md): /rules/chess/castling,
 * /en-passant, /promotion and /stalemate. One frame for the four: the
 * dictionary's sections in order, and after each section's paragraphs the
 * blocks its data puts there (src/content/rules/<topic>.ts: diagrams,
 * 「试一试」 boards, a replay, quiz pictures with folded answers), then the
 * section's `after` paragraphs; 「快问快答」 goes just before 「接下来」.
 * Everything is server-rendered; the boards are islands (board-island.tsx).
 */
import { useIntlayer } from "react-intlayer";
import { cmv } from "@/content/coords";
import { plainText } from "@/content/markup";
import { CASTLING } from "@/content/rules/castling";
import { EN_PASSANT } from "@/content/rules/en-passant";
import { PROMOTION } from "@/content/rules/promotion";
import { STALEMATE } from "@/content/rules/stalemate";
import {
  type TopicBlock,
  type TopicPage,
  topicFigures,
} from "@/content/rules/topics";
import { gameThing } from "@/lib/json-ld";
import { cn } from "@/lib/utils";
import {
  ArticleLayout,
  ArticleSection,
  type Byline,
  NoteBox,
} from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { Paragraphs, Rich } from "./rich-text";
import { CAPTION, H3, PROSE, PROSE_SM, SUMMARY } from "./typography";

/** A translated text (an intlayer node). */
type T = { value: string };

/** What every topic dictionary has (castling.content.ts and the others). */
export interface TopicWords {
  meta: { description: T };
  title: T;
  lead: T;
  sections: readonly {
    id: string;
    heading: T;
    paragraphs: readonly T[];
    after?: readonly T[];
  }[];
  figures: Record<string, { alt: T; caption: T }>;
  tries: Record<string, { heading: T; intro: T; alt: T; hint: T; praise: T }>;
  quiz?: Record<string, { answer: T }>;
  replays?: Record<string, { alt: T; caption: T }>;
  notes?: Record<string, { title: T; items: readonly T[] }>;
  quick: readonly { q: T; a: T }[];
}

/**
 * A section's id as a plain string (the dictionary may hand strings out as
 * text nodes with a `value`).
 */
const idOf = (id: unknown): string =>
  typeof id === "string"
    ? id
    : String((id as { value?: string } | null)?.value ?? id);

function Figures({ ids, words }: { ids: string[]; words: TopicWords }) {
  const one = ids.length === 1;
  return (
    <div
      className={cn(
        !one && "content-wide mt-2 grid gap-x-8 sm:grid-cols-2",
        ids.length > 2 && "lg:gap-y-2"
      )}
    >
      {ids.map((id) => (
        <ContentFigure
          alt={words.figures[id]!.alt.value}
          caption={<Rich text={words.figures[id]!.caption.value} />}
          id={id}
          key={id}
        />
      ))}
    </div>
  );
}

/** Quiz pictures: the question under each, the answer folded. */
function Quiz({ ids, words }: { ids: string[]; words: TopicWords }) {
  const ui = useIntlayer("rule-topic-ui");
  return (
    <div
      className={cn(
        ids.length > 1 && "content-wide mt-2 grid gap-x-8 sm:grid-cols-2",
        ids.length > 2 && "lg:grid-cols-3"
      )}
    >
      {ids.map((id) => (
        <div key={id}>
          <ContentFigure
            alt={words.figures[id]!.alt.value}
            caption={<Rich text={words.figures[id]!.caption.value} />}
            id={id}
          />
          <details className={`mt-1 text-center ${PROSE_SM}`}>
            <summary className={SUMMARY}>{ui.answer}</summary>
            <p className="mt-1 text-left">
              <Rich text={words.quiz![id]!.answer.value} />
            </p>
          </details>
        </div>
      ))}
    </div>
  );
}

function Try({
  id,
  data,
  words,
}: {
  id: string;
  data: TopicPage;
  words: TopicWords;
}) {
  const ui = useIntlayer("rule-topic-ui");
  const content = useIntlayer("content-ui");
  const t = data.tries.find((x) => x.id === id)!;
  const w = words.tries[id]!;
  return (
    <div id={id} className="scroll-mt-20">
      <h3 className={`mt-10 ${H3}`}>{w.heading.value}</h3>
      <p className={`mt-3 ${PROSE}`}>
        <Rich text={w.intro.value} />
      </p>
      <BoardIsland
        alt={w.alt.value}
        caption={
          <details className={`mt-1 ${PROSE_SM}`}>
            <summary className={SUMMARY}>
              {ui.hint} / {ui.answer}
            </summary>
            <p className="mt-1">
              {ui.hint}
              {content.colon}
              <Rich text={w.hint.value} />
            </p>
            <p>
              {ui.answer}
              {content.colon}
              <strong>{t.san}</strong>
              {" — "}
              <Rich text={w.praise.value} />
            </p>
          </details>
        }
        fen={t.fen}
        figure={t.id}
        mode={{
          kind: "puzzle",
          solution: t.solution,
          answer: t.san,
          goal: t.goal,
          praise: plainText(w.praise.value),
        }}
        variant="chess"
      />
    </div>
  );
}

function Replay({
  id,
  data,
  words,
}: {
  id: string;
  data: TopicPage;
  words: TopicWords;
}) {
  const r = data.replays.find((x) => x.id === id)!;
  const w = words.replays![id]!;
  return (
    <BoardIsland
      alt={w.alt.value}
      caption={<Rich text={w.caption.value} />}
      fen={r.fen}
      figure={r.id}
      mode={{ kind: "replay", moves: r.moves.map(cmv), labels: r.san }}
      variant="chess"
    />
  );
}

function Block({
  block,
  data,
  words,
}: {
  block: TopicBlock;
  data: TopicPage;
  words: TopicWords;
}) {
  switch (block.kind) {
    case "figures":
      return <Figures ids={block.ids} words={words} />;
    case "quiz":
      return <Quiz ids={block.ids} words={words} />;
    case "try":
      return <Try data={data} id={block.id} words={words} />;
    case "replay":
      return <Replay data={data} id={block.id} words={words} />;
    case "note": {
      const n = words.notes![block.key]!;
      return (
        <NoteBox title={n.title.value}>
          <ul className="mt-2 list-disc space-y-1.5 pl-6">
            {n.items.map((item) => (
              <li key={item.value}>
                <Rich text={item.value} />
              </li>
            ))}
          </ul>
        </NoteBox>
      );
    }
  }
}

function TopicArticle({
  data,
  words,
  byline,
}: {
  data: TopicPage;
  words: TopicWords;
  byline: Byline;
}) {
  const ui = useIntlayer("content-ui");
  const topic = useIntlayer("rule-topic-ui");
  const sections = words.sections;
  const next = sections.find((s) => idOf(s.id) === "next");
  // (compare ids: the dictionary hands out new objects on each access)
  const body = sections.filter((s) => idOf(s.id) !== "next");
  const toc = [
    ...body.map((s) => ({ id: idOf(s.id), label: s.heading.value })),
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    ...(next ? [{ id: idOf(next.id), label: next.heading.value }] : []),
  ];
  const section = (s: (typeof sections)[number]) => (
    <ArticleSection heading={s.heading.value} id={idOf(s.id)} key={idOf(s.id)}>
      <Paragraphs items={s.paragraphs} />
      {(data.blocks[idOf(s.id)] ?? []).map((block, i) => (
        <Block block={block} data={data} key={i} words={words} />
      ))}
      {s.after && <Paragraphs items={s.after} />}
    </ArticleSection>
  );
  return (
    <ArticleLayout
      about={[gameThing("chess")]}
      byline={byline}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
        { name: topic.rulesCrumb.value, path: "/rules/chess" },
      ]}
      description={words.meta.description.value}
      figures={topicFigures(data).map((f) => f.id)}
      lead={<Rich text={words.lead.value} />}
      path={data.path}
      title={words.title.value}
      toc={toc}
    >
      {body.map(section)}
      <QuickAnswers items={words.quick} />
      {next && section(next)}
      <p className={`mt-10 text-pencil ${CAPTION}`}>
        <Rich text={topic.fide.value} />
      </p>
    </ArticleLayout>
  );
}

const asWords = (c: unknown) => c as TopicWords;


export function CastlingPage() {
  const c = useIntlayer("castling-page");
  return <TopicArticle byline="rules" data={CASTLING} words={asWords(c)} />;
}

export function EnPassantPage() {
  const c = useIntlayer("en-passant-page");
  return (
    <TopicArticle byline="stockfish" data={EN_PASSANT} words={asWords(c)} />
  );
}

export function PromotionPage() {
  const c = useIntlayer("promotion-page");
  return (
    <TopicArticle byline="stockfish" data={PROMOTION} words={asWords(c)} />
  );
}

export function StalematePage() {
  const c = useIntlayer("stalemate-page");
  return (
    <TopicArticle byline="stockfish" data={STALEMATE} words={asWords(c)} />
  );
}
