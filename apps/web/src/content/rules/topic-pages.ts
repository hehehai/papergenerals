/** The four 规则小题 pages (第四批 A, threads/49.md) and all their diagrams. */
import { CASTLING } from "./castling";
import { EN_PASSANT } from "./en-passant";
import { PROMOTION } from "./promotion";
import { STALEMATE } from "./stalemate";
import { type TopicPage, topicFigures } from "./topics";

export const RULE_TOPICS: TopicPage[] = [
  CASTLING,
  EN_PASSANT,
  PROMOTION,
  STALEMATE,
];

export const RULE_TOPIC_FIGURES = RULE_TOPICS.flatMap(topicFigures);
