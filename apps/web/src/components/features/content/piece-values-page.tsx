/**
 * /chess-piece-values 棋子价值: both games' point tables (with the pieces
 * drawn as on our boards), how much a queen is worth and the other common
 * questions, the two games side by side, then 「这样换划不划算」 — three
 * diagrams with answers and two 「试一试」 boards (win the free piece) —
 * and quick sums. Server-rendered (docs/内容页开发.md); Article +
 * BreadcrumbList from ArticleLayout.
 */
import {
  boardFromFen,
  type ChessPieceType,
  notation,
  PIECE_NAMES,
  wxfNotation,
} from "@papergenerals/game";
import { useIntlayer, useLocale } from "react-intlayer";
import {
  CHESS_VALUES,
  TRADE_PUZZLES,
  TRADE_QUESTIONS,
  XIANGQI_VALUES,
} from "@/content/piece-values";
import { chessGlyphSvgPaths, glyphHollow } from "@/game/chess-glyphs";
import { toLocale } from "@/lib/i18n";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { Paragraphs, Rich } from "./rich-text";
import { H3, H4, PROSE, PROSE_SM, SUMMARY } from "./typography";

const PATH = "/chess-piece-values";
const INK = "#b02a10";
const CELL =
  "px-3 py-3 max-sm:block max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-cute max-sm:before:text-crayon-red max-sm:before:content-[attr(data-label)]";

/** A white chess piece as on our boards (the classic silhouette). */
function ChessIcon({ type }: { type: ChessPieceType }) {
  const { fill, lines, dots } = chessGlyphSvgPaths(type);
  const hollow = glyphHollow("r");
  return (
    <svg aria-hidden="true" className="size-10 shrink-0" viewBox="0 0 100 100">
      <path
        d={fill}
        fill={hollow ? "#ffffff" : INK}
        stroke={INK}
        strokeLinejoin="round"
        strokeWidth={4.5}
      />
      {lines && (
        <path
          d={lines}
          fill="none"
          stroke={INK}
          strokeLinecap="round"
          strokeWidth={3.5}
        />
      )}
      {dots && <path d={dots} fill={INK} />}
    </svg>
  );
}

/** A red xiangqi disc with its character (the classic pieces). */
function XiangqiIcon({ type }: { type: keyof (typeof PIECE_NAMES)["r"] }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-[#b02a10] bg-white font-brush text-[1.45rem] text-[#b02a10] leading-none shadow-[inset_0_0_0_3px_#fff,inset_0_0_0_4px_rgb(176_42_16/0.55)]"
    >
      {PIECE_NAMES.r[type]}
    </span>
  );
}

function ValueTable({
  caption,
  rows,
  columns,
}: {
  caption: string;
  rows: {
    key: string;
    icon: React.ReactNode;
    name: string;
    points: string;
    why: string;
  }[];
  columns: { piece: string; points: string; why: string };
}) {
  return (
    <div className="content-wide mt-6">
      <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
        <caption className="pb-2 text-left max-sm:block font-read text-pencil text-[0.95rem] md:text-base">
          {caption}
        </caption>
        <thead className="max-sm:sr-only">
          <tr className={H4}>
            {[columns.piece, columns.points, columns.why].map((h, i) => (
              <th
                className={`border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left ${i === 1 ? "w-[18%]" : i === 0 ? "w-[28%]" : ""}`}
                key={h}
                scope="col"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {rows.map((r) => (
            <tr
              className="border-[rgb(47_43_58/0.2)] border-b border-dashed align-middle max-sm:block max-sm:py-3"
              key={r.key}
            >
              <th
                className="px-3 py-2 text-left font-cute text-[1.125rem] text-ink max-sm:block max-sm:px-0 md:text-[1.25rem]"
                scope="row"
              >
                <span className="inline-flex items-center gap-3">
                  {r.icon}
                  {r.name}
                </span>
              </th>
              <td
                className={`${CELL} font-cute text-[1.4rem] text-crayon-red md:text-[1.6rem]`}
                data-label={columns.points}
              >
                {r.points}
              </td>
              <td className={CELL} data-label={columns.why}>
                {r.why}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function PieceValuesPage() {
  const c = useIntlayer("piece-values-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const xqAnswer = (
    fen: string,
    move: (typeof TRADE_PUZZLES)[number]["solution"][number]
  ) => {
    const { board } = boardFromFen(fen);
    return locale === "en" ? wxfNotation(board, move) : notation(board, move);
  };
  const questions = c.trades.questions as unknown as Record<
    string,
    {
      title: { value: string };
      prompt: { value: string };
      alt: { value: string };
      answer: { value: string };
    }
  >;
  const puzzles = c.trades.puzzles as unknown as Record<
    string,
    {
      title: { value: string };
      prompt: { value: string };
      alt: { value: string };
      hint: { value: string };
      explain: { value: string };
    }
  >;
  const toc = [
    { id: "chess", label: c.chess.heading.value },
    { id: "queen", label: c.queen.heading.value },
    { id: "xiangqi", label: c.xiangqi.heading.value },
    { id: "compare", label: c.compare.heading.value },
    { id: "trades", label: c.trades.heading.value },
    ...c.sections.map((s) => ({ id: String(s.id), label: s.heading.value })),
  ];
  const columns = {
    piece: c.chess.columns.piece.value,
    points: c.chess.columns.points.value,
    why: c.chess.columns.why.value,
  };
  return (
    <ArticleLayout
      byline="engines"
      about={[gameThing("chess"), gameThing("xiangqi")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={[
        "chess-queen",
        ...TRADE_QUESTIONS.map((q) => q.id),
        ...TRADE_PUZZLES.map((p) => p.id),
      ]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.chess.heading} id="chess">
        <ValueTable
          caption={c.chess.caption.value}
          columns={columns}
          rows={CHESS_VALUES.map((v) => ({
            key: v.type,
            icon: <ChessIcon type={v.type} />,
            name: c.chess.names[v.type].value,
            points: v.points === null ? c.chess.king.value : String(v.points),
            why: c.chess.why[v.type].value,
          }))}
        />
        <Paragraphs items={c.chess.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.queen.heading} id="queen">
        <ContentFigure
          alt={c.queen.figureAlt.value}
          caption={c.queen.figureCaption}
          id="chess-queen"
        />
        {c.queen.qa.map((item, i) => (
          <div key={i}>
            <h3 className={`mt-8 ${H3}`}>{item.q}</h3>
            <p className={`mt-2 ${PROSE}`}>
              <Rich text={item.a.value} />
            </p>
          </div>
        ))}
      </ArticleSection>
      <ArticleSection heading={c.xiangqi.heading} id="xiangqi">
        <ValueTable
          caption={c.xiangqi.caption.value}
          columns={columns}
          rows={XIANGQI_VALUES.map((v) => ({
            key: v.type,
            icon: <XiangqiIcon type={v.type} />,
            name: c.xiangqi.names[v.type].value,
            points: v.points === null ? c.chess.king.value : v.points,
            why: c.xiangqi.why[v.type].value,
          }))}
        />
        <Paragraphs items={c.xiangqi.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.compare.heading} id="compare">
        <Paragraphs items={[c.compare.intro]} />
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                {[
                  c.compare.columns.topic,
                  c.compare.columns.chess,
                  c.compare.columns.xiangqi,
                ].map((h, i) => (
                  <th
                    className={`border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left ${i === 0 ? "w-[26%]" : ""}`}
                    key={i}
                    scope="col"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {c.compare.rows.map((row, i) => (
                <tr
                  className="border-[rgb(47_43_58/0.2)] border-b border-dashed align-top max-sm:block max-sm:py-3"
                  key={i}
                >
                  <th
                    className="px-3 py-3 text-left font-cute text-[1.125rem] text-ink max-sm:block max-sm:px-0 max-sm:py-1 md:text-[1.25rem]"
                    scope="row"
                  >
                    {row.topic}
                  </th>
                  <td
                    className={CELL}
                    data-label={c.compare.columns.chess.value}
                  >
                    {row.chess}
                  </td>
                  <td
                    className={CELL}
                    data-label={c.compare.columns.xiangqi.value}
                  >
                    {row.xiangqi}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Paragraphs items={[c.compare.after]} />
      </ArticleSection>
      <ArticleSection heading={c.trades.heading} id="trades">
        <Paragraphs items={[c.trades.intro]} />
        {TRADE_QUESTIONS.map((q) => {
          const w = questions[q.id]!;
          return (
            <div className="scroll-mt-20" id={q.id} key={q.id}>
              <h3 className={`mt-10 ${H3}`}>{w.title.value}</h3>
              <p className={`mt-2 ${PROSE}`}>
                <Rich text={w.prompt.value} />
              </p>
              <ContentFigure alt={w.alt.value} id={q.id} />
              <details className={`mt-4 ${PROSE}`}>
                <summary className={SUMMARY}>{c.trades.answerLabel}</summary>
                <p className="mt-2">
                  <Rich text={w.answer.value} />
                </p>
              </details>
            </div>
          );
        })}
        {TRADE_PUZZLES.map((p) => {
          const w = puzzles[p.id]!;
          const answer = p.san ?? xqAnswer(p.fen, p.solution[0]!);
          return (
            <div className="scroll-mt-20" id={p.id} key={p.id}>
              <h3 className={`mt-10 ${H3}`}>{w.title.value}</h3>
              <p className={`mt-2 ${PROSE}`}>
                <Rich text={w.prompt.value} />
              </p>
              <BoardIsland
                alt={w.alt.value}
                caption={
                  <details className={`mt-1 ${PROSE_SM}`}>
                    <summary className={SUMMARY}>
                      {c.trades.hintLabel} / {c.trades.answerLabel}
                    </summary>
                    <p className="mt-1">
                      {c.trades.hintLabel}
                      {ui.colon}
                      {w.hint.value}
                    </p>
                    <p>
                      {c.trades.answerLabel}
                      {ui.colon}
                      <strong>{answer}</strong>
                    </p>
                    <p className="mt-1 text-left">{w.explain.value}</p>
                  </details>
                }
                fen={p.fen}
                figure={p.id}
                mode={{
                  kind: "puzzle",
                  solution: p.solution,
                  answer,
                  goal: "material",
                }}
                variant={p.variant}
              />
            </div>
          );
        })}
        <NoteBox title={c.trades.quickTitle} tone="blue">
          <ul className="mt-2 space-y-3">
            {c.trades.quick.map((item, i) => (
              <li key={i}>
                <Rich text={item.q.value} />
                <details className="mt-1">
                  <summary className={SUMMARY}>{c.trades.answerLabel}</summary>
                  <p className="mt-1">
                    <Rich text={item.a.value} />
                  </p>
                </details>
              </li>
            ))}
          </ul>
        </NoteBox>
      </ArticleSection>
      {c.sections.map((s) => (
        <ArticleSection
          heading={s.heading}
          id={String(s.id)}
          key={String(s.id)}
        >
          <Paragraphs items={s.paragraphs} />
        </ArticleSection>
      ))}
    </ArticleLayout>
  );
}
