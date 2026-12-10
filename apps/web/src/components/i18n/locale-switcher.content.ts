import { type Dictionary, insert, t } from "intlayer";

const localeSwitcherContent = {
  key: "locale-switcher",
  content: {
    label: t({ zh: "语言", en: "Language", ja: "言語" }),
    // aria-label of each option, e.g. 「切换到 English」
    switchTo: insert(
      t({
        zh: "切换到 {{language}}",
        en: "Switch to {{language}}",
        ja: "{{language}} に切り替える",
      })
    ),
  },
} satisfies Dictionary;

export default localeSwitcherContent;
