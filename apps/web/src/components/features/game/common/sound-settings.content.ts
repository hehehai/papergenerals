import { type Dictionary, insert, t } from "intlayer";

const soundSettingsContent = {
  key: "sound-settings",
  content: {
    sound: t({ zh: "声音", en: "Sound" }),
    allMuted: t({ zh: "已全部静音", en: "All muted" }),
    bus: {
      sfx: t({ zh: "音效", en: "Sound effects" }),
      voice: t({ zh: "棋子语音", en: "Piece voices" }),
      music: t({ zh: "背景音乐", en: "Music" }),
      tutor: t({ zh: "教程配音", en: "Lesson voices" }),
    },
    busHint: {
      sfx: t({
        zh: "落子、吃子、将军、结算",
        en: "Moves, captures, check, game end",
      }),
      voice: t({
        zh: "棋子走动时的小叫声",
        en: "Little noises pieces make as they move",
      }),
      music: t({ zh: "对局时的轻音乐", en: "Soft music while you play" }),
      tutor: t({
        zh: "新手教程里小老师讲解的声音",
        en: "The little teachers in the lessons",
      }),
    },
    volumeOf: insert(t({ zh: "{{bus}}音量", en: "{{bus}} volume" })),
    classicVoices: t({ zh: "棋子用经典声音", en: "Classic piece sounds" }),
    classicVoicesHint: t({
      zh: "不听对手自定义的叫声",
      en: "Don’t play your opponent’s custom sounds",
    }),
    emotes: t({ zh: "贴图音效", en: "Sticker sounds" }),
    emotesHint: t({
      zh: "房间里有人发贴图时的短音效",
      en: "A short sound when someone sends a sticker",
    }),
    musicNote: t({
      zh: "背景音乐只在下棋时播放（首页、等人和结算时不放），进入对局后点一下页面才会响。",
      en: "Music only plays during a game (not on the home page, while waiting or on the result screen). Tap the page once the game starts to hear it.",
    }),
    button: t({ zh: "声音", en: "Sound" }),
    buttonMuted: t({ zh: "声音（已静音）", en: "Sound (muted)" }),
    buttonTitle: t({ zh: "声音和画质", en: "Sound and graphics" }),
  },
} satisfies Dictionary;

export default soundSettingsContent;
