/**
 * Leaving a live game (G1, docs/方案-离开与结束对局.md §3.A): only a seated
 * player of a game in progress is asked. Pages of this site (「← 大厅」, the
 * header, the browser's back button) get the hand-drawn question with three
 * answers — 继续下棋 / 暂时离开 / 认输并离开; closing or reloading the tab
 * gets the browser's own 「确定要离开吗？」 (its text can't be changed, and
 * many phone browsers never show it).
 */
import { RECONNECT_GRACE_MS } from "@papergenerals/game";
import { useBlocker } from "@tanstack/react-router";
import { useCallback, useRef } from "react";
import { useIntlayer } from "react-intlayer";
import { askChoice } from "@/components/doodle";
import {
  type LeaveChoice,
  leaveOutcome,
  sameRoomPath,
} from "@/game/leave-rules";

export function useLeaveGuard({
  active,
  early = false,
  resignAndWait,
}: {
  /** Seated in a game in progress. */
  active: boolean;
  /** Before both moved (G1 phase 3): leaving / resigning just calls it off. */
  early?: boolean;
  /** 认输并离开: resign, and wait until the room has it. */
  resignAndWait: () => Promise<boolean>;
}) {
  const { leave: c } = useIntlayer("room");
  const activeRef = useRef(active);
  activeRef.current = active;
  const resignRef = useRef(resignAndWait);
  resignRef.current = resignAndWait;
  const textRef = useRef(c);
  textRef.current = c;
  const earlyRef = useRef(early);
  earlyRef.current = early;

  const shouldBlockFn = useCallback(
    async ({
      current,
      next,
    }: {
      current: { pathname: string };
      next: { pathname: string };
    }) => {
      if (!activeRef.current || sameRoomPath(current.pathname, next.pathname))
        return false;
      const t = textRef.current;
      const minutes = String(Math.round(RECONNECT_GRACE_MS / 60_000));
      const early = earlyRef.current;
      const choice = await askChoice<LeaveChoice>({
        title: t.title.value,
        description: (early ? t.textEarly : t.text)({ minutes }).value,
        choices: [
          { value: "stay", label: t.stay.value, tone: "blue" },
          { value: "away", label: t.away.value },
          {
            value: "resign",
            label: (early ? t.abort : t.resign).value,
            tone: "red",
          },
        ],
      });
      // (The game may have ended while the question was open.)
      const outcome = leaveOutcome(choice, activeRef.current);
      if (outcome === "resign") await resignRef.current();
      return outcome === "stay";
    },
    []
  );
  const beforeUnload = useCallback(() => activeRef.current, []);

  useBlocker({
    shouldBlockFn,
    enableBeforeUnload: beforeUnload,
    disabled: !active,
  });
}
