import { type Dictionary, insert, t } from "intlayer";

const localeSwitcherContent = {
  key: "locale-switcher",
  content: {
    label: t({ zh: "语言", en: "Language" }),
    // aria-label of each option, e.g. 「切换到 English」
    switchTo: insert(
      t({ zh: "切换到 {{language}}", en: "Switch to {{language}}" })
    ),
  },
} satisfies Dictionary;

export default localeSwitcherContent;
