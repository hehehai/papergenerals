/**
 * 内容安全: the word filter and its lists (docs/内容安全.md). Not exported
 * from the package root — the lists stay out of bundles that do not filter.
 */
export type { ContactHit, ContactKind } from "./moderation/contact";
export { findContact, OWN_DOMAINS } from "./moderation/contact";
export { foldText } from "./moderation/fold";
export {
  builtinCounts,
  builtinFilter,
  type CustomWord,
  type FilterHit,
  type FilterResult,
  type HitCategory,
  MASK,
  normalizeEntry,
  TextFilter,
} from "./moderation/filter";
export {
  ALLOW_WORDS,
  EN_WORDS,
  WORD_CATEGORIES,
  type WordCategory,
  ZH_WORDS,
} from "./moderation/words";
