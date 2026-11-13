/**
 * The press kit's zip (/press/paper-generals-press-kit.zip, docs/SEO.md
 * §15), made at build time from the files in public/press/ — so the zip
 * isn't kept in git next to the very pictures it holds. Also used by
 * scripts/press-kit.mjs (Node runs this file with its types stripped: keep
 * it to plain TypeScript, Node built-ins only) to know the zip's size.
 *
 * Also the open Forest piece set's zip (/pieces/paper-generals-forest-pieces.zip,
 * docs/套装与贴纸开发.md §开放的森林套装), from public/pieces/ (made by
 * tools/piece-export/forest-pack.mjs).
 *
 * The zip is deterministic: same files, same bytes (fixed dates, sorted).
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import type { Plugin } from "vite";

export const PRESS_ZIP = "press/paper-generals-press-kit.zip";
/** The folder inside the zip. */
const ROOT = "paper-generals-press-kit";

/** The files of public/press/ that go into the zip (not the page's previews). */
export function pressKitFiles(pressDir: string): string[] {
  if (!fs.existsSync(pressDir)) return [];
  const out: string[] = [];
  const walk = (rel: string) => {
    for (const e of fs.readdirSync(path.join(pressDir, rel), {
      withFileTypes: true,
    })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(r);
      else if (!r.endsWith(".webp") && !r.endsWith(".zip")) out.push(r);
    }
  };
  walk("");
  return out.sort();
}

export function pressKitZip(pressDir: string): Uint8Array {
  return makeZip(
    pressKitFiles(pressDir).map((f) => ({
      name: `${ROOT}/${f}`,
      data: fs.readFileSync(path.join(pressDir, f)),
    }))
  );
}

export const PIECES_ZIP = "pieces/paper-generals-forest-pieces.zip";
const PIECES_ROOT = "paper-generals-forest-pieces";

/** Everything in public/pieces/ but the zip itself. */
export function piecesFiles(piecesDir: string): string[] {
  if (!fs.existsSync(piecesDir)) return [];
  return (fs.readdirSync(piecesDir, { recursive: true }) as string[])
    .map((f) => f.split(path.sep).join("/"))
    .filter(
      (f) =>
        !f.endsWith(".zip") && fs.statSync(path.join(piecesDir, f)).isFile()
    )
    .sort();
}

export function piecesZip(piecesDir: string): Uint8Array {
  return makeZip(
    piecesFiles(piecesDir).map((f) => ({
      name: `${PIECES_ROOT}/${f}`,
      data: fs.readFileSync(path.join(piecesDir, f)),
    }))
  );
}

/** Vite (production build, client environment): emit the zips. */
export function pressZip(): Plugin {
  return {
    name: "pg-press-zip",
    apply: "build",
    generateBundle: {
      order: "post",
      handler() {
        if (this.environment?.name !== "client") return;
        const pub = this.environment.config.publicDir;
        const dir = path.join(pub, "press");
        if (pressKitFiles(dir).length)
          this.emitFile({
            type: "asset",
            fileName: PRESS_ZIP,
            source: pressKitZip(dir),
          });
        const pieces = path.join(pub, "pieces");
        if (piecesFiles(pieces).length)
          this.emitFile({
            type: "asset",
            fileName: PIECES_ZIP,
            source: piecesZip(pieces),
          });
      },
    },
  };
}

/** A plain zip (deflate for text and SVG, stored for pictures). */
function makeZip(entries: { name: string; data: Buffer }[]): Uint8Array {
  const local: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  // A fixed date (2026-01-01): the same files give the same zip.
  const time = 0;
  const date = ((2026 - 1980) << 9) | (1 << 5) | 1;
  for (const { name, data } of entries) {
    const deflate = /\.(txt|svg|md)$/.test(name);
    const body = deflate ? zlib.deflateRawSync(data, { level: 9 }) : data;
    const crc = zlib.crc32(data);
    const nameBuf = Buffer.from(name, "utf8");
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(20, 4);
    head.writeUInt16LE(0x0800, 6); // UTF-8 names
    head.writeUInt16LE(deflate ? 8 : 0, 8);
    head.writeUInt16LE(time, 10);
    head.writeUInt16LE(date, 12);
    head.writeUInt32LE(crc, 14);
    head.writeUInt32LE(body.length, 18);
    head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(nameBuf.length, 26);
    head.writeUInt16LE(0, 28);
    local.push(head, nameBuf, body);
    const dir = Buffer.alloc(46);
    dir.writeUInt32LE(0x02014b50, 0);
    dir.writeUInt16LE(20, 4);
    dir.writeUInt16LE(20, 6);
    dir.writeUInt16LE(0x0800, 8);
    dir.writeUInt16LE(deflate ? 8 : 0, 10);
    dir.writeUInt16LE(time, 12);
    dir.writeUInt16LE(date, 14);
    dir.writeUInt32LE(crc, 16);
    dir.writeUInt32LE(body.length, 20);
    dir.writeUInt32LE(data.length, 24);
    dir.writeUInt16LE(nameBuf.length, 28);
    dir.writeUInt32LE(offset, 42);
    central.push(dir, nameBuf);
    offset += 30 + nameBuf.length + body.length;
  }
  const dirBuf = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(dirBuf.length, 12);
  end.writeUInt32LE(offset, 16);
  return new Uint8Array(Buffer.concat([...local, dirBuf, end]));
}
