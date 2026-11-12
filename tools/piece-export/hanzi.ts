/**
 * 汉字 as outlines: a `TextShaper` for SvgCtx.fillText using the same font
 * file the site writes the classic discs with (马善政 Ma Shan Zheng,
 * OFL-1.1, the Google Fonts TTF pinned in apps/web/scripts/fonts.mjs).
 * The exported SVGs carry the glyph outlines as paths — no font needed.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { WEB, type TextShaper } from "./svg-canvas";

const FONT = {
  family: "Ma Shan Zheng",
  url: "https://raw.githubusercontent.com/google/fonts/406197b91ff39a93061c2c2eeaee67ddf2ae1f0d/ofl/mashanzheng/MaShanZheng-Regular.ttf",
  sha256: "6d2546bb189c732a8ca29af9e22457b152387d158aa459e4ac2ce1e51788b7fb",
};
const cacheDir = path.join(WEB, "node_modules/.cache/pg-fonts");

async function fontFile(): Promise<Buffer> {
  const file = path.join(cacheDir, path.basename(FONT.url));
  const ok = (b: Buffer) =>
    createHash("sha256").update(b).digest("hex") === FONT.sha256;
  if (fs.existsSync(file)) {
    const b = fs.readFileSync(file);
    if (ok(b)) return b;
  }
  const res = await fetch(FONT.url);
  if (!res.ok) throw new Error(`download ${FONT.url}: ${res.status}`);
  const b = Buffer.from(await res.arrayBuffer());
  if (!ok(b)) throw new Error("Ma Shan Zheng: sha256 mismatch");
  fs.mkdirSync(cacheDir, { recursive: true });
  fs.writeFileSync(file, b);
  return b;
}

async function loadHarfbuzz() {
  // harfbuzzjs comes with subset-font (a dependency of apps/web's font script)
  const req = createRequire(
    createRequire(path.join(WEB, "package.json")).resolve("subset-font")
  );
  const entry = req.resolve("harfbuzzjs");
  return (await import(
    pathToFileURL(entry).href
  )) as typeof import("harfbuzzjs");
}

/** Shaper for the brush face (any family string that mentions Ma Shan Zheng). */
export async function brushShaper(): Promise<TextShaper> {
  const hb = await loadHarfbuzz();
  const data = await fontFile();
  const blob = new hb.Blob(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)
  );
  const face = new hb.Face(blob);
  const font = new hb.Font(face);
  const upem = face.upem;
  const ext = font.hExtents();
  return {
    shape(text, family, size) {
      if (!family.includes(FONT.family))
        throw new Error(`no outlines for font ${family} (only ${FONT.family})`);
      const buf = new hb.Buffer();
      buf.addText(text);
      buf.guessSegmentProperties();
      hb.shape(font, buf);
      const k = size / upem;
      let x = 0;
      let d = "";
      const infos = buf.getGlyphInfos();
      const pos = buf.getGlyphPositions();
      infos.forEach((g, i) => {
        const p = pos[i]!;
        const ox = x + p.xOffset;
        const oy = p.yOffset;
        // font units, y up → px, y down
        d += font
          .glyphToPath(g.codepoint)
          .replace(/([MLQCZ])([^MLQCZ]*)/g, (_m, cmd: string, args: string) => {
            const n = args.trim() ? args.trim().split(/[ ,]+/).map(Number) : [];
            const out: string[] = [];
            for (let j = 0; j + 1 < n.length; j += 2)
              out.push(
                `${+((ox + n[j]!) * k).toFixed(2)} ${+(-(oy + n[j + 1]!) * k).toFixed(2)}`
              );
            return cmd + out.join(" ");
          });
        x += p.xAdvance;
      });
      return {
        d,
        width: x * k,
        ascent: ext.ascender * k,
        descent: -ext.descender * k,
      };
    },
  };
}
