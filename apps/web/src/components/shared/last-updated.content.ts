import { type Dictionary, t } from "intlayer";

/** 「最后更新」 under the title of the about, privacy and terms pages. */
const lastUpdatedContent = {
  key: "last-updated",
  content: {
    label: t({ zh: "最后更新：", en: "Last updated: " }),
  },
} satisfies Dictionary;

export default lastUpdatedContent;
