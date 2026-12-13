/** Shared Markdown for public articles. Each block keeps its trailing blank line. */
import { plainText } from "@/content/markup";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";

export const plain = (value: unknown) => plainText(String(value));
export const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plain(p), ""]);
export const section = (title: unknown, body: string[]) => [
  `#### ${title}`,
  "",
  ...body,
];
export const prose = (part: {
  heading: unknown;
  paragraphs: readonly unknown[];
}) => section(part.heading, paras(part.paragraphs));
export const heading = (
  page: { title: unknown; lead: unknown },
  path: string,
  locale: AppLocale
) => [
  `### ${page.title}`,
  "",
  absoluteUrl(path, locale),
  "",
  plain(page.lead),
  "",
];
export const link = (
  page: { title: unknown; meta: { description: unknown } },
  path: string,
  locale: AppLocale
) =>
  `- [${page.title}](${absoluteUrl(path, locale)}): ${page.meta.description}`;

/** Guide replays use “1. e4”; traditional scores use “1.e4”. */
export const numbered = (labels: readonly string[], space = " ") =>
  labels
    .map((move, i) => (i % 2 === 0 ? `${i / 2 + 1}.${space}${move}` : move))
    .join(" ");

export const idOf = (id: unknown) =>
  typeof id === "string" ? id : String((id as { value?: string })?.value ?? id);
