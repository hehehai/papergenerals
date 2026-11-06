/**
 * The content pages' words (docs/内容页开发.md): every link points to a page
 * (and section / lesson step) that exists, both languages link to the same
 * places, and the dictionaries line up with the data.
 */
import { describe, expect, it } from "vite-plus/test";
import checkmates from "@/components/features/content/checkmates-xiangqi.content";
import opera from "@/components/features/content/game-opera-game.content";
import rulesChess from "@/components/features/content/rules-chess.content";
import rulesXiangqi from "@/components/features/content/rules-xiangqi.content";
import vs from "@/components/features/content/xiangqi-vs-chess.content";
import forParents from "@/components/features/content/for-parents.content";
import kids from "@/components/features/content/xiangqi-for-kids.content";
import lunar from "@/components/features/content/lunar-new-year.content";
import printables from "@/components/features/printables/printables.content";
import puzzles from "@/components/features/puzzles/puzzles.content";
import { CHESS_COURSE } from "@/game/learn/chess-course";
import { XIANGQI_COURSE } from "@/game/learn/xiangqi-course";
import { SEO_PAGES } from "@/lib/seo-pages";
import { XIANGQI_MATES } from "../checkmates/xiangqi";
import { OPERA_GAME } from "../games/chess/opera-game";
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

const DICTS = {
  rulesXiangqi,
  rulesChess,
  checkmates,
  vs,
  opera,
  kids,
  forParents,
  lunar,
  printables,
  puzzles,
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
  "/games/chess/opera-game": new Set([
    "replay",
    "moves",
    ...opera.content.sections.map((s) => s.id),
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
    ...Object.keys(printables.content.items),
    ...printables.content.sections.map((s) => s.id),
  ]),
};
ANCHORS["/puzzles"] = new Set([
  "xiangqi",
  "chess",
  ...Object.keys(puzzles.content.toc),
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
        if (href.startsWith("https://")) continue;
        const [rest = "", hash] = href.split("#");
        const [path = "", query] = rest.split("?");
        expect(PAGES.has(path), href).toBe(true);
        if (hash) expect(ANCHORS[path]?.has(hash), href).toBe(true);
        const step = new URLSearchParams(query).get("step");
        if (step) expect(STEPS[path]?.has(step), href).toBe(true);
      }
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

  it("the Opera Game has words for each diagram and puzzle", () => {
    expect(Object.keys(opera.content.figures).sort()).toEqual(
      OPERA_GAME.figures.map((f) => f.id).sort()
    );
    expect(Object.keys(opera.content.puzzles).sort()).toEqual(
      OPERA_GAME.puzzles.map((p) => p.id).sort()
    );
  });

  it("says 17 moves, as many as the game has", () => {
    expect(Math.ceil(OPERA_GAME.san.length / 2)).toBe(17);
    expect(
      SEO_PAGES.find((p) => p.path === "/games/chess/opera-game")?.article
        ?.plies
    ).toBe(OPERA_GAME.san.length);
  });
});
