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
      praise: t({ zh: "夸奖", en: "Praise" }),
      surprise: t({ zh: "惊讶", en: "Surprise" }),
      watch: t({ zh: "看热闹", en: "Watching" }),
      game: t({ zh: "对局", en: "The game" }),
      mood: t({ zh: "心情", en: "Mood" }),
    },
    names: {
      nice: t({ zh: "好棋", en: "Nice move" }),
      clap: t({ zh: "鼓掌", en: "Clap clap" }),
      genius: t({ zh: "妙手", en: "Genius" }),
      crown: t({ zh: "厉害", en: "You rule" }),
      "666": t({ zh: "666", en: "666" }),
      solid: t({ zh: "稳", en: "Rock solid" }),
      cheer: t({ zh: "加油", en: "Go go go" }),
      wow: t({ zh: "哇", en: "Wow" }),
      jump: t({ zh: "吓一跳", en: "Yikes" }),
      sweat: t({ zh: "啊这", en: "Uh…" }),
      "no-way": t({ zh: "不会吧", en: "No way" }),
      huh: t({ zh: "问号", en: "Huh?" }),
      melon: t({ zh: "吃瓜", en: "Grab a melon" }),
      tea: t({ zh: "喝茶", en: "Sipping tea" }),
      popcorn: t({ zh: "爆米花", en: "Popcorn" }),
      giggle: t({ zh: "偷笑", en: "Hehe" }),
      lol: t({ zh: "哈哈哈", en: "LOL" }),
      check: t({ zh: "将军", en: "Check!" }),
      chomp: t({ zh: "吃掉啦", en: "Chomp" }),
      boom: t({ zh: "炮来了", en: "Boom" }),
      leap: t({ zh: "马跳日", en: "Leap!" }),
      castle: t({ zh: "王车易位", en: "Castle!" }),
      promote: t({ zh: "升变", en: "Promotion" }),
      handshake: t({ zh: "握手言和", en: "Draw?" }),
      again: t({ zh: "再来一局", en: "Again!" }),
      nervous: t({ zh: "好紧张", en: "So tense" }),
      cry: t({ zh: "哭哭", en: "Sob" }),
      angry: t({ zh: "生气", en: "Grr" }),
      love: t({ zh: "比心", en: "Love it" }),
      sleepy: t({ zh: "困了", en: "Zzz" }),
    },
  },
} satisfies Dictionary;

export default emotesContent;
