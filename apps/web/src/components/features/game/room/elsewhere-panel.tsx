/**
 * Someone's invite opened while I play a game in another room (G1 phase 2,
 * docs/方案-离开与结束对局.md §3.C.4): one game at a time — go back to that
 * one, or resign it and play here (confirmed first). Watching here is fine.
 */
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { askConfirm, DoodleButton, DoodleCard } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { resignElsewhere } from "@/game/use-room";

export function ElsewherePanel({
  code,
  onResigned,
  onWatch,
}: {
  /** The room of my game in progress. */
  code: string;
  /** That game is over: try to sit down here again. */
  onResigned: () => void;
  onWatch: () => void;
}) {
  const { elsewhere: c } = useIntlayer("my-game");
  const [failed, setFailed] = useState(false);
  const resign = async () => {
    setFailed(false);
    const ok = await askConfirm({
      title: c.confirmTitle.value,
      description: c.confirmText({ code }).value,
      confirmText: c.resign.value,
      cancelText: c.confirmNo.value,
      tone: "danger",
      onConfirm: async () => {
        if (!(await resignElsewhere(code))) {
          setFailed(true);
          throw new Error("resign failed");
        }
      },
    });
    if (ok) onResigned();
  };
  return (
    <div className="absolute inset-0 z-40 grid place-items-center bg-[rgb(244_239_227/0.55)] p-4">
      <DoodleCard
        className="w-full max-w-[26rem] p-5 font-hand text-ink"
        data-testid="elsewhere-panel"
        rotate={-0.6}
        tape
        tone="white"
      >
        <h2 className="font-brush text-[1.9rem] leading-tight">{c.title}</h2>
        <p className="mt-1 font-cute text-[1.05rem] text-ink-soft leading-relaxed">
          {c.text({ code })}
        </p>
        <div className="mt-4 flex flex-col gap-2.5">
          <DoodleButton
            block
            data-testid="elsewhere-back"
            render={<LocalizedLink params={{ code }} to="/r/$code" />}
            tone="blue"
          >
            {c.back}
          </DoodleButton>
          <DoodleButton
            block
            data-testid="elsewhere-resign"
            onClick={() => void resign()}
            tone="red"
          >
            {c.resign}
          </DoodleButton>
          <DoodleButton
            block
            data-testid="elsewhere-watch"
            onClick={onWatch}
            size="sm"
            tone="ghost"
          >
            {c.watch}
          </DoodleButton>
        </div>
        {failed && (
          <p className="mt-2 text-crayon-red text-lg" role="alert">
            {c.failed}
          </p>
        )}
      </DoodleCard>
    </div>
  );
}
