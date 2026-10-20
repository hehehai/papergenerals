/**
 * 贴图表情 (emotes): the 30 hand-drawn reaction pictures people send in a
 * room — from the audience bench (they pop up above the sender's avatar) or
 * as a chat message. Only the id travels (`{ t: "emote", id }`), never a
 * picture or free text; names are in the web app's content files and the
 * drawings in apps/web/src/game/emotes/ (docs/方案-观战.md §4).
 *
 * The order is the picker's and the sprite sheet's: append new ids at the
 * end (the sprite position of an id is its index).
 */
export const EMOTE_IDS = [
  // 夸奖 praise
  "nice",
  "clap",
  "genius",
  "crown",
  "666",
  "solid",
  "cheer",
  // 惊讶 surprise
  "wow",
  "jump",
  "sweat",
  "no-way",
  "huh",
  // 看热闹 watching
  "melon",
  "tea",
  "popcorn",
  "giggle",
  "lol",
  // 对局 the game
  "check",
  "chomp",
  "boom",
  "leap",
  "castle",
  "promote",
  "handshake",
  "again",
  // 心情 mood
  "nervous",
  "cry",
  "angry",
  "love",
  "sleepy",
] as const;

export type EmoteId = (typeof EMOTE_IDS)[number];

/** The picker's groups, in order, with their first and last index. */
export const EMOTE_GROUPS = [
  { id: "praise", from: 0, to: 6 },
  { id: "surprise", from: 7, to: 11 },
  { id: "watch", from: 12, to: 16 },
  { id: "game", from: 17, to: 24 },
  { id: "mood", from: 25, to: 29 },
] as const;

export type EmoteGroupId = (typeof EMOTE_GROUPS)[number]["id"];

const EMOTE_SET: ReadonlySet<string> = new Set(EMOTE_IDS);

export const isEmoteId = (v: unknown): v is EmoteId =>
  typeof v === "string" && EMOTE_SET.has(v);

/** Position of an emote in the sprite sheet / picker. */
export const emoteIndex = (id: EmoteId): number =>
  (EMOTE_IDS as readonly string[]).indexOf(id);

/**
 * Chinese names (the `text` of a chat sticker line for clients from before
 * emotes; pages show the picture and their own language's name).
 */
export const EMOTE_FALLBACK: Record<EmoteId, string> = {
  nice: "好棋",
  clap: "鼓掌",
  genius: "妙手",
  crown: "厉害",
  "666": "666",
  solid: "稳",
  cheer: "加油",
  wow: "哇",
  jump: "吓一跳",
  sweat: "啊这",
  "no-way": "不会吧",
  huh: "问号",
  melon: "吃瓜",
  tea: "喝茶",
  popcorn: "爆米花",
  giggle: "偷笑",
  lol: "哈哈哈",
  check: "将军",
  chomp: "吃掉啦",
  boom: "炮来了",
  leap: "马跳日",
  castle: "王车易位",
  promote: "升变",
  handshake: "握手言和",
  again: "再来一局",
  nervous: "好紧张",
  cry: "哭哭",
  angry: "生气",
  love: "比心",
  sleepy: "困了",
};
