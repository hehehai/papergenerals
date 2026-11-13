/**
 * Export piece sets as standalone SVG files (lichess / pychess naming).
 * See ./README.md. Run from apps/web (so tsx picks up its tsconfig paths):
 *
 *   cd apps/web && pnpm exec tsx ../../tools/piece-export/export.ts \
 *     --sets forest,dinos,classic --out /tmp/pg-piece-export
 *
 * Character sets (apps/web/src/game/sets/<id>.ts) are drawn by their own
 * Body code into a recording canvas (./svg-canvas.ts): the same three
 * passes as sets/cutout.ts — ink silhouette, white cut-out border, the
 * colored-pencil art — become three SVG groups, so the paper cut-out look
 * stays fully vector. "classic" = the site's classic pieces: chess
 * silhouettes (chess-glyphs.ts) and 汉字 discs (glyph outlines of the brush
 * font), drawn with the same pencil functions (game/art/pencil.ts).
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { brushShaper } from "./hanzi";
import {
  bboxOf,
  type BBox,
  elementsToSvg,
  roughFor,
  SvgCtx,
  SvgPath2D,
  type TextShaper,
  WEB,
} from "./svg-canvas";

// kit.ts builds `new Path2D(svgString)` at draw time
(globalThis as { Path2D?: unknown }).Path2D = SvgPath2D;

type Side = "r" | "b";
type SetType = "K" | "A" | "B" | "N" | "R" | "C" | "P" | "Q";
interface Pal {
  main: string;
  light: string;
  dark: string;
  line: string;
}

const SRC = path.join(WEB, "src/game");
const imp = (rel: string) => import(pathToFileURL(path.join(SRC, rel)).href);

// ---------------------------------------------------------------- CLI

const args = process.argv.slice(2);
const opt = (name: string, def: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1]! : def;
};
const flag = (name: string) => args.includes(`--${name}`);
const OUT = path.resolve(opt("out", "/tmp/pg-piece-export"));
const SETS = opt("sets", "forest,dinos,classic").split(",").filter(Boolean);
const DIGITS = +opt("digits", "1");
const SIZE = 45; // viewBox: lichess' 45 × 45
const PAD = +opt("pad", "1.2"); // margin inside the square
const PALETTE = opt("palette", "site"); // site (red / blue) | bw (ivory / ink)

const CHESS: { file: string; type: SetType; side: Side }[] = (
  ["w", "b"] as const
).flatMap((c) =>
  (["K", "Q", "R", "B", "N", "P"] as const).map((t) => ({
    file: `${c}${t}.svg`,
    type: t,
    side: c === "w" ? ("r" as const) : ("b" as const),
  }))
);
// pychess-variants static/images/pieces/xiangqi/<set>/: red_king.svg …
const XQ_NAMES: Record<Exclude<SetType, "Q">, string> = {
  K: "king",
  A: "advisor",
  B: "elephant",
  N: "horse",
  R: "chariot",
  C: "cannon",
  P: "pawn",
};
const XIANGQI = (["r", "b"] as const).flatMap((side) =>
  (Object.keys(XQ_NAMES) as Exclude<SetType, "Q">[]).map((t) => ({
    file: `${side === "r" ? "red" : "black"}_${XQ_NAMES[t]}.svg`,
    type: t as SetType,
    side,
  }))
);
const HANZI: Record<Side, Record<string, string>> = {
  r: { K: "帅", A: "仕", B: "相", N: "马", R: "车", C: "炮", P: "兵" }, // i18n-keep
  b: { K: "将", A: "士", B: "象", N: "马", R: "车", C: "炮", P: "卒" }, // i18n-keep
};

/** Ivory / ink pencils for a chess-style white vs black (option --palette bw). */
const BW: Record<Side, Pal> = {
  r: { main: "#c9bfae", light: "#fbf6ea", dark: "#8f8573", line: "#4a4238" },
  b: { main: "#3b3742", light: "#9893a0", dark: "#1d1b22", line: "#141218" },
};

// ---------------------------------------------------------------- drawing

interface Drawn {
  layers: { els: SvgCtx["els"]; clips: SvgCtx["clips"] }[];
  /** Extent used for fitting (mockup units). */
  box: BBox;
}

const seedOf = (type: string, side: Side) =>
  (type.charCodeAt(0) * 131 + (side === "r" ? 7 : 911)) % 2_000_000;

async function characterDrawer(id: string) {
  const { default: def } = await imp(`sets/${id}.ts`);
  const kit = await imp("sets/kit.ts");
  const { CUT_INK, PAPER_WHITE } = await imp("cutout.ts");
  // as in sets/cutout.ts
  const BORDER = 3.2;
  const OUTLINE = 1.1;
  const coveredBody = covered(kit);
  return (type: SetType | "covered", side: Side): Drawn => {
    const pass = (mode: "art" | "sil", grow = 0, color = "#000") => {
      const ctx = new SvgCtx();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      const pen = {
        ctx,
        rc: roughFor(ctx),
        mode,
        grow,
        seed: seedOf(type, side),
      };
      const pal: Pal =
        PALETTE === "bw" ? BW[side] : (def.palette?.(side) ?? kit.PAL[side]);
      if (type === "covered") coveredBody(pen, pal);
      else def.bodies[type](pen, pal, side);
      return ctx;
    };
    const outer = pass("sil", 2 * (BORDER + OUTLINE), CUT_INK);
    const inner = pass("sil", 2 * BORDER, PAPER_WHITE);
    const art = pass("art");
    return {
      layers: [outer, inner, art].map((c) => ({ els: c.els, clips: c.clips })),
      box: bboxOf(outer.els),
    };
  };
}

/**
 * The face-down piece of 揭棋 (Jieqi; pychess red_covered / black_covered):
 * a round paper token in the side colour with a cream centre, a ring of
 * little dots and a sprig of three leaves — no character, so it gives
 * nothing away. Drawn with the set kit, so it gets the same ink outline,
 * white cut-out edge and colored-pencil hatching as the figures.
 */
/** `kit`: the module sets/kit.ts (imported at run time, so untyped here). */
function covered(kit: Record<string, any>) {
  const { blob, E, plain, dot, group, LEAF, WOOD } = kit;
  const CX = 0;
  const CY = -44;
  const leaf = (pen: unknown, rot: number, len: number, w: number) =>
    group(pen, CX, CY + 6, rot, () => {
      const d = `M0,0 Q${w},${-len * 0.45} 0,${-len} Q${-w},${-len * 0.45} 0,0 Z`;
      blob(pen, d, {
        fill: LEAF.fill,
        light: LEAF.light,
        stroke: LEAF.line,
        sw: 1.5,
        gap: 2.4,
      });
      plain(pen, `M0,-2 L0,${-len + 4}`, LEAF.line, 1);
    });
  return (pen: unknown, p: Pal) => {
    blob(pen, E(CX, CY, 44, 44), {
      fill: p.main,
      light: p.light,
      stroke: p.line,
      sw: 2.2,
      gap: 4,
    });
    blob(pen, E(CX, CY, 32, 32), {
      light: "#f7f1e3",
      stroke: p.line,
      sw: 1.5,
    });
    // the ring of dots on the coloured band
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      dot(
        pen,
        CX + Math.cos(a) * 38,
        CY + Math.sin(a) * 38,
        2.3,
        2.3,
        "#f7f1e3",
        0.95
      );
    }
    // a little stem and three leaves
    blob(
      pen,
      `M${CX},${CY + 20} C${CX - 1},${CY + 12} ${CX + 1},${CY + 9} ${CX},${CY + 6}`,
      {
        stroke: WOOD.line,
        sw: 2.2,
      }
    );
    leaf(pen, -0.95, 22, 8);
    leaf(pen, 0.95, 22, 8);
    leaf(pen, 0, 27, 9.5);
  };
}

async function classicDrawer(kind: "disc" | "glyph", shaper: TextShaper) {
  const pencil = await imp("art/pencil.ts");
  const pieces = await imp("art/pieces.ts");
  const { FONTS } = await imp("art/fonts.ts");
  return (type: SetType, side: Side, variant: "chess" | "xiangqi"): Drawn => {
    pencil.setSeed(seedOf(type, side) + (variant === "chess" ? 1 : 2));
    const ctx = new SvgCtx(shaper);
    const c = ctx as unknown as CanvasRenderingContext2D;
    if (kind === "glyph") {
      pieces.chessGlyph(c, type, side, 128, 128, 256);
      return {
        layers: [{ els: ctx.els, clips: ctx.clips }],
        box: bboxOf(ctx.els),
      };
    }
    // the disc of art/pieces.ts discFace(), on a round sheet of paper
    // instead of the square texture (the 3D cylinder cuts that)
    const col = pencil.sideColor(side);
    ctx.fillStyle = "#f7f1e3";
    ctx.beginPath();
    ctx.arc(128, 128, 119, 0, Math.PI * 2);
    ctx.fill();
    pencil.hatch(
      c,
      (k: CanvasRenderingContext2D) => k.arc(128, 128, 118, 0, 6.29),
      [0, 0, 256, 256],
      {
        color: col,
        spacing: 9,
        alpha: 0.13,
        width: 3,
      }
    );
    pencil.pencilCircle(c, 128, 128, 112, { color: col, width: 7 });
    pencil.pencilCircle(c, 128, 128, 92, {
      color: col,
      width: 3.5,
      alpha: 0.7,
    });
    if (variant === "chess") pieces.chessGlyph(c, type, side, 128, 130, 148);
    else
      pencil.scrawl(c, HANZI[side][type]!, 128, 134, {
        size: 120,
        font: FONTS.brush,
        color: side === "r" ? pencil.INK.rDeep : pencil.INK.bDeep,
        alpha: 1,
      });
    return {
      layers: [{ els: ctx.els, clips: ctx.clips }],
      box: { x0: 4, y0: 4, x1: 252, y1: 252 },
    };
  };
}

/**
 * A small 汉字 disc for the corner of a character piece (xiangqi-hanzi/):
 * the site always stands its figures on a disc with the character.
 */
async function hanziBadge(
  shaper: TextShaper,
  side: Side,
  type: SetType,
  cx: number,
  cy: number,
  r: number
) {
  const pencil = await imp("art/pencil.ts");
  const { FONTS } = await imp("art/fonts.ts");
  pencil.setSeed(seedOf(type, side) + 3);
  const ctx = new SvgCtx(shaper);
  const c = ctx as unknown as CanvasRenderingContext2D;
  const k = r / 112;
  const col = pencil.sideColor(side);
  ctx.fillStyle = "#2b2420";
  ctx.beginPath();
  ctx.arc(cx, cy, r + 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f7f1e3";
  ctx.beginPath();
  ctx.arc(cx, cy, r + 0.6, 0, Math.PI * 2);
  ctx.fill();
  pencil.pencilCircle(c, cx, cy, r * 0.88, {
    color: col,
    width: 9 * k,
    amp: 0.15,
    passes: 1,
  });
  pencil.scrawl(c, HANZI[side][type]!, cx, cy + 4 * k, {
    size: 150 * k,
    font: FONTS.brush,
    color: side === "r" ? pencil.INK.rDeep : pencil.INK.bDeep,
    alpha: 1,
  });
  return { els: ctx.els, clips: ctx.clips };
}

// ---------------------------------------------------------------- output

function svgFile(
  layers: Drawn["layers"],
  fit: { s: number; tx: number; ty: number },
  extra: Drawn["layers"] = []
) {
  const { defs, body } = elementsToSvg(layers, DIGITS);
  const x = elementsToSvg(extra, 2);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}" style="color-scheme:light only">` +
    (defs || x.defs ? `<defs>${defs}${x.defs}</defs>` : "") +
    `<g transform="matrix(${+fit.s.toFixed(5)} 0 0 ${+fit.s.toFixed(5)} ${+fit.tx.toFixed(3)} ${+fit.ty.toFixed(3)})" stroke-linecap="round" stroke-linejoin="round">${body}</g>` +
    (x.body
      ? `<g stroke-linecap="round" stroke-linejoin="round">${x.body}</g>`
      : "") +
    `</svg>\n`
  );
}

/**
 * One scale for the pieces of a game (they keep their relative heights;
 * the tallest fills the square), only a piece too wide for it is shrunk on
 * its own. Each piece is centred horizontally on its own extent, all stand
 * on one baseline near the bottom (or are centred: discs).
 */
function fitAll(drawn: Drawn[], centreY = false) {
  const avail = SIZE - 2 * PAD;
  const H = Math.max(...drawn.map((d) => d.box.y1 - d.box.y0));
  return drawn.map((d) => {
    const s = Math.min(avail / H, avail / (d.box.x1 - d.box.x0));
    return {
      s,
      tx: SIZE / 2 - ((d.box.x0 + d.box.x1) / 2) * s,
      ty: centreY
        ? SIZE / 2 - ((d.box.y0 + d.box.y1) / 2) * s
        : SIZE - PAD - d.box.y1 * s,
    };
  });
}

function write(dir: string, file: string, svg: string) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, file), svg);
}

async function main() {
  const shaper = await brushShaper();
  const report: string[] = [];
  for (const id of SETS) {
    const t0 = Date.now();
    const dir = path.join(OUT, PALETTE === "site" ? id : `${id}-${PALETTE}`);
    fs.rmSync(dir, { recursive: true, force: true });
    if (id === "classic") {
      const disc = await classicDrawer("disc", shaper);
      const glyph = await classicDrawer("glyph", shaper);
      // chess: bare silhouettes (chess/) and on discs (chess-disc/)
      const g = CHESS.map((p) => glyph(p.type, p.side, "chess"));
      fitAll(g).forEach((f, i) =>
        write(path.join(dir, "chess"), CHESS[i]!.file, svgFile(g[i]!.layers, f))
      );
      const dc = CHESS.map((p) => disc(p.type, p.side, "chess"));
      fitAll(dc, true).forEach((f, i) =>
        write(
          path.join(dir, "chess-disc"),
          CHESS[i]!.file,
          svgFile(dc[i]!.layers, f)
        )
      );
      const dx = XIANGQI.map((p) => disc(p.type, p.side, "xiangqi"));
      fitAll(dx, true).forEach((f, i) =>
        write(
          path.join(dir, "xiangqi"),
          XIANGQI[i]!.file,
          svgFile(dx[i]!.layers, f)
        )
      );
    } else {
      const draw = await characterDrawer(id);
      const types: SetType[] = ["K", "A", "B", "N", "R", "C", "P", "Q"];
      const all = (["r", "b"] as const).flatMap((side) =>
        types.map((type) => ({ type, side, d: draw(type, side) }))
      );
      const d0 = (type: SetType, side: Side) =>
        all.find((a) => a.type === type && a.side === side)!.d;
      // each game fitted on its own (the wide cannon does not shrink chess)
      const chessFit = fitAll(CHESS.map((p) => d0(p.type, p.side)));
      const xqFit = fitAll(XIANGQI.map((p) => d0(p.type, p.side)));
      const get = (type: SetType, side: Side, game: "chess" | "xiangqi") => {
        const list = game === "chess" ? CHESS : XIANGQI;
        const i = list.findIndex((p) => p.type === type && p.side === side);
        return {
          d: d0(type, side),
          f: (game === "chess" ? chessFit : xqFit)[i]!,
        };
      };
      for (const p of CHESS) {
        const { d, f } = get(p.type, p.side, "chess");
        write(path.join(dir, "chess"), p.file, svgFile(d.layers, f));
      }
      // 揭棋 face-down pieces, the same size as the tallest figure
      const cov = (["r", "b"] as const).map((side) => ({
        side,
        d: draw("covered", side),
      }));
      const covFit = fitAll(
        cov.map((c) => c.d),
        true
      ).map((f) => ({
        ...f,
        s: f.s * 0.94,
        tx: SIZE / 2 - (SIZE / 2 - f.tx) * 0.94,
        ty: SIZE / 2 - (SIZE / 2 - f.ty) * 0.94,
      }));
      cov.forEach((c, i) => {
        const file = `${c.side === "r" ? "red" : "black"}_covered.svg`;
        const svg = svgFile(c.d.layers, covFit[i]!);
        write(path.join(dir, "xiangqi"), file, svg);
        if (!flag("no-hanzi"))
          write(path.join(dir, "xiangqi-hanzi"), file, svg);
      });
      for (const p of XIANGQI) {
        const { d, f } = get(p.type, p.side, "xiangqi");
        write(path.join(dir, "xiangqi"), p.file, svgFile(d.layers, f));
        if (!flag("no-hanzi")) {
          // figure a bit smaller, towards the top left; the 汉字 disc in
          // the bottom-right corner
          const k = 0.82;
          const [px, py] = [8, 4];
          const small = {
            s: f.s * k,
            tx: px + k * (f.tx - px),
            ty: py + k * (f.ty - py),
          };
          const badge = await hanziBadge(
            shaper,
            p.side,
            p.type,
            SIZE - 11,
            SIZE - 11,
            9.6
          );
          write(
            path.join(dir, "xiangqi-hanzi"),
            p.file,
            svgFile(d.layers, small, [badge])
          );
        }
      }
    }
    // sizes
    const files = fs
      .readdirSync(dir, { recursive: true })
      .map(String)
      .filter((f) => f.endsWith(".svg"));
    const sizes = files.map((f) => fs.statSync(path.join(dir, f)).size);
    report.push(
      `${path.basename(dir)}: ${files.length} files, ${(Math.min(...sizes) / 1024).toFixed(1)}–${(Math.max(...sizes) / 1024).toFixed(1)} KB, total ${(sizes.reduce((a, b) => a + b, 0) / 1024).toFixed(0)} KB (${Date.now() - t0} ms)`
    );
  }
  console.log(report.join("\n"));
  console.log(`→ ${OUT}`);
}

await main();
