/**
 * The content pages' words (docs/内容页开发.md): every link points to a page
 * (and section / lesson step) that exists, both languages link to the same
 * places, and the dictionaries line up with the data.
 */
import { describe, expect, it } from "vite-plus/test";
import checkmates from "@/components/features/content/checkmates-xiangqi.content";
import checkmatesChess from "@/components/features/content/checkmates-chess.content";
import scholarsMate from "@/components/features/content/checkmates-scholars-mate.content";
import kingAndRook from "@/components/features/content/king-and-rook.content";
import opera from "@/components/features/content/game-opera-game.content";
import gameGameOfTheCentury from "@/components/features/content/game-game-of-the-century.content";
import gameImmortalGame from "@/components/features/content/game-immortal-game.content";
import gameLegalTrap from "@/components/features/content/game-legal-trap.content";
import gameRetiTartakower from "@/components/features/content/game-reti-tartakower.content";
import gameLaskerThomas from "@/components/features/content/game-lasker-thomas.content";
import gameDongXubinVsXuYinchuan from "@/components/features/content/game-dong-xubin-vs-xu-yinchuan.content";
import gameLiZhipingVsLuQin from "@/components/features/content/game-li-zhiping-vs-lu-qin.content";
import gameJuzhongmiHorseSacrifice from "@/components/features/content/game-juzhongmi-horse-sacrifice.content";
import gamesHub from "@/components/features/content/games.content";
import rulesChess from "@/components/features/content/rules-chess.content";
import rulesShogi from "@/components/features/content/rules-shogi.content";
import rulesXiangqi from "@/components/features/content/rules-xiangqi.content";
import shogiVsChess from "@/components/features/content/shogi-vs-chess.content";
import vs from "@/components/features/content/xiangqi-vs-chess.content";
import forParents from "@/components/features/content/for-parents.content";
import kids from "@/components/features/content/xiangqi-for-kids.content";
import lunar from "@/components/features/content/lunar-new-year.content";
import printables from "@/components/features/printables/printables.content";
import puzzles from "@/components/features/puzzles/puzzles.content";
import tacticsChess from "@/components/features/content/tactics-chess.content";
import tacticsFork from "@/components/features/content/tactics-fork.content";
import openingsChess from "@/components/features/content/openings-chess.content";
import chessTerms from "@/components/features/content/chess-terms.content";
import chessForKids from "@/components/features/content/chess-for-kids.content";
import pieceValues from "@/components/features/content/piece-values.content";
import cheatSheet from "@/components/features/printables/cheat-sheet.content";
import castling from "@/components/features/content/castling.content";
import enPassant from "@/components/features/content/en-passant.content";
import promotion from "@/components/features/content/promotion.content";
import stalemate from "@/components/features/content/stalemate.content";
import ruleTopicUi from "@/components/features/content/rule-topics.content";
import tacticsPin from "@/components/features/content/tactics-pin.content";
import tacticsSkewer from "@/components/features/content/tactics-skewer.content";
import tacticsDiscovered from "@/components/features/content/tactics-discovered.content";
import kingAndQueen from "@/components/features/content/king-and-queen.content";
import xiangqiPieces from "@/components/features/content/xiangqi-pieces.content";
import benefitsOfChess from "@/components/features/content/benefits-of-chess.content";
import historyChess from "@/components/features/content/history-chess.content";
import historyXiangqi from "@/components/features/content/history-xiangqi.content";
import chessStrategy from "@/components/features/content/chess-strategy.content";
import italianGame from "@/components/features/content/italian-game.content";
import openingsXiangqi from "@/components/features/content/openings-xiangqi.content";
import wcc2026 from "@/components/features/content/wcc-2026.content";
import chessProdigies from "@/components/features/content/chess-prodigies.content";
import juditPolgar from "@/components/features/content/judit-polgar.content";
import paulMorphy from "@/components/features/content/paul-morphy.content";
import xiangqiMasters from "@/components/features/content/xiangqi-masters.content";
import mikhailTal from "@/components/features/content/mikhail-tal.content";
import { CHESS_COURSE } from "@/game/learn/chess-course";
import { XIANGQI_COURSE } from "@/game/learn/xiangqi-course";
import { SEO_PAGES } from "@/lib/seo-pages";
import { CHESS_MATES } from "../checkmates/chess";
import { DEFEND_PUZZLES } from "../checkmates/scholars-mate";
import { XIANGQI_MATES } from "../checkmates/xiangqi";
import { FAMOUS_GAMES, gamePath } from "../games";
import { gamePlies } from "../games/labels";
import { linksOf } from "../markup";

type Pair = { zh: string; en: string };

/** Every translated text of a dictionary (`t({ zh, en })`). */
function texts(node: unknown, out: Pair[] = []): Pair[] {
  if (!node || typeof node !== "object") return out;
  const n = node as { nodeType?: string; translation?: Pair };
  if (n.nodeType === "translation" && n.translation) {
    // (plurals: counts, not text with links)
    if (typeof n.translation.zh === "string") out.push(n.translation);
    return out;
  }
  for (const v of Object.values(node)) texts(v, out);
  return out;
}

/** Each famous game's dictionary, by slug (FAMOUS_GAMES). */
const GAME_DICTS: Record<string, typeof opera> = {
  "opera-game": opera,
  "juzhongmi-horse-sacrifice":
    gameJuzhongmiHorseSacrifice as unknown as typeof opera,
  "li-zhiping-vs-lu-qin": gameLiZhipingVsLuQin as unknown as typeof opera,
  "dong-xubin-vs-xu-yinchuan":
    gameDongXubinVsXuYinchuan as unknown as typeof opera,
  "lasker-thomas": gameLaskerThomas as unknown as typeof opera,
  "reti-tartakower": gameRetiTartakower as unknown as typeof opera,
  "legal-trap": gameLegalTrap as unknown as typeof opera,
  "immortal-game": gameImmortalGame as unknown as typeof opera,
  "game-of-the-century": gameGameOfTheCentury as unknown as typeof opera,
};

const DICTS = {
  ...GAME_DICTS,
  gamesHub,
  rulesXiangqi,
  rulesChess,
  rulesShogi,
  shogiVsChess,
  checkmates,
  vs,
  kids,
  forParents,
  lunar,
  printables,
  puzzles,
  checkmatesChess,
  scholarsMate,
  kingAndRook,
  tacticsChess,
  tacticsFork,
  openingsChess,
  chessTerms,
  chessForKids,
  pieceValues,
  cheatSheet,
  // 第四批 A (threads/49.md)
  castling,
  enPassant,
  promotion,
  stalemate,
  ruleTopicUi,
  // 第四批 B (threads/50.md)
  tacticsPin,
  tacticsSkewer,
  tacticsDiscovered,
  kingAndQueen,
  xiangqiPieces,
  benefitsOfChess,
  // History (threads/57.md)
  historyChess,
  // 象棋历史 (threads/58.md)
  historyXiangqi,
  // 第五批 (threads/62.md)
  chessStrategy,
  // 第五批: the Italian Game (threads/63.md)
  italianGame,
  // 第五批 (threads/64.md)
  openingsXiangqi,
  // Players & events (threads/72.md)
  wcc2026,
  // 国际象棋神童 (threads/73.md)
  chessProdigies,
  // 朱迪特·波尔加与传奇女子国际象棋手 (threads/91.md)
  juditPolgar,
  // 保罗·莫菲 (threads/92.md)
  paulMorphy,
  // 中国象棋传奇大师 (threads/74.md)
  xiangqiMasters,
  // 米哈伊尔·塔尔 (threads/93.md)
  mikhailTal,
};

/** Anchors each content page has (section ids, pattern ids…). */
const ANCHORS: Record<string, Set<string>> = {
  "/rules/xiangqi": new Set(rulesXiangqi.content.sections.map((s) => s.id)),
  "/rules/chess": new Set(rulesChess.content.sections.map((s) => s.id)),
  "/checkmates/xiangqi": new Set([
    "basics",
    "spot",
    "next",
    ...XIANGQI_MATES.map((m) => m.id),
  ]),
  "/xiangqi-vs-chess": new Set([
    "table",
    ...vs.content.sections.map((s) => s.id),
  ]),
  ...Object.fromEntries(
    FAMOUS_GAMES.map((g) => [
      gamePath(g),
      new Set([
        "replay",
        "moves",
        "more-games",
        ...GAME_DICTS[g.slug]!.content.sections.map((s) => s.id),
        ...g.puzzles.map((p) => p.id),
      ]),
    ])
  ),
  "/games": new Set([
    "beginner",
    "harder",
    ...FAMOUS_GAMES.map((g) => g.slug),
    ...gamesHub.content.sections.map((s) => s.id),
  ]),
  "/xiangqi-for-kids": new Set([
    "age",
    "order",
    "try",
    "trouble",
    "next",
    ...kids.content.sections.map((s) => s.id),
  ]),
  "/for-parents": new Set([
    "safety",
    "what-you-can-do",
    "contact",
    ...forParents.content.sections.map((s) => s.id),
  ]),
  "/lunar-new-year": new Set([
    "when",
    "activities",
    "classroom",
    "more",
    ...lunar.content.activities.items.map((s) => s.id),
  ]),
  "/printables": new Set([
    "play",
    "coloring",
    "template",
    "certificate",
    "reference",
    ...Object.keys(printables.content.items),
    ...printables.content.sections.map((s) => s.id),
  ]),
};
ANCHORS["/checkmates/chess"] = new Set([
  "basics",
  "stalemate",
  "spot",
  "next",
  ...CHESS_MATES.map((m) => m.id),
]);
ANCHORS["/checkmates/chess/scholars-mate"] = new Set(
  scholarsMate.content.sections.map((s) => s.id)
);
ANCHORS["/endgames/chess/king-and-rook"] = new Set(
  kingAndRook.content.sections.map((s) => s.id)
);
ANCHORS["/tactics/chess"] = new Set([
  "basics",
  "find",
  "practice",
  "next",
  ...tacticsChess.content.tactics.map((t) => t.id),
]);
ANCHORS["/tactics/chess/fork"] = new Set([
  "what",
  "others",
  "defend",
  "puzzles",
  "next",
  ...tacticsFork.content.kinds.map((k) => k.id),
  ...tacticsFork.content.puzzles.map((p) => p.id),
]);
ANCHORS["/openings/chess"] = new Set(
  openingsChess.content.sections.map((s) => s.id)
);
ANCHORS["/puzzles"] = new Set([
  "xiangqi",
  "chess",
  ...Object.keys(puzzles.content.toc),
]);
// 第三批 C (threads/35.md)
ANCHORS["/chess-terms"] = new Set([
  "a-z",
  ...chessTerms.content.items.map((i) => i.id),
  ...chessTerms.content.sections.map((s) => s.id),
]);
ANCHORS["/chess-for-kids"] = new Set([
  "age",
  "order",
  "try",
  "trouble",
  "path",
  "next",
  ...chessForKids.content.sections.map((s) => s.id),
]);
ANCHORS["/chess-piece-values"] = new Set([
  "chess",
  "queen",
  "xiangqi",
  "compare",
  "trades",
  ...pieceValues.content.sections.map((s) => s.id),
]);
ANCHORS["/printables/chess-cheat-sheet"] = new Set([
  "chess",
  "xiangqi",
  ...cheatSheet.content.sections.map((s) => s.id),
]);
// 第四批 A (threads/49.md): sections, 「试一试」 boards (their ids are anchors).
for (const [path, dict] of [
  ["/rules/chess/castling", castling],
  ["/rules/chess/en-passant", enPassant],
  ["/rules/chess/promotion", promotion],
  ["/rules/chess/stalemate", stalemate],
] as const)
  ANCHORS[path] = new Set([
    "quick-answers",
    ...dict.content.sections.map((s) => s.id),
    ...Object.keys(dict.content.tries),
  ]);
// 第四批 B (threads/50.md)
for (const [path, dict] of [
  ["/tactics/chess/pin", tacticsPin],
  ["/tactics/chess/skewer", tacticsSkewer],
  ["/tactics/chess/discovered-attack", tacticsDiscovered],
] as const)
  ANCHORS[path] = new Set([
    "puzzles",
    "quick-answers",
    "next",
    ...dict.content.sections.map((s) => s.id),
    ...dict.content.puzzles.map((p) => p.id),
  ]);
ANCHORS["/endgames/chess/king-and-queen"] = new Set([
  "quick-answers",
  "next",
  ...kingAndQueen.content.sections.map((s) => s.id),
]);
// 第四批 C (threads/51.md)
ANCHORS["/rules/xiangqi/pieces"] = new Set([
  "names",
  "red-black",
  "moves",
  "values",
  "board",
  "sets",
  "try",
  "sources",
  "next",
]);
ANCHORS["/benefits-of-chess"] = new Set([
  "smarter",
  "math",
  "evidence",
  "xiangqi",
  "downsides",
  "tips",
  "try",
  "sources",
  "next",
]);
// History (threads/57.md)
ANCHORS["/history-of-chess"] = new Set([
  "timeline",
  "origin",
  "checkmate",
  "europe",
  "old-pieces",
  "mad-queen",
  "rules",
  "champions",
  "computers",
  "facts",
  "xiangqi",
  "quick-answers",
  "sources",
  "next",
]);
// 象棋历史 (threads/58.md)
ANCHORS["/history-of-xiangqi"] = new Set([
  "timeline",
  "name",
  "early",
  "tang",
  "song",
  "books",
  "river",
  "related",
  "modern",
  "fun",
  "try",
  "quick-answers",
  "sources",
  "next",
  ...historyXiangqi.content.fun.items.map((i) => i.id),
]);
// 第五批 (threads/62.md): sections, the card, 「试一试」 boards.
ANCHORS["/chess-strategy-for-beginners"] = new Set([
  "quick-answers",
  "think-card",
  ...chessStrategy.content.sections.map((s) => s.id),
  ...Object.keys(chessStrategy.content.tries),
]);
// 第五批: the Italian Game (threads/63.md)
ANCHORS["/openings/chess/italian-game"] = new Set([
  "quick-answers",
  ...italianGame.content.sections.map((s) => s.id),
  ...Object.keys(italianGame.content.defends),
  "italian-game-try-f7",
]);
// 第五批 (threads/64.md): sections, the three traps, the 「试一试」 boards.
ANCHORS["/openings/xiangqi"] = new Set([
  ...openingsXiangqi.content.sections.map((s) => s.id),
  "trap-chariot",
  "trap-pawn",
  "trap-center",
  "xq-opening-try-rook",
  "xq-opening-try-pawn",
  "quick-answers",
]);
// Players & events (threads/72.md)
ANCHORS["/players/world-chess-championship-2026"] = new Set([
  "scoreboard",
  "how-it-works",
  "players",
  "game-6",
  "try-it",
  "quick-answers",
  "sources",
  "next",
]);
// 国际象棋神童 (threads/73.md)
ANCHORS["/players/chess-prodigies"] = new Set([
  "what-is-gm",
  "records",
  "youngest-champion",
  "stories",
  "prodigy-game",
  "try-it",
  "carlsen-mate",
  "polgar-mate",
  "for-parents",
  "quick-answers",
  "sources",
  "next",
]);
// 朱迪特·波尔加与传奇女子国际象棋手 (threads/91.md)
ANCHORS["/players/judit-polgar"] = new Set([
  "why-strongest",
  "family-and-gm",
  "kasparov-game",
  "try-it",
  "polgar-oviedo",
  "polgar-chilingirova",
  "champions",
  "lessons",
  "quick-answers",
  "sources",
  "next",
]);
// 保罗·莫菲 (threads/92.md)
ANCHORS["/players/paul-morphy"] = new Set([
  "who-was-morphy",
  "opening-principles",
  "rule-develop",
  "rule-center",
  "rule-castle",
  "paulsen-game",
  "try-it",
  "paulsen-qxf3",
  "baucher-rxh6",
  "quick-answers",
  "sources",
  "next",
]);
// 中国象棋传奇大师 (threads/74.md)
ANCHORS["/players/xiangqi-masters"] = new Set([
  "roster",
  "grandmaster",
  "yang-guanlin",
  "hu-ronghua",
  "lu-qin",
  "xu-yinchuan",
  "tang-dan",
  "wang-linna",
  "world-2025",
  "master-game",
  "try",
  "quick-answers",
  "sources",
  "next",
]);
// 米哈伊尔·塔尔 (threads/93.md)
ANCHORS["/players/mikhail-tal"] = new Set([
  "who-was-tal",
  "why-sacrifices",
  "famous-game",
  "try-it",
  "tal-benko-rh8",
  "tal-smyslov-puzzle",
  "pitfalls",
  "quick-answers",
  "sources",
  "next",
]);
const STEPS: Record<string, Set<string>> = {
  "/learn/xiangqi": new Set(XIANGQI_COURSE.steps.map((s) => s.id)),
  "/learn/chess": new Set(CHESS_COURSE.steps.map((s) => s.id)),
};
const PAGES = new Set(SEO_PAGES.map((p) => p.path));
describe.each(Object.entries(DICTS))("%s", (_, dict) => {
  const pairs = texts(dict.content);

  it("links to pages, sections and lesson steps that exist", () => {
    for (const { zh, en } of pairs)
      for (const href of [...linksOf(zh), ...linksOf(en)]) {
        if (href.startsWith("https://") || href.startsWith("mailto:")) continue;
        const [rest = "", hash] = href.split("#");
        const [path = "", query] = rest.split("?");
        expect(PAGES.has(path), href).toBe(true);
        if (hash) expect(ANCHORS[path]?.has(hash), href).toBe(true);
        const step = new URLSearchParams(query).get("step");
        if (step) expect(STEPS[path]?.has(step), href).toBe(true);
      }
  });

  // A ")" inside a link's address ends the link early (threads/65.md):
  // write it as %29 (Blunder_%28chess%29).
  it("has no parentheses inside link addresses", () => {
    for (const { zh, en } of pairs)
      for (const text of [zh, en])
        expect(text, text).not.toMatch(/\]\([^)\s]*\(/);
  });

  it("links to the same places in both languages", () => {
    for (const { zh, en } of pairs)
      expect(linksOf(zh).sort(), zh).toEqual(linksOf(en).sort());
  });

  it("has both languages everywhere", () => {
    for (const { zh, en } of pairs) {
      expect(zh.trim(), en).not.toBe("");
      expect(en.trim(), zh).not.toBe("");
    }
  });
});

describe("dictionaries match the data", () => {
  it("checkmate patterns are in the order of the puzzles", () => {
    expect(checkmates.content.patterns.map((p) => p.id)).toEqual(
      XIANGQI_MATES.map((m) => m.id)
    );
  });

  it("chess checkmate patterns are in the order of the puzzles", () => {
    expect(checkmatesChess.content.patterns.map((p) => p.id)).toEqual(
      CHESS_MATES.map((m) => m.id)
    );
  });

  it("every defence group of Scholar's Mate has its words", () => {
    const keys = Object.keys(scholarsMate.content.groups).sort();
    const used = [
      ...new Set(DEFEND_PUZZLES.flatMap((p) => p.groups.map((g) => g.key))),
    ].sort();
    expect(used).toEqual(keys);
  });

  it("says 17 moves for the Opera Game, as many as the game has", () => {
    const opera = FAMOUS_GAMES.find((g) => g.slug === "opera-game")!;
    expect(Math.ceil(gamePlies(opera) / 2)).toBe(17);
  });
});

describe.each(FAMOUS_GAMES.map((g) => [g.slug, g] as const))(
  "famous game %s: words",
  (slug, game) => {
    const words = GAME_DICTS[slug]!.content;

    it("has a dictionary, a page and a line on /games", () => {
      expect(GAME_DICTS[slug]).toBeDefined();
      expect(
        Object.keys(gamesHub.content.items),
        "games.content.ts items"
      ).toContain(slug);
      expect(
        SEO_PAGES.find((p) => p.path === gamePath(game))?.article?.plies,
        "SEO_PAGES plies"
      ).toBe(gamePlies(game));
    });

    it("has words for each diagram and puzzle, and places them in its sections", () => {
      expect(Object.keys(words.figures).sort()).toEqual(
        game.figures.map((f) => f.id).sort()
      );
      expect(Object.keys(words.puzzles).sort()).toEqual(
        game.puzzles.map((p) => p.id).sort()
      );
      const sections = new Set(words.sections.map((s) => s.id as string));
      for (const id of Object.keys(game.places))
        expect(sections.has(id), id).toBe(true);
      for (const [id, place] of Object.entries(game.places)) {
        const n = words.sections.find((s) => s.id === id)!.paragraphs.length;
        if (place.puzzlesAfter !== undefined)
          expect(place.puzzlesAfter, id).toBeLessThanOrEqual(n);
      }
    });

    it("tells a story first and links on at the end", () => {
      expect(words.sections[0]!.id).toBe("story");
      expect(words.sections.at(-1)!.id).toBe("next");
    });
  }
);

describe("/games", () => {
  it("lists every game and only those", () => {
    expect(Object.keys(gamesHub.content.items).sort()).toEqual(
      FAMOUS_GAMES.map((g) => g.slug).sort()
    );
  });

  it("every game page is a public page", () => {
    const pages = SEO_PAGES.filter((p) => p.path.startsWith("/games/")).map(
      (p) => p.path
    );
    expect(pages.sort()).toEqual(FAMOUS_GAMES.map(gamePath).sort());
  });
});
