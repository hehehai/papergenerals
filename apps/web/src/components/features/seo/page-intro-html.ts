/**
 * Server only: the HTML of a page summary (page-intro.tsx). Imported behind
 * `import.meta.env.SSR`, so neither this file nor the dictionary it reads
 * statically ends up in the browser bundle.
 */
import { getIntlayer } from "intlayer";
import { type AppLocale, localizedPath } from "@/lib/i18n";

export type IntroKind = "ai" | "workshop" | "xiangqi" | "chess" | "shogi";

const esc = (s: unknown) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Only the reading font (system fonts for Chinese): text in the handwriting
// faces would make the browser download their large character subsets for
// a summary that sits below the loader.
const LINK =
  "dd-focus font-read text-[1rem] text-crayon-blue underline decoration-dashed underline-offset-4";

export function introHtml(kind: IntroKind, locale: AppLocale): string {
  const c = getIntlayer("page-intro", locale);
  const lesson = kind === "xiangqi" || kind === "chess" || kind === "shogi";
  const page =
    kind === "ai"
      ? { ...c.ai, list: c.ai.points }
      : kind === "workshop"
        ? { ...c.workshop, list: c.workshop.points }
        : { ...c[kind], list: c[kind].outline };
  const sections: { heading: unknown; paragraphs: unknown[] }[] = page.sections;
  // A real screenshot of the page (public/images/intro, 960×600).
  const image: { src: unknown; alt: unknown } = page.image;
  const links: [string, unknown][] = [
    ["/", c.links.home],
    ["/ai", c.links.ai],
    ["/learn", c.links.learn],
    ["/workshop", c.links.workshop],
    ["/faq", c.links.faq],
    // The play-the-computer page also points at the content pages, so
    // crawlers that only read the server HTML of this ssr:false page find them.
    ...(kind === "ai"
      ? ([
          ["/rules/xiangqi", c.links.rulesXiangqi],
          ["/rules/chess", c.links.rulesChess],
          ["/checkmates/xiangqi", c.links.checkmates],
          ["/puzzles", c.links.puzzles],
          ["/games", c.links.games],
        ] as [string, unknown][])
      : []),
  ];
  return [
    `<h1 class="font-read text-[1.75rem] font-bold leading-tight text-ink">${esc(page.title)}</h1>`,
    `<p class="mt-2 font-read text-[1rem] leading-relaxed text-ink-soft">${esc(page.lead)}</p>`,
    lesson
      ? `<h2 class="mt-5 font-read text-[1.2rem] font-semibold text-ink">${esc(c.outlineTitle)}</h2>`
      : "",
    `<ul class="mt-2 list-disc space-y-1 pl-6 font-read text-[0.98rem] leading-relaxed text-ink-soft">`,
    ...page.list.map((item: unknown) => `<li>${esc(item)}</li>`),
    "</ul>",
    `<figure class="mt-6"><img class="h-auto w-full" src="${esc(image.src)}" alt="${esc(image.alt)}" width="960" height="600" loading="lazy" decoding="async"></figure>`,
    ...sections.flatMap((section) => [
      `<h2 class="mt-7 font-read text-[1.2rem] font-semibold text-ink">${esc(section.heading)}</h2>`,
      ...section.paragraphs.map(
        (p) =>
          `<p class="mt-2 font-read text-[1rem] leading-relaxed text-ink-soft">${esc(p)}</p>`
      ),
    ]),
    `<nav class="mt-7 flex flex-wrap gap-x-5 gap-y-2">`,
    ...links.map(
      ([path, label]) =>
        `<a class="${LINK}" href="${esc(localizedPath(path, locale))}">${esc(label)}</a>`
    ),
    "</nav>",
  ].join("");
}
