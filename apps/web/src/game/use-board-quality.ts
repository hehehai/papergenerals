/** 画质 as React state (game/quality.ts): the board and the setting read it. */
import { useSyncExternalStore } from "react";
import {
  getQuality,
  type QualityState,
  SERVER_QUALITY,
  subscribeQuality,
} from "./quality";

export function useBoardQuality(): QualityState {
  return useSyncExternalStore(
    subscribeQuality,
    getQuality,
    () => SERVER_QUALITY
  );
}
