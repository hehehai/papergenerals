/**
 * 《橘中秘》弃马局 / The Horse Sacrifice from the Juzhongmi (橘中秘, compiled
 * by 朱晋桢 Zhu Jinzhen, printed 1632, Ming dynasty). NOT a game between two
 * players: the opening chapter of an old manual, 卷一「得先」第 1 局
 * 「顺炮横车破直车弃马局」, main line only (the book adds many sidelines).
 * The book's own 凡例 (rule 8) says the defender's replies are sometimes
 * deliberately weak "to show the attacker's skill" — the page says so.
 * Popular name: 弃马十三招 / 弃马十三着 ("the 13-move horse sacrifice").
 *
 * Moves: the DhtmlXQ record on 永乐象棋棋谱网 (xiangqiqipu.com, 「得先：第1局
 * 顺炮横车破直车弃马」, main line), 360百科「弃马十三着」 and 联众 ourgame
 * 「金鹏十八变第1局：顺炮横车破直车弃马局」 give the same 25 plies; our
 * engine imports them and ends in checkmate (重炮, double cannons).
 * Words: game-juzhongmi-horse-sacrifice.content.ts. Draft
 * (drafts/juzhongmi-horse-sacrifice/notes.md).
 */
import { pt, pts, xmv } from "../../coords";
import type { XiangqiFamousGame } from "../types";

export const JUZHONGMI_HORSE_SACRIFICE: XiangqiFamousGame = {
  slug: "juzhongmi-horse-sacrifice",
  variant: "xiangqi",
  level: "beginner",
  moves:
    "h2e2 h7e7 h0g2 h9g7 i0i1 i9h9 i1d1 h9h3 d1d8 b9a7 a0a1 b7b0 b2b7 g7h9 e2e6 f9e8 a1d1 e9f9 d8d9 e8d9 d1f1 e7f7 f1f7 f9e9 b7e7",
  tags: {
    Event: "《橘中秘》卷一·得先 第1局 顺炮横车破直车弃马局（主变）", // i18n-keep: the source as it names itself / PGN tag
    Site: "古谱（明·朱晋桢辑，崇祯五年 1632 年刊）", // i18n-keep: the source as it names itself / PGN tag
    Date: "1632",
    Red: "（古谱着法，不是实战）", // i18n-keep: the source as it names itself / PGN tag
    Black: "（古谱着法，不是实战）", // i18n-keep: the source as it names itself / PGN tag
    Result: "1-0",
  },
  result: "1-0",
  end: "checkmate",
  sources: [
    {
      name: "永乐象棋棋谱网：橘中秘全局谱 得先第1局 顺炮横车破直车弃马", // i18n-keep: the source as it names itself / PGN tag
      url: "https://www.xiangqiqipu.com/Category/View-8289.html",
    },
    {
      name: "360百科：弃马十三着", // i18n-keep: the source as it names itself / PGN tag
      url: "https://baike.so.com/doc/1792117-1895085.html",
    },
    {
      name: "联众 ourgame：金鹏十八变第1局 顺炮横车破直车弃马局", // i18n-keep: the source as it names itself / PGN tag
      url: "https://www.ourgame.com/news/db/97/96092.html",
    },
    {
      name: "东萍象棋网：橘中秘（版本、凡例、全旨）", // i18n-keep: the source as it names itself / PGN tag
      url: "http://www.dpxq.com/hldcg/share/xiangqigupu/juzhongmi/",
    },
  ],
  // An old book, not a game between people: no players to name.
  people: [],
  cover: "juzhongmi-horse-sacrifice-final",
  places: {
    trap: {
      figures: ["juzhongmi-horse-sacrifice-bait"],
    },
    mistake: {
      figures: ["juzhongmi-horse-sacrifice-mistake"],
    },
    finish: {
      puzzles: [
        "juzhongmi-horse-sacrifice-mate",
        "juzhongmi-horse-sacrifice-two",
      ],
      puzzlesAfter: 1,
      figures: ["juzhongmi-horse-sacrifice-final"],
    },
  },
  figures: [
    {
      // 6.车九进一: the horse on b0 is left for the cannon on b7 (screen b2).
      id: "juzhongmi-horse-sacrifice-bait",
      ply: 11,
      fen: "r1bakab2/3R5/nc2c1n2/p1p1p1p1p/9/9/P1P1P1PrP/1C2C1N2/R8/1NBAKAB2 b",
      marks: [
        { kind: "arrow", from: pt("b7"), to: pt("b0"), color: "red" },
        { kind: "ring", at: pts("b0"), color: "red" },
        { kind: "ring", at: pts("d8 a1"), color: "orange" },
      ],
    },
    {
      // 7...马7退8: the horse goes home, nobody guards e6; 炮五进四 comes.
      id: "juzhongmi-horse-sacrifice-mistake",
      ply: 14,
      fen: "r1bakabn1/3R5/nC2c4/p1p1p1p1p/9/9/P1P1P1PrP/4C1N2/R8/1cBAKAB2 w",
      marks: [
        { kind: "arrow", from: pt("e2"), to: pt("e6"), color: "red" },
        { kind: "ring", at: pts("b7 d8 e2"), color: "orange" },
        { kind: "ring", at: pts("h9"), color: "blue" },
      ],
    },
    {
      // 13.炮八平五: 重炮 — the cannon on e6 checks over the one on e7.
      id: "juzhongmi-horse-sacrifice-final",
      ply: 25,
      fen: "r1bak1bn1/9/n3CR3/p1p1C1p1p/9/9/P1P1P1PrP/6N2/9/1cBAKAB2 b",
      marks: [
        { kind: "ring", at: pts("e7 e6 f7"), color: "orange" },
        { kind: "ring", at: pts("d9"), color: "blue" },
        { kind: "cross", at: pts("e8 f9") },
      ],
    },
  ],
  puzzles: [
    {
      // Mate in one (重炮): unique (puzzle-check: b7e7).
      id: "juzhongmi-horse-sacrifice-mate",
      ply: 24,
      fen: "r1bak1bn1/9/nC3R3/p1p1C1p1p/9/9/P1P1P1PrP/6N2/9/1cBAKAB2 w",
      solution: [xmv("b7e7")],
    },
    {
      // Mate in two: 车四进六 将6平5 炮八平五 (unique first move; none in one).
      id: "juzhongmi-horse-sacrifice-two",
      ply: 22,
      fen: "r1ba1kbn1/9/nC3c3/p1p1C1p1p/9/9/P1P1P1PrP/6N2/5R3/1cBAKAB2 w",
      solution: [xmv("f1f7"), xmv("f9e9"), xmv("b7e7")],
    },
  ],
};
