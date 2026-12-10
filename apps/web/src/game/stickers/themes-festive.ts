/**
 * More 一键装扮 themes (spread at the end of `DECOR_THEMES` in themes.ts):
 * 春节、圣诞、生日派对、海盗、万圣节、中秋、酷酷、学霸、萌萌. The three big
 * holidays also use the stickers of more-festival.ts (虎头帽 / 元宝 / 大吉橘,
 * 驯鹿角 / 铃铛 / 拐杖糖 / 雪花, 巫师帽 / 小幽灵 / 小蝙蝠 / 糖果).
 *
 * Every piece type gets 1–3 stickers; 帅/将 the biggest and most, 兵/卒 the
 * smallest, the rest varied so a whole set looks designed. Positions only
 * use the piece's anchors, so the same theme fits characters, wire drawings
 * and classic discs.
 */
import type { SetPieceType, Sticker, StickerId } from "@papergenerals/game";
import { type DecorTheme, type PieceAnchors, placed } from "./themes-kit";

type P = [number, number];
type Dir = -1 | 1;
type Opts = { rot?: number; color?: Sticker["color"] };

/** Width of a sticker's art box (the kit's "84 units" = `placed` width). */
const ART = 84;
/** Half the cut-out of a scale-1 sticker, in canvas units (0.3 · 50/116). */
const HALF = (0.3 * 50) / 116;
const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

/**
 * Put sticker `id` so the point (ax, ay) of its art (sticker units, y down,
 * centre 0,0) lands on canvas point `p`, the art box being `w` wide; then
 * keep the sticker inside the canvas (tall wire drawings, wide characters).
 */
function pin(
  id: StickerId,
  p: P,
  w: number,
  [ax, ay]: P = [0, 0],
  o: Opts = {}
): Sticker {
  const s = placed(id, p, w, { dx: -ax / ART, dy: ay / ART, ...o });
  const m = s.scale * HALF * 0.85;
  const r = (n: number) => Math.round(n * 1000) / 1000;
  return { ...s, x: r(clamp(s.x, m, 1 - m)), y: r(clamp(s.y, m, 1 - m)) };
}

/** Size factor per piece type: 帅 biggest, 兵 smallest. */
const SIZE: Record<SetPieceType, number> = {
  K: 1.12,
  A: 0.96,
  B: 0.96,
  N: 0.92,
  R: 0.92,
  C: 0.92,
  P: 0.84,
  Q: 1.04,
  G: 0.96,
  S: 0.96,
  L: 0.92,
};

/** A prop held beside the body at chest height (`lift` in head widths). */
function prop(
  id: StickerId,
  at: PieceAnchors,
  w: number,
  dir: Dir,
  lift = 0,
  o: Opts = {}
): Sticker {
  const p: P = [
    at.neck[0] + dir * (at.head * 0.42 + w * 0.3),
    at.neck[1] + lift * at.head,
  ];
  return pin(id, p, w, [0, 0], o);
}

/** A little mark above the head, off to one side (sparkles, ?, !). */
const mark = (
  id: StickerId,
  at: PieceAnchors,
  w: number,
  dir: Dir,
  o: Opts = {}
) =>
  pin(
    id,
    [at.top[0] + dir * at.head * 0.55, at.top[1] - at.head * 0.02],
    w,
    [0, 0],
    o
  );

/** Lowest a chest piece may reach: just above a classic disc's top. */
const FLOOR = 0.17;
/**
 * Width for a chest sticker hung from the neck that reaches `drop` art units
 * below its anchor, so it never hides the piece's disc / name.
 */
const fitDown = (at: PieceAnchors, w: number, drop: number) =>
  Math.max(0.08, Math.min(w, ((at.neck[1] - FLOOR) * ART) / drop));

const PARTY = ["#f06595", "#4dabf7", "#fcc419", "#51cf66", "#cc5de8"];
const BALLOON = ["#f03e3e", "#4dabf7", "#fcc419", "#cc5de8", "#51cf66"];
const idx = (t: SetPieceType) => "KABNRCPQ".indexOf(t);

export const FESTIVE_THEMES: DecorTheme[] = [
  {
    id: "spring-festival",
    emoji: "🧧",
    apply: (type, at) => {
      const h = at.head * SIZE[type];
      // 虎头帽: the children's tiger-head hat, a little lower than a crown
      const tiger = (k: number) =>
        pin("tigerhat", at.top, h * k, [0, 12], {
          rot: type === "P" ? 0.1 : 0,
        });
      switch (type) {
        case "K":
          return [
            tiger(1.0),
            prop("lantern", at, h * 0.64, 1, 0),
            prop("yuanbao", at, h * 0.6, -1, -0.12),
            pin("fu", at.neck, fitDown(at, h * 0.5, 68), [0, -24]),
          ];
        case "A":
          return [
            prop("hongbao", at, h * 0.72, 1, 0, { rot: -0.15 }),
            prop("tangerine", at, h * 0.56, -1, -0.05),
          ];
        case "B":
          return [
            tiger(0.95),
            prop("hongbao", at, h * 0.72, -1, 0, { rot: 0.15 }),
          ];
        case "N":
        case "C": {
          const d: Dir = type === "N" ? -1 : 1;
          return [
            prop("firecracker", at, h * 0.85, d, 0.05),
            mark("sparkle", at, h * 0.45, -d as Dir, { color: "#fcc419" }),
          ];
        }
        case "R":
          return [
            prop("lantern", at, h * 0.72, 1, 0.1),
            prop("yuanbao", at, h * 0.6, -1, -0.1),
          ];
        case "Q":
          return [
            prop("lantern", at, h * 0.6, -1, 0.06),
            prop("tangerine", at, h * 0.5, 1, -0.05),
            mark("sparkle", at, h * 0.42, 1, { color: "#fcc419" }),
          ];
        default:
          return [
            tiger(0.95),
            prop("hongbao", at, h * 0.62, 1, 0, { rot: -0.12 }),
          ];
      }
    },
  },
  {
    id: "christmas",
    emoji: "🎄",
    apply: (type, at) => {
      const h = at.head * SIZE[type];
      const hat = pin("santahat", at.top, h * 1.05, [-4, 18], {
        rot: type === "P" ? 0.12 : -0.06,
      });
      const antlers = (k: number) => pin("antlers", at.top, h * k, [0, 30]);
      const flake = (dir: Dir) =>
        mark("snowflake", at, h * 0.4, dir, { rot: 0.2 });
      switch (type) {
        case "K":
          return [
            hat,
            prop("giftbox", at, h * 0.62, 1, -0.1, { color: "#37b24d" }),
            prop("snowman", at, h * 0.62, -1, -0.05),
            flake(1),
          ];
        case "A":
          return [antlers(1.05), prop("candycane", at, h * 0.62, 1, 0)];
        case "R":
          return [hat, prop("giftbox", at, h * 0.65, 1, -0.05), flake(-1)];
        case "B":
          return [hat, prop("snowman", at, h * 0.65, 1)];
        case "C":
          return [hat, prop("bell", at, h * 0.5, -1, 0.05), flake(1)];
        case "N":
          // a reindeer: antlers and a jingle bell on the chest
          return [
            antlers(1.1),
            pin("bell", at.neck, fitDown(at, h * 0.38, 72), [0, -32]),
          ];
        case "Q":
          return [
            hat,
            prop("candycane", at, h * 0.6, 1, 0),
            mark("star", at, h * 0.42, -1, { color: "#fcc419" }),
          ];
        default:
          return [hat];
      }
    },
  },
  {
    id: "birthday",
    emoji: "🎂",
    apply: (type, at) => {
      const h = at.head * SIZE[type];
      const i = idx(type);
      const hat = pin("partyhat", at.top, h * 0.9, [0, 26], {
        rot: i % 2 ? 0.18 : -0.12,
        color: PARTY[i % PARTY.length],
      });
      const balloon = (dir: Dir, k: number) =>
        prop("balloon", at, h * k, dir, 0.3, {
          rot: -dir * 0.15,
          color: BALLOON[(i + (dir > 0 ? 0 : 2)) % BALLOON.length],
        });
      switch (type) {
        case "K":
          return [hat, prop("cake", at, h * 0.66, -1, -0.12), balloon(1, 0.72)];
        case "A":
        case "B":
        case "Q":
          return [hat, balloon(type === "B" ? -1 : 1, 0.7)];
        case "R":
          return [hat, prop("giftbox", at, h * 0.65, 1, -0.05)];
        case "C":
          return [hat, mark("note", at, h * 0.45, 1)];
        case "N":
          return [hat, mark("sparkle", at, h * 0.45, -1)];
        default:
          return [hat];
      }
    },
  },
  {
    id: "pirate",
    emoji: "🏴‍☠️",
    apply: (type, at) => {
      const h = at.head * SIZE[type];
      const hat = pin("piratehat", at.top, h * 1.1, [0, 10], {
        rot: type === "K" ? 0 : -0.08,
      });
      const patch = pin(
        "eyepatch",
        [at.eyes[0] + at.head * 0.2, at.eyes[1]],
        h * 0.85,
        [9, 3],
        { rot: -0.08 }
      );
      const sword = (k: number) => prop("sword", at, h * k, 1, 0.05);
      switch (type) {
        case "K":
          return [hat, patch, sword(0.9)];
        case "A":
        case "C":
          return [hat, patch];
        case "B":
        case "R":
          return [hat, sword(0.75)];
        case "N":
          return [patch, sword(0.75)];
        case "Q":
          return [hat, sword(0.75)];
        default:
          return [
            patch,
            prop("shield", at, h * 0.6, -1, -0.05, { color: "#c92a2a" }),
          ];
      }
    },
  },
  {
    id: "halloween",
    emoji: "🎃",
    apply: (type, at) => {
      const h = at.head * SIZE[type];
      const pumpkin = (k: number, dir: Dir) =>
        prop("pumpkin", at, h * k, dir, -0.1);
      const witch = (k: number) =>
        pin("witchhat", at.top, h * k, [0, 20], {
          rot: type === "K" ? -0.04 : -0.1,
        });
      const ears = pin("catears", at.top, h * 0.95, [0, 26], {
        color: "#343a40",
      });
      const bat = (dir: Dir) =>
        mark("bat", at, h * 0.55, dir, { rot: -dir * 0.15 });
      const ghost = (k: number, dir: Dir) =>
        prop("ghost", at, h * k, dir, 0.05);
      const candy = (k: number, dir: Dir) =>
        prop("candy", at, h * k, dir, -0.08);
      switch (type) {
        case "K":
          return [witch(1.15), pumpkin(0.66, 1), bat(-1)];
        case "A":
          return [ears, ghost(0.6, -1)];
        case "B":
          return [witch(1.05), candy(0.58, 1)];
        case "N":
          return [
            pin("cape", at.neck, fitDown(at, h * 0.9, 62), [0, -20]),
            bat(1),
          ];
        case "R":
          return [pumpkin(0.64, 1), ghost(0.56, -1)];
        case "C":
          return [pumpkin(0.6, -1), bat(1)];
        case "Q":
          return [
            witch(1.05),
            candy(0.52, -1),
            mark("flame", at, h * 0.42, 1, { color: "#be4bdb" }),
          ];
        default:
          return [ears, candy(0.5, 1)];
      }
    },
  },
  {
    id: "mid-autumn",
    emoji: "🥮",
    apply: (type, at) => {
      const h = at.head * SIZE[type];
      const lantern = (k: number, dir: Dir) =>
        prop("lantern", at, h * k, dir, 0.12, { color: "#f08c00" });
      const cake = (k: number, dir: Dir) =>
        prop("mooncake", at, h * k, dir, -0.08);
      const ears = (k: number) =>
        pin("bunnyears", at.top, h * k, [0, 30], { color: "#f8f9fa" });
      switch (type) {
        case "K":
          return [
            cake(0.62, -1),
            lantern(0.68, 1),
            mark("star", at, h * 0.42, -1, { color: "#fcc419" }),
          ];
        case "A":
        case "R":
          return [lantern(0.75, type === "A" ? 1 : -1)];
        case "B":
        case "C":
          return [cake(0.7, type === "B" ? -1 : 1)];
        case "N":
          return [ears(0.9), cake(0.6, 1)];
        case "Q":
          // 嫦娥 and her rabbit's ears, with a lantern
          return [ears(0.85), lantern(0.68, 1)];
        default:
          return [ears(0.85)];
      }
    },
  },
  {
    id: "cool",
    emoji: "😎",
    apply: (type, at) => {
      const h = at.head * SIZE[type];
      const shades = pin("sunglasses", at.eyes, h * 0.95, [0, -1]);
      const chain = (k: number) =>
        pin("necklace", at.neck, fitDown(at, h * k, 55), [0, -10]);
      switch (type) {
        case "K":
          return [shades, chain(0.8), mark("sparkle", at, h * 0.5, 1)];
        case "A":
        case "R":
        case "Q":
          return [shades, chain(0.65)];
        case "C":
          return [shades, mark("flame", at, h * 0.45, -1)];
        case "N":
          return [shades, mark("note", at, h * 0.42, 1)];
        default:
          return [shades];
      }
    },
  },
  {
    id: "scholar",
    emoji: "🎓",
    apply: (type, at) => {
      const h = at.head * SIZE[type];
      const cap = pin("gradcap", at.top, h * 1.0, [0, 18], {
        rot: type === "K" ? 0 : -0.1,
      });
      const specs = pin("glasses", at.eyes, h * 0.8);
      const book = (k: number, dir: Dir) =>
        prop("book", at, h * k, dir, -0.05, { rot: dir * 0.12 });
      switch (type) {
        case "K":
          return [
            cap,
            specs,
            pin("medal", at.neck, fitDown(at, h * 0.55, 66), [0, -26]),
          ];
        case "A":
        case "Q":
          return [specs, book(0.8, 1)];
        case "B":
          return [cap, specs];
        case "N":
          return [specs, mark("question", at, h * 0.42, 1)];
        case "R":
          return [cap, book(0.75, -1)];
        case "C":
          return [specs, mark("exclaim", at, h * 0.42, -1)];
        default:
          return [cap];
      }
    },
  },
  {
    id: "cute",
    emoji: "🐱",
    apply: (type, at) => {
      const h = at.head * SIZE[type];
      const bunny = type === "K" || type === "B" || type === "R";
      const ears = bunny
        ? pin("bunnyears", at.top, h * 0.95, [0, 30])
        : pin("catears", at.top, h * 0.95, [0, 26]);
      const bow = pin("bow", at.neck, h * 0.45, [0, 0], {
        color: bunny ? "#f06595" : "#339af0",
      });
      switch (type) {
        case "K":
          return [ears, bow, mark("heart", at, h * 0.4, 1)];
        case "P":
          return [ears];
        case "N":
        case "C":
          return [ears, mark("heart", at, h * 0.36, type === "N" ? 1 : -1)];
        default:
          return [ears, bow];
      }
    },
  },
];
