import { boardFromFen, notation, wxfNotation } from "@papergenerals/game";
import { CHESS_MATES, STALEMATE_PUZZLE } from "@/content/checkmates/chess";
import { XIANGQI_MATES } from "@/content/checkmates/xiangqi";
import { gamePath } from "@/content/games";
import { gameLabels } from "@/content/games/labels";
import { quickText } from "./llms-quick";
import { famousGames, type Texts } from "./llms-words";
import { plain, paras, prose, heading, numbered } from "./llms-format";
import { lineTacticsFull, chessGuides } from "./llms-tactics";

/** The content pages in full (rules, checkmates, comparison, famous games). */
export function articles(t: Texts): string[] {
  const { locale, h } = t;
  const colon = h.colon;
  // 棋子一览 (rules pages): one line per piece
  const pieceTable = (p: {
    heading: unknown;
    columns: { count: unknown; move: unknown; capture: unknown };
    rows: readonly {
      count: string;
      name: unknown;
      move: unknown;
      capture: unknown;
    }[];
  }) => [
    `#### ${p.heading}`,
    "",
    ...p.rows.map(
      (r) =>
        `- ${r.name}${colon}${p.columns.count} ${r.count}; ${p.columns.move}${colon}${r.move}; ${p.columns.capture}${colon}${r.capture}`
    ),
    "",
  ];
  const verdict = (v: { title: unknown; items: readonly unknown[] }) => [
    `#### ${v.title}`,
    "",
    ...v.items.map((i) => `- ${plain(i)}`),
    "",
  ];
  const c = t.checkmates;
  const mates = XIANGQI_MATES.flatMap((m, i) => {
    const p = c.patterns[i]!;
    const { board } = boardFromFen(m.fen);
    const answer =
      locale === "en"
        ? wxfNotation(board, m.solution)
        : notation(board, m.solution);
    return [
      `#### ${i + 1}. ${p.name} (${p.other})`,
      "",
      ...paras(p.paragraphs),
      `${c.mistakeLabel}${colon}${plain(p.mistake)}`,
      "",
      `${h.puzzle}${colon}${c.prompt} FEN: ${m.fen} · ${h.answer}${colon}${answer}`,
      "",
    ];
  });
  const games = famousGames(locale).flatMap(({ game: g, words: o }) => {
    const moves = numbered(gameLabels(g, locale), "");
    return [
      ...heading(o, gamePath(g), locale),
      ...o.sections.flatMap(prose),
      ...o.facts.rows.map((r) => `- ${r.label}${colon}${r.value}`),
      "",
      `#### ${h.moves}`,
      "",
      moves,
      "",
      ...g.sources.map((src) => `- ${src.name}: ${src.url}`),
      "",
    ];
  });
  return [
    ...heading(t.rulesXiangqi, "/rules/xiangqi", locale),
    ...t.rulesXiangqi.sections.flatMap(prose),
    ...pieceTable(t.rulesXiangqi.pieces),
    ...verdict(t.rulesXiangqi.verdict),
    ...quickText(h.quick, t.rulesXiangqi.quick),
    ...heading(t.rulesChess, "/rules/chess", locale),
    ...t.rulesChess.sections.flatMap(prose),
    ...pieceTable(t.rulesChess.pieces),
    ...verdict(t.rulesChess.verdict),
    ...quickText(h.quick, t.rulesChess.quick),
    ...heading(c, "/checkmates/xiangqi", locale),
    ...prose(c.intro),
    ...mates,
    `#### ${c.spot.heading}`,
    "",
    ...paras(c.spot.paragraphs),
    ...chessArticles(t),
    ...heading(t.vs, "/xiangqi-vs-chess", locale),
    ...t.vs.rows.map(
      (r) =>
        `- ${r.topic}${colon}${t.vs.columns.xiangqi} — ${plain(r.xiangqi)}; ${t.vs.columns.chess} — ${plain(r.chess)}`
    ),
    "",
    ...t.vs.sections.flatMap((sec) => [
      `#### ${sec.heading}`,
      "",
      ...paras(sec.paragraphs),
    ]),
    ...chessGuides(t),
    ...lineTacticsFull(locale),
    ...heading(t.games, "/games", locale),
    ...t.games.sections.flatMap(prose),
    ...games,
  ];
}

/** The chess checkmate and endgame pages in full (third batch, threads/33). */
function chessArticles(t: Texts): string[] {
  const { locale, h } = t;
  const colon = h.colon;
  const m = t.chessMates;
  const sc = t.scholars;
  const k = t.krk;
  return [
    ...heading(m, "/checkmates/chess", locale),
    ...prose(m.intro),
    ...CHESS_MATES.flatMap((mate, i) => {
      const p = m.patterns[i]!;
      return [
        `#### ${i + 1}. ${p.name} (${p.other})`,
        "",
        ...paras(p.paragraphs),
        `${m.mistakeLabel}${colon}${plain(p.mistake)}`,
        "",
        `${h.puzzle}${colon}${m.prompt} FEN: ${mate.fen} · ${h.answer}${colon}${mate.san}`,
        "",
      ];
    }),
    ...prose(m.stalemate),
    `${h.puzzle}${colon}${m.stalemate.tryIntro} FEN: ${STALEMATE_PUZZLE.fen} · ${h.answer}${colon}${STALEMATE_PUZZLE.san}`,
    "",
    ...prose(m.spot),
    ...quickText(h.quick, m.quick),
    ...heading(sc, "/checkmates/chess/scholars-mate", locale),
    ...sc.facts.rows.map((r) => `- ${r.label}${colon}${r.value}`),
    "",
    ...sc.sections.flatMap(prose),
    ...heading(k, "/endgames/chess/king-and-rook", locale),
    ...k.sections.flatMap(prose),
  ];
}
