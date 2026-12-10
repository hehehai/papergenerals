/**
 * /rules/xiangqi and /rules/chess: one section per piece or rule, each
 * with its diagram, then 「纸上谈兵怎么判」 (what packages/game does), the
 * tournament rules (principles + links) and what to do next. All
 * server-rendered (docs/内容页开发.md).
 */
import type {
  ChessPieceType,
  Variant,
  XiangqiPieceType,
} from "@papergenerals/game";
import { Fragment } from "react";
import { useIntlayer } from "react-intlayer";
import { CHESS_VALUES } from "@/content/piece-values";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { ContentFigure } from "./content-figure";
import { ChessIcon, XiangqiIcon } from "./piece-icons";
import {
  QUICK_ANSWERS_ID,
  type QuickAnswer,
  QuickAnswers,
} from "./quick-answers";
import { Paragraphs, Rich } from "./rich-text";
import { H4, PROSE, PROSE_SM } from "./typography";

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
  // Compile stub for Shogi (Phase 3 rules page)
  shogi: {},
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
  /** 棋子一览, before the first piece's section. */
  pieces: PieceTableText;
}

/** The 「棋子一览」 table goes before this section (the first piece). */
const TABLE_BEFORE: Record<Variant, string> = {
  xiangqi: "general",
  chess: "rook",
  // Compile stub for Shogi (Phase 3 rules page)
  shogi: "king",
};
const TABLE_ID = "pieces";

export interface PieceRow {
  type: string;
  count: string;
  name: string;
  move: string;
  capture: string;
  /** Chess only: the usual points (CHESS_VALUES). */
  points?: string;
}

export interface PieceTableText {
  heading: string;
  intro: string;
  caption: string;
  columns: {
    piece: string;
    count: string;
    move: string;
    capture: string;
    points?: string;
  };
  rows: PieceRow[];
}

/** The section the quick answers go before. */
const QUICK_BEFORE = "next";

const CELL =
  "px-3 py-3 align-top max-sm:block max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-cute max-sm:before:text-crayon-red max-sm:before:content-[attr(data-label)]";

/**
 * 「棋子一览」: every piece in one table (count, how it moves, captures and
 * limits; chess also the usual points). On phones each row becomes a small
 * card with the column names in front (like /chess-piece-values).
 */
function PieceTable({
  variant,
  text,
}: {
  variant: Extract<Variant, "xiangqi" | "chess">;
  text: PieceTableText;
}) {
  const cols: { key: keyof Omit<PieceRow, "type" | "name">; label: string }[] =
    [
      { key: "count", label: text.columns.count },
      { key: "move", label: text.columns.move },
      { key: "capture", label: text.columns.capture },
      ...(text.columns.points
        ? [{ key: "points" as const, label: text.columns.points }]
        : []),
    ];
  return (
    <ArticleSection heading={text.heading} id={TABLE_ID}>
      <p className={`mt-4 ${PROSE}`}>
        <Rich text={text.intro} />
      </p>
      <div className="content-wide mt-6">
        <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
          <caption className="pb-2 text-left font-read text-[0.95rem] text-pencil max-sm:block md:text-base">
            {text.caption}
          </caption>
          <thead className="max-sm:sr-only">
            <tr className={H4}>
              {[text.columns.piece, ...cols.map((c) => c.label)].map((h) => (
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  key={h}
                  scope="col"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="max-sm:block">
            {text.rows.map((r) => (
              <tr
                className="border-[rgb(47_43_58/0.2)] border-b border-dashed max-sm:block max-sm:py-3"
                key={r.type}
              >
                <th
                  className="px-3 py-2 text-left align-top font-cute text-[1.125rem] text-ink max-sm:block max-sm:px-0 md:text-[1.25rem]"
                  scope="row"
                >
                  <span className="inline-flex items-center gap-3">
                    {variant === "chess" ? (
                      <ChessIcon type={r.type as ChessPieceType} />
                    ) : (
                      <XiangqiIcon type={r.type as XiangqiPieceType} />
                    )}
                    {r.name}
                  </span>
                </th>
                {cols.map((c) => (
                  <td className={CELL} data-label={c.label} key={c.key}>
                    {r[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ArticleSection>
  );
}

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
    ...(s.id === TABLE_BEFORE[variant]
      ? [{ id: TABLE_ID, label: text.pieces.heading }]
      : []),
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
          {s.id === TABLE_BEFORE[variant] && (
            <PieceTable text={text.pieces} variant={variant} />
          )}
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
  pieces: {
    heading: Node;
    intro: Node;
    caption: Node;
    columns: Record<string, Node>;
    kingPoints?: Node;
    rows: readonly {
      type: string;
      count: string;
      name: Node;
      move: Node;
      capture: Node;
    }[];
  };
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
    pieces: {
      heading: c.pieces.heading.value,
      intro: c.pieces.intro.value,
      caption: c.pieces.caption.value,
      columns: {
        piece: c.pieces.columns.piece!.value,
        count: c.pieces.columns.count!.value,
        move: c.pieces.columns.move!.value,
        capture: c.pieces.columns.capture!.value,
        points: c.pieces.columns.points?.value,
      },
      rows: c.pieces.rows.map((r) => {
        // chess: the usual points, from the same table as /chess-piece-values
        const type = String(r.type);
        const value = CHESS_VALUES.find((v) => v.type === type);
        return {
          type,
          count: String(r.count),
          name: r.name.value,
          move: r.move.value,
          capture: r.capture.value,
          points: c.pieces.columns.points
            ? value?.points == null
              ? c.pieces.kingPoints?.value
              : String(value.points)
            : undefined,
        };
      }),
    },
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
