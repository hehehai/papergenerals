/**
 * /rules/xiangqi/pieces 象棋棋子 (第四批 C, project threads/51.md): the
 * names table (both sides' characters and pinyin, English names, the
 * traditional forms, WXF letters), the moves in one line each (linked to
 * /rules/xiangqi), values, the board, classic discs vs the Forest Friends
 * pictures, a 「试一试」 board, quick answers. Server-rendered
 * (docs/内容页开发.md). Words: xiangqi-pieces.content.ts.
 *
 * The Chinese characters of the tables come from the rules (PIECE_NAMES)
 * and src/content/xiangqi-pieces.ts and are set in the reading font
 * (system CJK) — never in the handwriting faces, whose English subsets
 * hold only a few characters (scripts/fonts.mjs).
 */
import {
  boardFromFen,
  notation,
  PIECE_NAMES,
  wxfNotation,
  type XiangqiPieceType,
} from "@papergenerals/game";
import { useIntlayer, useLocale } from "react-intlayer";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { XIANGQI_VALUES } from "@/content/piece-values";
import {
  BOARD_FIGURE,
  forestPiece,
  PIECE_NAMES_TABLE,
  PIECES_PUZZLE,
} from "@/content/xiangqi-pieces";
import { toLocale } from "@/lib/i18n";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { XiangqiIcon } from "./piece-icons";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { CAPTION, H3, H4, PROSE, PROSE_SM, SUMMARY } from "./typography";

const PATH = "/rules/xiangqi/pieces";
const CELL =
  "px-3 py-3 align-top max-sm:block max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-cute max-sm:before:text-crayon-red max-sm:before:content-[attr(data-label)]";
const HEAD =
  "border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left align-bottom";
const ROW =
  "border-[rgb(47_43_58/0.2)] border-b border-dashed max-sm:block max-sm:py-3";
/** Chinese characters in tables: the reading font (system CJK), a bit larger. */
const HANZI = "font-read text-[1.2rem] text-ink";

type Node = { value: string };
const byType = (rec: unknown, type: XiangqiPieceType) =>
  (rec as Record<XiangqiPieceType, Node>)[type].value;

/** Red / Black characters of a piece with their pinyin (one when the same). */
function Characters({
  type,
  pinyin,
}: {
  type: XiangqiPieceType;
  pinyin: { r: string; b: string };
}) {
  const r = PIECE_NAMES.r[type];
  const b = PIECE_NAMES.b[type];
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span>
        <span className={`${HANZI} text-[#b02a10]`} lang="zh-Hans">
          {r}
        </span>{" "}
        <span className="italic">{pinyin.r}</span>
      </span>
      {b !== r && (
        <>
          <span aria-hidden="true">/</span>
          <span>
            <span className={`${HANZI} text-[#24308a]`} lang="zh-Hans">
              {b}
            </span>{" "}
            <span className="italic">{pinyin.b}</span>
          </span>
        </>
      )}
    </span>
  );
}

export function XiangqiPiecesPage() {
  const c = useIntlayer("xiangqi-pieces-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const { board } = boardFromFen(PIECES_PUZZLE.fen);
  const move = PIECES_PUZZLE.solution[0]!;
  const answer =
    locale === "en" ? wxfNotation(board, move) : notation(board, move);
  const n = c.names;
  const cols = n.columns;
  const toc = [
    { id: "names", label: n.heading.value },
    { id: "red-black", label: c.redBlack.heading.value },
    { id: "moves", label: c.moves.heading.value },
    { id: "values", label: c.values.heading.value },
    { id: "board", label: c.board.heading.value },
    { id: "sets", label: c.sets.heading.value },
    { id: "try", label: c.puzzle.heading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "sources", label: c.sources.heading.value },
    { id: "next", label: c.next.heading.value },
  ];
  return (
    <ArticleLayout
      about={[gameThing("xiangqi")]}
      byline="pikafishOnly"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
        { name: c.crumb.value, path: "/rules/xiangqi" },
      ]}
      description={c.meta.description.value}
      figures={[BOARD_FIGURE.id, PIECES_PUZZLE.id]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={n.heading} id="names">
        <Paragraphs items={[n.intro]} />
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <caption className="pb-2 text-left font-read text-[0.95rem] text-pencil max-sm:block md:text-base">
              {n.caption}
            </caption>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th className={HEAD} scope="col">
                  {cols.piece}
                </th>
                <th className={HEAD} scope="col">
                  {cols.chinese}
                </th>
                <th className={HEAD} scope="col">
                  {cols.english}
                </th>
                <th className={HEAD} scope="col">
                  {cols.count}
                </th>
                <th className={HEAD} scope="col">
                  {cols.traditional}
                </th>
                <th className={HEAD} scope="col">
                  {cols.letter}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {PIECE_NAMES_TABLE.map((p) => (
                <tr className={ROW} key={p.type}>
                  <th
                    className="px-3 py-2 text-left align-top font-cute text-[1.125rem] text-ink max-sm:block max-sm:px-0 md:text-[1.25rem]"
                    scope="row"
                  >
                    <span className="inline-flex items-center gap-2">
                      <XiangqiIcon type={p.type} />
                      <XiangqiIcon side="b" type={p.type} />
                      <span className="ml-1">{byType(n.short, p.type)}</span>
                    </span>
                  </th>
                  <td className={CELL} data-label={cols.chinese.value}>
                    <Characters pinyin={p.pinyin} type={p.type} />
                  </td>
                  <td className={CELL} data-label={cols.english.value}>
                    {byType(n.english, p.type)}
                  </td>
                  <td className={CELL} data-label={cols.count.value}>
                    {p.count}
                  </td>
                  <td className={CELL} data-label={cols.traditional.value}>
                    <span className={HANZI} lang="zh-Hant">
                      {p.traditional.r === p.traditional.b
                        ? p.traditional.r
                        : `${p.traditional.r} / ${p.traditional.b}`}
                    </span>
                  </td>
                  <td
                    className={`${CELL} font-cute text-[1.2rem]`}
                    data-label={cols.letter.value}
                  >
                    {p.wxf}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Paragraphs items={n.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.redBlack.heading} id="red-black">
        <Paragraphs items={c.redBlack.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.moves.heading} id="moves">
        <Paragraphs items={[c.moves.intro]} />
        <ul className={`mt-4 space-y-3 ${PROSE}`}>
          {PIECE_NAMES_TABLE.map((p) => (
            <li className="flex items-start gap-3" key={p.type}>
              <XiangqiIcon type={p.type} />
              <span>
                <LocalizedLink
                  className={`${LINK_CLASS} font-semibold`}
                  hash={p.rules}
                  to="/rules/xiangqi"
                >
                  {byType(n.short, p.type)}
                </LocalizedLink>
                {ui.colon}
                {byType(c.moves.items, p.type)}
              </span>
            </li>
          ))}
        </ul>
        <Paragraphs items={[c.moves.rhyme, c.moves.after]} />
      </ArticleSection>

      <ArticleSection heading={c.values.heading} id="values">
        <Paragraphs items={[c.values.intro]} />
        <div className="mt-6 max-w-[36rem]">
          <table className={`w-full border-collapse ${PROSE_SM}`}>
            <caption className="pb-2 text-left font-read text-[0.95rem] text-pencil md:text-base">
              {c.values.caption}
            </caption>
            <thead>
              <tr className={H4}>
                <th className={HEAD} scope="col">
                  {c.values.columns.piece}
                </th>
                <th className={HEAD} scope="col">
                  {c.values.columns.points}
                </th>
              </tr>
            </thead>
            <tbody>
              {PIECE_NAMES_TABLE.map((p) => {
                const v = XIANGQI_VALUES.find((x) => x.type === p.type);
                return (
                  <tr
                    className="border-[rgb(47_43_58/0.2)] border-b border-dashed"
                    key={p.type}
                  >
                    <th
                      className="px-3 py-2 text-left font-cute text-[1.125rem] text-ink md:text-[1.25rem]"
                      scope="row"
                    >
                      <span className="inline-flex items-center gap-3">
                        <XiangqiIcon type={p.type} />
                        {byType(n.short, p.type)}
                      </span>
                    </th>
                    <td className="px-3 py-2 font-cute text-[1.4rem] text-crayon-red md:text-[1.6rem]">
                      {v?.points ?? c.values.king.value}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Paragraphs items={c.values.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.board.heading} id="board">
        <Paragraphs items={c.board.paragraphs.slice(0, 1)} />
        <ContentFigure
          alt={c.board.figure.alt.value}
          caption={c.board.figure.caption}
          id={BOARD_FIGURE.id}
        />
        <Paragraphs items={[...c.board.paragraphs.slice(1), c.board.after]} />
      </ArticleSection>

      <ArticleSection heading={c.sets.heading} id="sets">
        <Paragraphs items={c.sets.paragraphs} />
        <figure className="mt-6">
          <ul className="grid grid-cols-4 gap-3 sm:grid-cols-7">
            {PIECE_NAMES_TABLE.map((p) => (
              <li
                className="flex flex-col items-center gap-2 rounded-sm border-[1.5px] border-[rgb(47_43_58/0.2)] border-dashed bg-white/60 px-1 py-3"
                key={p.type}
              >
                <XiangqiIcon type={p.type} />
                <img
                  alt={`${c.sets.forestAlt.value}${locale === "en" ? " " : ""}${byType(n.short, p.type)}`}
                  className="size-16"
                  decoding="async"
                  height={64}
                  loading="lazy"
                  src={forestPiece("red", p.type)}
                  width={64}
                />
                <span className={`${PROSE_SM} text-center leading-tight`}>
                  {byType(n.short, p.type)}
                </span>
              </li>
            ))}
          </ul>
          <figcaption className={`mt-2 text-center ${CAPTION}`}>
            {c.sets.stripCaption}
          </figcaption>
        </figure>
      </ArticleSection>

      <ArticleSection heading={c.puzzle.heading} id="try">
        <Paragraphs items={[c.puzzle.intro]} />
        <h3 className={`mt-6 ${H3}`}>
          {ui.island.tryTitle} · {c.puzzle.prompt}
        </h3>
        <BoardIsland
          alt={c.puzzle.alt.value}
          caption={
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {c.puzzle.hintLabel} / {c.puzzle.answerLabel}
              </summary>
              <p className="mt-1">
                {c.puzzle.hintLabel}
                {ui.colon}
                {c.puzzle.hint}
              </p>
              <p>
                {c.puzzle.answerLabel}
                {ui.colon}
                <strong>{answer}</strong>
              </p>
              <p className="mt-1 text-left">{c.puzzle.explain}</p>
            </details>
          }
          fen={PIECES_PUZZLE.fen}
          figure={PIECES_PUZZLE.id}
          mode={{
            kind: "puzzle",
            solution: PIECES_PUZZLE.solution,
            answer,
            goal: "material",
          }}
          variant="xiangqi"
        />
      </ArticleSection>

      <QuickAnswers items={c.quick} />

      <ArticleSection heading={c.sources.heading} id="sources">
        <Paragraphs items={c.sources.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
