/**
 * The board of the content pages' interactive boards (rules, checkmates,
 * famous games): 3D (the site's hand-drawn board, the default) or 2D,
 * remembered on this device (STORAGE_KEYS.contentBoard; not synced, like
 * 画质: a phone's 2D must not follow the person to their computer). No
 * choice yet: 3D, unless 画质 already runs this device in 2D.
 */
import { useSyncExternalStore } from "react";
import { readString, STORAGE_KEYS, writeString } from "@/lib/storage";
import { getQuality } from "./quality";

export type ContentBoardKind = "2d" | "3d";

const listeners = new Set<() => void>();

function read(): ContentBoardKind | null {
  const v = readString(STORAGE_KEYS.contentBoard);
  return v === "2d" || v === "3d" ? v : null;
}

/** The board to use now (the reader's choice, else 3D unless 画质 says 2D). */
export function contentBoardKind(): ContentBoardKind {
  return read() ?? (getQuality().tier === "2d" ? "2d" : "3d");
}

export function setContentBoardKind(kind: ContentBoardKind) {
  writeString(STORAGE_KEYS.contentBoard, kind);
  for (const fn of listeners) fn();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEYS.contentBoard) fn();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

/** The content board kind as React state (every board of the page follows it). */
export function useContentBoardKind(): ContentBoardKind {
  return useSyncExternalStore(subscribe, contentBoardKind, () => "3d");
}
