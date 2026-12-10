import { type Dictionary, insert, t } from "intlayer";

/** aria-label of a 手绘组合头像 (pg-avatar.tsx). */
const pgAvatarContent = {
  key: "pg-avatar",
  content: {
    of: insert(
      t({
        zh: "{{name}}的头像",
        en: "{{name}}’s avatar",
        ja: "{{name}}のアバター",
      })
    ),
  },
} satisfies Dictionary;

export default pgAvatarContent;
