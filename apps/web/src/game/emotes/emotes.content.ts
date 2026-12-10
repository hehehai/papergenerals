import { type Dictionary, t } from "intlayer";

/**
 * Names of the 30 emotes (贴图表情, packages/game/src/emotes.ts) and the
 * picker's groups. The pictures have no words in them: these names are the
 * labels (tooltips, screen readers, the dev preview). New emotes need an
 * entry here too.
 */
const emotesContent = {
  key: "emotes",
  content: {
    groups: {
      praise: t({ zh: "夸奖", en: "Praise", ja: "ほめる" }),
      surprise: t({ zh: "惊讶", en: "Surprise", ja: "びっくり" }),
      watch: t({ zh: "看热闹", en: "Watching", ja: "観戦" }),
      game: t({ zh: "对局", en: "The game", ja: "対局" }),
      mood: t({ zh: "心情", en: "Mood", ja: "きもち" }),
    },
    names: {
      nice: t({ zh: "好棋", en: "Nice move", ja: "ナイス！" }),
      clap: t({ zh: "鼓掌", en: "Clap clap", ja: "パチパチ" }),
      genius: t({ zh: "妙手", en: "Genius", ja: "妙手！" }),
      crown: t({ zh: "厉害", en: "You rule", ja: "すごい！" }),
      "666": t({ zh: "666", en: "666", ja: "お見事！" }),
      solid: t({ zh: "稳", en: "Rock solid", ja: "手堅い" }),
      cheer: t({ zh: "加油", en: "Go go go", ja: "ファイト！" }),
      wow: t({ zh: "哇", en: "Wow", ja: "わあ！" }),
      jump: t({ zh: "吓一跳", en: "Yikes", ja: "びっくり！" }),
      sweat: t({ zh: "啊这", en: "Uh…", ja: "あわわ…" }),
      "no-way": t({ zh: "不会吧", en: "No way", ja: "うそでしょ" }),
      huh: t({ zh: "问号", en: "Huh?", ja: "はてな？" }),
      melon: t({ zh: "吃瓜", en: "Grab a melon", ja: "わくわく" }),
      tea: t({ zh: "喝茶", en: "Sipping tea", ja: "お茶でも" }),
      popcorn: t({ zh: "爆米花", en: "Popcorn", ja: "ポップコーン" }),
      giggle: t({ zh: "偷笑", en: "Hehe", ja: "くすっ" }),
      lol: t({ zh: "哈哈哈", en: "LOL", ja: "あはは" }),
      check: t({ zh: "将军", en: "Check!", ja: "王手！" }),
      chomp: t({ zh: "吃掉啦", en: "Chomp", ja: "もぐもぐ" }),
      boom: t({ zh: "炮来了", en: "Boom", ja: "ドーン！" }),
      leap: t({ zh: "马跳日", en: "Leap!", ja: "ヒョイッ！" }),
      castle: t({ zh: "王车易位", en: "Castle!", ja: "キャスリング！" }),
      promote: t({ zh: "升变", en: "Promotion", ja: "昇格！" }),
      handshake: t({ zh: "握手言和", en: "Draw?", ja: "引き分け？" }),
      again: t({ zh: "再来一局", en: "Again!", ja: "もう一局！" }),
      nervous: t({ zh: "好紧张", en: "So tense", ja: "ドキドキ" }),
      cry: t({ zh: "哭哭", en: "Sob", ja: "しくしく" }),
      angry: t({ zh: "生气", en: "Grr", ja: "ぷんぷん" }),
      love: t({ zh: "比心", en: "Love it", ja: "ハート" }),
      sleepy: t({ zh: "困了", en: "Zzz", ja: "ねむい…" }),
    },
  },
} satisfies Dictionary;

export default emotesContent;
