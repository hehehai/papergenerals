/**
 * 李智屏 先胜 吕钦 / Li Zhiping vs Lü Qin: 2004 年（将军杯）全国象棋甲级联赛,
 * 湖北（中盐宏博）主场对广东（王老吉）, 宜昌, July 2004. Round and day differ
 * between the sources (象棋巫师: 第10轮, 2004-07-21, 湖北宜昌; 东萍: 第08轮,
 * 2004-07-07, 第01台; 广象网: 第10轮), so the page gives only "July 2004,
 * Yichang". Opening A36 飞相对进7卒. Black resigned after 17.炮二进五: Red
 * mates in two more moves whatever Black does (checked).
 *
 * Moves: 象棋巫师 xqbase gameid=3152 and 广象网 gdchess (MOVE_STR) are
 * identical, 33 plies. 东萍 view_m_11846 has Black's 12th and 13th moves
 * the other way round (12…车6平5 13.前车平二 炮8平9) — same position after
 * move 13; we follow the two that agree.
 * Words: game-li-zhiping-vs-lu-qin.content.ts. Draft
 * (drafts/li-zhiping-vs-lu-qin/notes.md).
 */
import { pt, pts, xmv } from "../../coords";
import type { XiangqiFamousGame } from "../types";

export const LI_ZHIPING_VS_LU_QIN: XiangqiFamousGame = {
  slug: "li-zhiping-vs-lu-qin",
  variant: "xiangqi",
  level: "harder",
  moves:
    "g0e2 g6g5 b0a2 h9g7 a0a1 b9c7 h0f1 a9a8 i0g0 a8f8 g3g4 g5g4 g0g4 f8f3 f1d2 g7f5 a1g1 c7e8 b2b6 e8g7 d2e4 e6e5 e4g5 h7i7 g4h4 f3e3 b6i6 g7i6 g5f7 e9e8 h4h8 e8e7 h2h7",
  tags: {
    Event: "2004年将军杯全国象棋甲级联赛（湖北中盐宏博—广东王老吉）", // i18n-keep: the source as it names itself / PGN tag
    Site: "湖北宜昌", // i18n-keep: the source as it names itself / PGN tag
    Date: "2004.07",
    Red: "李智屏（湖北）", // i18n-keep: the source as it names itself / PGN tag
    Black: "吕钦（广东）", // i18n-keep: the source as it names itself / PGN tag
    Result: "1-0",
    Opening: "A36 飞相对进7卒", // i18n-keep: the source as it names itself / PGN tag
  },
  result: "1-0",
  end: "resign",
  sources: [
    {
      name: "象棋巫师棋谱仓库：湖北 李智屏 先胜 广东 吕钦", // i18n-keep: the source as it names itself / PGN tag
      url: "https://www.xqbase.com/xqbase/?gameid=3152",
    },
    {
      name: "广象网：李智屏 先胜 吕钦（2004年将军杯全国象棋甲级联赛）", // i18n-keep: the source as it names itself / PGN tag
      url: "https://www.gdchess.com/xqgame/gview.asp?id=002004D2DCBEE9&m=1",
    },
    {
      name: "东萍象棋网：李智屏 胜 吕钦（2004年将军杯全国象棋甲级联赛）", // i18n-keep: the source as it names itself / PGN tag
      url: "http://www.dpxq.com/hldcg/search/view_m_11846.html",
    },
    {
      name: "搜狐体育（武汉晚报）：「巅峰之战」汪洋立功 象甲湖北广东二次握手（2005-06-30）", // i18n-keep: the source as it names itself / PGN tag
      url: "https://sports.sohu.com/20050630/n226139993.shtml",
    },
    {
      name: "Wikipedia: Lü Qin",
      url: "https://en.wikipedia.org/wiki/L%C3%BC_Qin",
    },
  ],
  people: [
    { name: "Li Zhiping" },
    { name: "Lü Qin", sameAs: "https://en.wikipedia.org/wiki/L%C3%BC_Qin" },
  ],
  cover: "li-zhiping-vs-lu-qin-final",
  places: {
    bait: {
      figures: ["li-zhiping-vs-lu-qin-bait"],
    },
    attack: {
      figures: ["li-zhiping-vs-lu-qin-check", "li-zhiping-vs-lu-qin-final"],
      puzzles: ["li-zhiping-vs-lu-qin-finish"],
      puzzlesAfter: 1,
    },
  },
  figures: [
    {
      // 14.炮八平一: the cannon takes a pawn where the black horse can take it (the red horse on g5 could take back).
      id: "li-zhiping-vs-lu-qin-bait",
      ply: 27,
      fen: "2bakab1r/9/1c4n1c/p1p5C/4pnN2/7R1/P1P1r3P/N3B2C1/6R2/2BAKA3 b",
      marks: [
        {
          kind: "arrow",
          from: pt("g7"),
          to: pt("i6"),
          via: pt("h7"),
          color: "red",
        },
        { kind: "ring", at: pts("i6"), color: "red" },
        { kind: "ring", at: pts("g5 h4 h2"), color: "orange" },
      ],
    },
    {
      // 15.马三进四: the first check; the horse left g7, so the 7th file is empty.
      id: "li-zhiping-vs-lu-qin-check",
      ply: 29,
      fen: "2bakab1r/9/1c3N2c/p1p5n/4pn3/7R1/P1P1r3P/N3B2C1/6R2/2BAKA3 b",
      marks: [
        {
          kind: "arrow",
          from: pt("g5"),
          to: pt("f7"),
          via: pt("g6"),
          color: "orange",
        },
        { kind: "ring", at: pts("f7"), color: "orange" },
        { kind: "dots", at: pts("g7"), color: "red" },
      ],
    },
    {
      // 17.炮二进五: cannon h7 checks over the horse f7; rook h8 holds row 8.
      id: "li-zhiping-vs-lu-qin-final",
      ply: 33,
      fen: "2ba1ab1r/7R1/1c2kN1Cc/p1p5n/4pn3/9/P1P1r3P/N3B4/6R2/2BAKA3 b",
      marks: [
        { kind: "ring", at: pts("h7 f7 h8"), color: "orange" },
        { kind: "cross", at: pts("e8 d7") },
      ],
    },
  ],
  puzzles: [
    {
      // 炮二进五 is the only move that wins within three red moves
      // (whatever Black does). The game stops here (Black resigned); the
      // board then plays the natural 将5平6 (taking the horse), and
      // 车一平三 is the only mate.
      id: "li-zhiping-vs-lu-qin-finish",
      ply: 32,
      fen: "2ba1ab1r/7R1/1c2kN2c/p1p5n/4pn3/9/P1P1r3P/N3B2C1/6R2/2BAKA3 w",
      solution: [xmv("h2h7"), xmv("e7f7"), xmv("g1g7")],
      mateIn: 3,
    },
  ],
};
