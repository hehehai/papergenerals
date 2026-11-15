import { plainText } from "@/content/markup";

/**
 * A content page's 快问快答 (components/features/content/quick-answers.tsx)
 * in /llms-full.txt: the question in bold, then the answer.
 */
export function quickText(
  heading: unknown,
  items: readonly { q: unknown; a: unknown }[]
): string[] {
  return [
    `#### ${String(heading)}`,
    "",
    ...items.flatMap((i) => [
      `**${String(i.q)}**`,
      "",
      plainText(String(i.a)),
      "",
    ]),
  ];
}
