/** Browser resources required by scripts/printables.mjs for PDF and preview export. */
import { loadExtFonts } from "@/lib/ext-fonts";

declare global {
  interface Window {
    /** Font file URLs by role (scripts/printables.mjs). */
    __pgPrintFonts?: Partial<Record<"brush" | "hand" | "cute", string>>;
  }
}

/** Add the whole fonts the script provides (see EN / ZH in print-svg.tsx). */
async function loadPrintFonts() {
  const files = window.__pgPrintFonts ?? {};
  await Promise.all(
    Object.entries(files).map(async ([role, url]) => {
      const face = new FontFace(`PG Print ${role}`, `url(${url})`);
      document.fonts.add(await face.load());
    })
  );
}

/** Load before preparing the pictures and measuring the cheat sheets. */
export async function preparePrintFonts() {
  await Promise.all([loadExtFonts(), loadPrintFonts()]);
}

/** After rendering, wait for the actual SVG glyphs and embedded pictures. */
export async function waitForPrintResources() {
  // Ask each family for all of its characters at once. A full font stack
  // can stop at the first family covering only part of the text.
  const samples = new Map<string, string>();
  for (const el of document.querySelectorAll(".pg-print-page text")) {
    const stack = el.getAttribute("font-family");
    const text = el.textContent;
    if (!stack || !text) continue;
    for (const family of stack.split(",").map((name) => name.trim())) {
      samples.set(family, (samples.get(family) ?? "") + text);
    }
  }
  await Promise.all(
    Array.from(samples, ([family, text]) =>
      document.fonts.load(`40px ${family}`, text).catch(() => [])
    )
  );
  await document.fonts.ready;
  // Repeated pieces use the same data URL. Decode each picture once.
  const urls = new Set<string>();
  for (const img of document.querySelectorAll(".pg-print-page image")) {
    urls.add(img.getAttribute("href") ?? "");
  }
  await Promise.all(Array.from(urls, loadImage));
}

function loadImage(url: string) {
  return new Promise<void>((resolve) => {
    const image = new Image();
    image.onload = image.onerror = () => resolve();
    image.src = url;
  });
}
