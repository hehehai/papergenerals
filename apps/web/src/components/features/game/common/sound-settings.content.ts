import { type Dictionary, insert, t } from "intlayer";

const soundSettingsContent = {
  key: "sound-settings",
  content: {
    sound: t({ zh: "声音", en: "Sound", ja: "サウンド" }),
    allMuted: t({ zh: "已全部静音", en: "All muted", ja: "すべてミュート中" }),
    bus: {
      sfx: t({ zh: "音效", en: "Sound effects", ja: "効果音" }),
      voice: t({ zh: "棋子语音", en: "Piece voices", ja: "駒ボイス" }),
      music: t({ zh: "背景音乐", en: "Music", ja: "BGM" }),
      tutor: t({ zh: "教程配音", en: "Lesson voices", ja: "レッスン音声" }),
    },
    busHint: {
      sfx: t({
        zh: "落子、吃子、将军、结算",
        en: "Moves, captures, check, game end",
        ja: "着手・駒取り・王手・終局の音",
      }),
      voice: t({
        zh: "棋子走动时的小叫声",
        en: "Little noises pieces make as they move",
        ja: "駒が動くときのちょっとした声",
      }),
      music: t({
        zh: "对局时的轻音乐",
        en: "Soft music while you play",
        ja: "対局中のやさしいBGM",
      }),
      tutor: t({
        zh: "新手教程里小老师讲解的声音",
        en: "The little teachers in the lessons",
        ja: "入門レッスンでの解説音声",
      }),
    },
    volumeOf: insert(
      t({ zh: "{{bus}}音量", en: "{{bus}} volume", ja: "{{bus}}の音量" })
    ),
    classicVoices: t({
      zh: "棋子用经典声音",
      en: "Classic piece sounds",
      ja: "駒の音はクラシックのみ",
    }),
    classicVoicesHint: t({
      zh: "不听对手自定义的叫声",
      en: "Don’t play your opponent’s custom sounds",
      ja: "相手のカスタム音声を再生しない",
    }),
    emotes: t({ zh: "贴图音效", en: "Sticker sounds", ja: "スタンプ音" }),
    emotesHint: t({
      zh: "房间里有人发贴图时的短音效",
      en: "A short sound when someone sends a sticker",
      ja: "ルームでスタンプが送られたときの効果音",
    }),
    musicNote: t({
      zh: "背景音乐只在下棋时播放（首页、等人和结算时不放），进入对局后点一下页面才会响。",
      en: "Music only plays during a game (not on the home page, while waiting or on the result screen). Tap the page once the game starts to hear it.",
      ja: "BGMは対局中のみ再生されます（ホーム・待機中・結果画面では流れません）。対局開始後に画面を一度タップすると鳴ります。",
    }),
    button: t({ zh: "声音", en: "Sound", ja: "サウンド" }),
    buttonMuted: t({
      zh: "声音（已静音）",
      en: "Sound (muted)",
      ja: "サウンド（ミュート）",
    }),
    buttonTitle: t({
      zh: "声音和画质",
      en: "Sound and graphics",
      ja: "サウンドと画質",
    }),
  },
} satisfies Dictionary;

export default soundSettingsContent;
