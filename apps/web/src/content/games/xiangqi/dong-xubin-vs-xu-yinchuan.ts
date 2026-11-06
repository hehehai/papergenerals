/**
 * 董旭彬 先负 许银川 / Dong Xubin vs Xu Yinchuan: 2000 年（环球药业杯）全国象棋
 * 个人赛, 安徽蚌埠, November 2000 (东萍: 第 7 轮, 2000-11-13, 男子甲组 — one
 * source only, not shown on the page). Opening A30 飞相对左过宫炮.
 *
 * Moves: 象棋巫师 xqbase gameid=31 (jsboard ICCS and Chinese notation) and
 * 东萍象棋网 view_m_7494 (DhtmlXQ movelist): identical, 62 plies. Our engine
 * ends it in checkmate (车7平6: two black chariots and a horse); 东萍 marks
 * the game 「认负」 — Red resigned at (or as) the mate came; the board is mate.
 * Words: game-dong-xubin-vs-xu-yinchuan.content.ts. Draft
 * (drafts/dong-xubin-vs-xu-yinchuan/notes.md).
 */
import { pt, pts, xmv } from "../../coords";
import type { XiangqiFamousGame } from "../types";

export const DONG_XUBIN_VS_XU_YINCHUAN: XiangqiFamousGame = {
  slug: "dong-xubin-vs-xu-yinchuan",
  variant: "xiangqi",
  level: "harder",
  moves:
    "g0e2 h7d7 c3c4 h9g7 h0i2 i9h9 i0h0 h9h5 h2g2 h5d5 b0c2 b9c7 h0h4 c9e7 f0e1 g6g5 i3i4 a9a8 b2a2 c6c5 a0b0 b7b9 b0b6 b9c9 c4c5 d5c5 c2b4 g7f5 h4f4 d7d8 i2h4 g5g4 f4g4 d8d1 a2c2 a8h8 h4g6 h8h0 e1f0 f9e8 g6f8 g9i7 f8e6 c7e6 c2c9 e7c9 b6e6 f5h4 g2g0 h4i2 g4f4 i2g1 e0e1 d1a1 e2c4 h0g0 b4a6 c5b5 e1f1 b5b1 f1f2 g0f0",
  tags: {
    Event: "2000年环球药业杯全国象棋个人赛（男子甲组）", // i18n-keep: the source as it names itself / PGN tag
    Site: "安徽蚌埠", // i18n-keep: the source as it names itself / PGN tag
    Date: "2000.11",
    Red: "董旭彬（上海浦东）", // i18n-keep: the source as it names itself / PGN tag
    Black: "许银川（广东）", // i18n-keep: the source as it names itself / PGN tag
    Result: "0-1",
    Opening: "A30 飞相对左过宫炮", // i18n-keep: the source as it names itself / PGN tag
  },
  result: "0-1",
  end: "checkmate",
  sources: [
    {
      name: "象棋巫师棋谱仓库：上海浦东 董旭彬 先负 广东 许银川", // i18n-keep: the source as it names itself / PGN tag
      url: "https://www.xqbase.com/xqbase/?gameid=31",
    },
    {
      name: "东萍象棋网：董旭彬 负 许银川（2000年环球药业杯全国象棋个人赛）", // i18n-keep: the source as it names itself / PGN tag
      url: "https://www.dpxq.com/hldcg/search/view_m_7494.html",
    },
    {
      name: "新浪体育（新华网）：全国象棋个人赛结束 胡荣华第十四次登顶（2000-11-18）", // i18n-keep: the source as it names itself / PGN tag
      url: "https://sports.sina.com.cn/o/1895558.shtml",
    },
    {
      name: "Wikipedia: Xu Yinchuan",
      url: "https://en.wikipedia.org/wiki/Xu_Yinchuan",
    },
  ],
  people: [
    { name: "Dong Xubin" },
    {
      name: "Xu Yinchuan",
      sameAs: "https://en.wikipedia.org/wiki/Xu_Yinchuan",
    },
  ],
  cover: "dong-xubin-vs-xu-yinchuan-final",
  places: {
    turn: {
      figures: [
        "dong-xubin-vs-xu-yinchuan-net",
        "dong-xubin-vs-xu-yinchuan-open-file",
      ],
    },
    finish: {
      puzzles: ["dong-xubin-vs-xu-yinchuan-mate"],
      puzzlesAfter: 1,
      figures: ["dong-xubin-vs-xu-yinchuan-final"],
    },
  },
  figures: [
    {
      // 28...车8平7: black rook, horse and cannon on Red's bottom two rows;
      // the red horse on b4 still closes the b-file.
      id: "dong-xubin-vs-xu-yinchuan-net",
      ply: 56,
      fen: "2bak4/4a4/8b/p3R3p/2r6/1NB2R2P/P3P1P2/9/c3K1n2/2BA1Ar2 w",
      marks: [
        { kind: "ring", at: pts("g0 g1 a1"), color: "orange" },
        { kind: "ring", at: pts("e1"), color: "red" },
        { kind: "ring", at: pts("b4"), color: "green" },
      ],
    },
    {
      // 29.马八进九: the horse leaves b4 and the b-file opens for 车3平2, 车2进4.
      id: "dong-xubin-vs-xu-yinchuan-open-file",
      ply: 57,
      fen: "2bak4/4a4/8b/N3R3p/2r6/2B2R2P/P3P1P2/9/c3K1n2/2BA1Ar2 b",
      marks: [
        {
          kind: "arrow",
          from: pt("c5"),
          to: pt("b1"),
          via: pt("b5"),
          color: "red",
        },
        { kind: "ring", at: pts("a6"), color: "blue" },
      ],
    },
    {
      // 31...车7平6#: f0 rook checks, b1 rook holds row 1, g1 horse covers e2.
      id: "dong-xubin-vs-xu-yinchuan-final",
      ply: 62,
      fen: "2bak4/4a4/8b/N3R3p/9/2B2R2P/P3P1P2/5K3/cr4n2/2BA1r3 w",
      marks: [
        { kind: "ring", at: pts("f0 b1 g1"), color: "orange" },
        { kind: "ring", at: pts("f2"), color: "red" },
        { kind: "cross", at: pts("e2 f1") },
      ],
    },
  ],
  puzzles: [
    {
      // Black to move, mate in one: 车7平6 (unique, puzzle-check).
      id: "dong-xubin-vs-xu-yinchuan-mate",
      ply: 61,
      fen: "2bak4/4a4/8b/N3R3p/9/2B2R2P/P3P1P2/5K3/cr4n2/2BA1Ar2 b",
      solution: [xmv("g0f0")],
    },
  ],
};
