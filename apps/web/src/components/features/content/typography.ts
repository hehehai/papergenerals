/**
 * Type sizes of the content pages (docs/内容页开发.md §11), in one place so
 * every page reads the same: the body is 18 px on phones and 20 px from
 * tablets up, in the reading face (font-read: Google Sans Flex, the system's
 * Chinese sans for 汉字). The handwriting faces are only for headings and a
 * few touches — never for sentences (captions, notes, tables, the TOC).
 */

/** Body paragraphs and lists. */
export const PROSE =
  "font-read text-[1.125rem] text-ink-soft leading-[1.8] md:text-[1.25rem]";

/** The lead under the title. */
export const LEAD =
  "font-read text-[1.2rem] text-ink-soft leading-[1.75] md:text-[1.375rem]";

/** A one-line subtitle under the title (the cute face, not handwriting). */
export const SUBTITLE =
  "font-cute text-[1.35rem] text-pencil leading-snug md:text-[1.6rem]";

/** Secondary text: cards, notes, tables, move lists, answers. */
export const PROSE_SM =
  "font-read text-[1.0625rem] text-ink-soft leading-[1.75] md:text-[1.125rem]";

/** Small print: who wrote it, dates, file sizes, sources. */
export const META = "font-read text-[0.95rem] text-pencil md:text-base";

/** Under a picture or a board. */
export const CAPTION =
  "font-read text-[1rem] text-pencil leading-normal md:text-[1.0625rem]";

/** h3 and card titles (the cute face, large enough to read). */
export const H3 =
  "font-cute text-[1.4rem] text-ink leading-snug md:text-[1.6rem]";

/** Smaller titles: list terms, a source list, steps. */
export const H4 =
  "font-cute text-[1.25rem] text-ink leading-snug md:text-[1.35rem]";

/** 「提示」「看答案」 and other things to click open. */
export const SUMMARY =
  "dd-focus cursor-pointer font-read font-medium text-[1.0625rem] text-crayon-blue md:text-[1.125rem]";
