import { type Dictionary, t } from "intlayer";

/** Frame of the avatar page (the editor itself is translated in phase 2). */
const accountAvatarPageContent = {
  key: "account-avatar-page",
  content: {
    meta: {
      title: t({ zh: "换头像", en: "Change avatar", ja: "アバター変更" }),
    },
    eyebrow: t({ zh: "账号", en: "Account", ja: "アカウント" }),
    title: t({ zh: "换头像", en: "Change avatar", ja: "アバター変更" }),
    description: t({
      zh: "挑一个角色、表情和背景，再贴几张贴纸。对手在棋盘边看到的就是它。",
      en: "Pick a character, a face and a background, then add a few stickers. This is what your opponent sees next to the board.",
      ja: "キャラクター・表情・背景を選んでステッカーを貼りましょう。対局中、盤の横にこのアバターが表示されます。",
    }),
    panel: t({ zh: "我的头像", en: "My avatar", ja: "マイアバター" }),
    saved: t({
      zh: "头像已保存，下一局对手就能看到啦",
      en: "Avatar saved — your next opponent will see it!",
      ja: "アバターを保存しました。次の対局から相手に表示されます。",
    }),
    saveFailed: t({
      zh: "保存失败了，请稍后再试",
      en: "Couldn’t save it. Please try again in a moment.",
      ja: "保存できませんでした。しばらくしてからもう一度お試しください。",
    }),
  },
} satisfies Dictionary;

export default accountAvatarPageContent;
