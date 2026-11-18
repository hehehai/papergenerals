/**
 * /history-of-xiangqi 中国象棋的历史 (project threads/58.md): the timeline
 * (which piece decorates each stop and which section it points to) and
 * the 「试一试」 puzzle, borrowed from the checkmate page (白脸将: its single
 * answer is tested there). Words: history-xiangqi.content.ts; every fact
 * and its two sources: project threads/58-files/sources.md.
 */
import type { PIECE_NAMES } from "@papergenerals/game";
import { XIANGQI_MATES } from "./checkmates/xiangqi";

type PieceType = keyof (typeof PIECE_NAMES)["r"];

export interface TimelineStop {
  /** Key of the stop's words (`timeline.items.<id>`). */
  id: string;
  /** The classic piece drawn beside it, and its side (black is blue ink). */
  piece: PieceType;
  side: "r" | "b";
  /** The section of the page that tells this part (anchor). */
  section: string;
  /**
   * Has a picture: /images/content/history-xiangqi-<id>.webp (352×352,
   * coloured-pencil style, no text; alt text in `timeline.items.<id>.alt`).
   */
  art?: boolean;
}

/** Oldest first. */
export const TIMELINE: TimelineStop[] = [
  { id: "chuci", piece: "B", side: "b", section: "early" },
  { id: "xiangjing", piece: "A", side: "r", section: "early" },
  { id: "tang", piece: "N", side: "b", section: "tang", art: true },
  { id: "northern-song", piece: "C", side: "r", section: "song", art: true },
  { id: "southern-song", piece: "K", side: "b", section: "song" },
  { id: "ming", piece: "R", side: "r", section: "books" },
  { id: "qing", piece: "A", side: "b", section: "books" },
  { id: "1956", piece: "P", side: "r", section: "modern" },
  { id: "1990", piece: "R", side: "b", section: "modern" },
  { id: "today", piece: "K", side: "r", section: "modern" },
];

/** The 「试一试」: the white-faced general mate (uses 将帅不能照面). */
export const HISTORY_XIANGQI_PUZZLE = "bai-lian-jiang";

export const historyXiangqiMate = () =>
  XIANGQI_MATES.find((m) => m.id === HISTORY_XIANGQI_PUZZLE)!;
