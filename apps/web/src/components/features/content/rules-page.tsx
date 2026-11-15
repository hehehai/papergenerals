/**
 * /rules/xiangqi and /rules/chess: one section per piece or rule, each
 * with its diagram, then 「纸上谈兵怎么判」 (what packages/game does), the
 * tournament rules (principles + links) and what to do next. All
 * server-rendered (docs/内容页开发.md).
 */
import type { Variant } from "@papergenerals/game";
import { Fragment } from "react";
import { useIntlayer } from "react-intlayer";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { ContentFigure } from "./content-figure";
import {
  QUICK_ANSWERS_ID,
  type QuickAnswer,
  QuickAnswers,
} from "./quick-answers";
import { Paragraphs, Rich } from "./rich-text";

/** Which diagrams each section shows (ids of src/content/rules/figures.ts). */
const SECTION_FIGURES: Record<Variant, Record<string, string[]>> = {
  xiangqi: {
    setup: ["xiangqi-start"],
    general: ["xiangqi-palace"],
    elephant: ["xiangqi-elephant"],
    horse: ["xiangqi-horse"],
    chariot: ["xiangqi-rook"],
    cannon: ["xiangqi-cannon"],
    soldier: ["xiangqi-soldier"],
    "flying-general": ["xiangqi-flying-general"],
  },
  chess: {
    setup: ["chess-start"],
    rook: ["chess-rook"],
    bishop: ["chess-bishop"],
    queen: ["chess-queen"],
    king: ["chess-king"],
    knight: ["chess-knight"],
    pawn: ["chess-pawn"],
    castling: ["chess-castling"],
    "en-passant": ["chess-en-passant"],
    promotion: ["chess-promotion"],
    check: ["chess-checkmate", "chess-stalemate"],
  },
};

/** 「纸上谈兵怎么判」 goes after this section. */
const VERDICT_AFTER = "draw";

/** The words of a rules page, as plain strings. */
export interface RulesText {
  title: string;
  description: string;
  lead: string;
  sections: { id: string; heading: string; paragraphs: string[] }[];
  verdict: { title: string; items: string[] };
  figures: Record<string, { alt: string; caption: string }>;
  /** 快问快答, shown before 「接下来」 (`next`). */
  quick: QuickAnswer[];
}

/** The section the quick answers go before. */
const QUICK_BEFORE = "next";

export function RulesView({
  variant,
  text,
}: {
  variant: Extract<Variant, "xiangqi" | "chess">;
  text: RulesText;
}) {
  const ui = useIntlayer("content-ui");
  const path = `/rules/${variant}`;
  const toc = text.sections.flatMap((s) => [
    ...(s.id === QUICK_BEFORE
      ? [{ id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value }]
      : []),
    { id: s.id, label: s.heading },
  ]);
  const figures = Object.values(SECTION_FIGURES[variant]).flat();
  return (
    <ArticleLayout
      about={[gameThing(variant)]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={text.description}
      figures={figures}
      lead={<Rich text={text.lead} />}
      path={path}
      title={text.title}
      toc={toc}
    >
      {text.sections.map((s) => (
        <Fragment key={s.id}>
          {s.id === QUICK_BEFORE && <QuickAnswers items={text.quick} />}
          <ArticleSection heading={s.heading} id={s.id}>
            <Paragraphs items={s.paragraphs} />
            {(SECTION_FIGURES[variant][s.id] ?? []).map((id) => (
              <ContentFigure
                alt={text.figures[id]?.alt ?? ""}
                caption={text.figures[id]?.caption}
                id={id}
                key={id}
              />
            ))}
            {s.id === VERDICT_AFTER && (
              <NoteBox title={text.verdict.title}>
                <ul className="mt-2 list-disc space-y-1.5 pl-5">
                  {text.verdict.items.map((item, i) => (
                    <li key={i}>
                      <Rich text={item} />
                    </li>
                  ))}
                </ul>
              </NoteBox>
            )}
          </ArticleSection>
        </Fragment>
      ))}
    </ArticleLayout>
  );
}

type Node = { value: string };
type RulesDict = {
  meta: { description: Node };
  title: Node;
  lead: Node;
  sections: readonly {
    id: string;
    heading: Node;
    paragraphs: readonly Node[];
  }[];
  verdict: { title: Node; items: readonly Node[] };
  figures: Record<string, { alt: Node; caption: Node }>;
  quick: readonly { q: Node; a: Node }[];
};

/** A rules dictionary as plain strings. */
function rulesText(c: RulesDict): RulesText {
  return {
    title: c.title.value,
    description: c.meta.description.value,
    lead: c.lead.value,
    sections: c.sections.map((s) => ({
      id: String(s.id),
      heading: s.heading.value,
      paragraphs: s.paragraphs.map((p) => p.value),
    })),
    verdict: {
      title: c.verdict.title.value,
      items: c.verdict.items.map((i) => i.value),
    },
    figures: Object.fromEntries(
      Object.entries(c.figures).map(([id, f]) => [
        id,
        { alt: f.alt.value, caption: f.caption.value },
      ])
    ),
    quick: c.quick.map((i) => ({ q: i.q.value, a: i.a.value })),
  };
}

export function RulesXiangqiPage() {
  const c = useIntlayer("rules-xiangqi-page");
  return (
    <RulesView text={rulesText(c as unknown as RulesDict)} variant="xiangqi" />
  );
}

export function RulesChessPage() {
  const c = useIntlayer("rules-chess-page");
  return (
    <RulesView text={rulesText(c as unknown as RulesDict)} variant="chess" />
  );
}
