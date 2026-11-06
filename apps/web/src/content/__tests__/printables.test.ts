/**
 * /printables (docs/内容页开发.md §9): every printable has its words, its
 * PDFs (A4 and Letter) and its preview in public/, and printables.json
 * (written by scripts/printables.mjs) knows them all — run the script after
 * adding or changing a sheet.
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vite-plus/test";
import printablesWords from "@/components/features/printables/printables.content";
import { XIANGQI_MATES } from "../checkmates/xiangqi";
import { KIDS_PUZZLE } from "../kids";
import {
  madeFile,
  PAPERS,
  PRINTABLES,
  pdfPath,
  previewPath,
} from "../printables";

const PUBLIC = path.join(__dirname, "../../../public");

describe("printables", () => {
  it.each(PRINTABLES.map((p) => [p.id, p] as const))(
    "%s: files, sizes and words",
    (id, p) => {
      const made = madeFile(id);
      expect(made, `${id} missing from printables.json`).not.toBeNull();
      expect(made!.pages).toBe(p.sheets.length);
      for (const paper of PAPERS) {
        const file = path.join(PUBLIC, pdfPath(id, paper));
        expect(fs.existsSync(file), file).toBe(true);
        const bytes = fs.statSync(file).size;
        expect(bytes).toBe(made!.bytes[paper]);
        // keep downloads light (school networks, phones)
        expect(bytes).toBeLessThan(1_200_000);
        expect(fs.readFileSync(file).subarray(0, 5).toString()).toBe("%PDF-");
      }
      expect(fs.existsSync(path.join(PUBLIC, previewPath(id)))).toBe(true);
      const key = (p.lang ? id.slice(0, -3) : id) as string;
      expect(Object.keys(printablesWords.content.items)).toContain(key);
    }
  );

  it("has no words for a printable that doesn't exist", () => {
    const keys = new Set(
      PRINTABLES.map((p) => (p.lang ? p.id.slice(0, -3) : p.id))
    );
    expect(Object.keys(printablesWords.content.items).sort()).toEqual(
      [...keys].sort()
    );
  });

  it("makes certificates in both languages", () => {
    for (const game of ["xiangqi", "chess"])
      for (const lang of ["zh", "en"])
        expect(
          PRINTABLES.some((p) => p.id === `certificate-${game}-${lang}`)
        ).toBe(true);
  });
});

describe("xiangqi for kids", () => {
  it("uses a puzzle of the checkmates page (its picture exists)", () => {
    expect(XIANGQI_MATES.map((m) => m.id)).toContain(KIDS_PUZZLE);
  });
});
