/**
 * The workshop with unsaved changes (G1, docs/方案-离开与结束对局.md §7):
 * going to another page of the site asks 继续编辑 / 保存后离开 / 不保存，离开;
 * closing or reloading the tab gets the browser's own question.
 */
import { useBlocker } from "@tanstack/react-router";
import { useCallback, useRef } from "react";
import { useIntlayer } from "react-intlayer";
import { askChoice } from "@/components/doodle";

export function useUnsavedGuard({
  dirty,
  save,
}: {
  dirty: boolean;
  /** Save; resolves true when everything is saved (then we leave). */
  save: () => Promise<boolean>;
}) {
  const { leave: c } = useIntlayer("workshop");
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  const saveRef = useRef(save);
  saveRef.current = save;
  const textRef = useRef(c);
  textRef.current = c;

  const shouldBlockFn = useCallback(
    async ({
      current,
      next,
    }: {
      current: { pathname: string };
      next: { pathname: string };
    }) => {
      if (!dirtyRef.current || current.pathname === next.pathname) return false;
      const t = textRef.current;
      const choice = await askChoice<"stay" | "save" | "discard">({
        title: t.title.value,
        description: t.text.value,
        choices: [
          { value: "stay", label: t.stay.value, tone: "blue" },
          { value: "save", label: t.save.value },
          { value: "discard", label: t.discard.value, tone: "red" },
        ],
      });
      if (choice === "discard") return false;
      // Saving failed (offline uploads, the daily quota…): stay, the page says why.
      if (choice === "save") return !(await saveRef.current());
      return true;
    },
    []
  );
  const beforeUnload = useCallback(() => dirtyRef.current, []);
  useBlocker({
    shouldBlockFn,
    enableBeforeUnload: beforeUnload,
    disabled: !dirty,
  });
}
