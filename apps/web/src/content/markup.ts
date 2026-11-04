/**
 * The little markup of the content pages' paragraphs (docs/内容页开发.md):
 * `**bold**` and `[words](/path?query#hash)` / `[words](https://…)`.
 * Rendering: components/features/content/rich-text.tsx.
 */
export const MARKUP = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

/** The text without markup (links keep their words): llms-full.txt, checks. */
export function plainText(text: string): string {
  return text.replace(MARKUP, (_, bold, words) => bold ?? words);
}

/** The link targets of a text (`/learn/xiangqi?step=horse`, `https://…`). */
export function linksOf(text: string): string[] {
  return [...text.matchAll(MARKUP)].flatMap((m) => (m[3] ? [m[3]] : []));
}
