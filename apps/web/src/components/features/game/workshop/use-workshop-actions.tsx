import type { SetPieceType, Side } from "@papergenerals/game";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleLoader } from "@/components/doodle";
import { orpc } from "@/lib/orpc";
import type { SetEditor } from "./use-set-editor";

/** One query for the button and its sheet. */
export function useAiQuota(signedIn: boolean) {
  return useQuery({
    ...orpc.app.ai.quota.queryOptions(),
    enabled: signedIn,
    refetchInterval: (q) => (q.state.data?.busy ? 5000 : false),
  });
}

/** Load the sheet only on demand; hiding it preserves the draft and result. */
export function useWorkshopActions({
  editor,
  type,
  side,
  signedIn,
  save,
}: {
  editor: SetEditor;
  type: SetPieceType;
  side: Side;
  signedIn: boolean;
  save: () => void;
}) {
  const c = useIntlayer("workshop");
  const aiQuota = useAiQuota(signedIn);
  const [aiOpen, setAiOpen] = useState(false);
  const [panel, setPanel] = useState<typeof import("./ai-polish-panel")>();
  const [failed, setFailed] = useState(false);
  const aiBox = useRef<HTMLDivElement>(null);
  const openAi = () => {
    setAiOpen(!aiOpen);
    if (!panel && !aiOpen) {
      setFailed(false);
      void import("./ai-polish-panel").then(setPanel, () => setFailed(true));
    }
  };
  useEffect(() => {
    // Small screens: the panel sits under the preview, bring it into view.
    if (
      aiOpen &&
      (panel || failed) &&
      window.matchMedia("(max-width: 1023px)").matches
    )
      requestAnimationFrame(() =>
        aiBox.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
      );
  }, [aiOpen, panel, failed]);
  return (
    <>
      {/* actions */}
      <div className="flex flex-wrap gap-3 lg:col-start-3 lg:row-start-2 lg:items-start">
        <DoodleButton
          tone="purple"
          className="flex-1"
          onClick={openAi}
          aria-expanded={aiOpen}
          data-testid="ai-open"
        >
          {aiOpen ? c.ai.close : c.ai.open}
          {signedIn && aiQuota.data && (
            <span
              className="ml-2 inline-block -rotate-2 rounded-full border-[1.5px] border-current bg-white/75 px-2.5 py-0.5 text-[0.95em] leading-none whitespace-nowrap tabular-nums"
              data-testid="ai-open-quota"
            >
              {c.ai.left({ remaining: aiQuota.data.remaining })}
            </span>
          )}
        </DoodleButton>
        <DoodleButton tone="green" className="flex-1" onClick={save}>
          {c.save.toMyPieces}
        </DoodleButton>
      </div>

      {/* AI polish sheet: under the buttons on small screens, over the
              preview card on large ones (same grid cell, no height of its own) */}
      <div
        ref={aiBox}
        hidden={!aiOpen}
        className="scroll-mt-20 lg:relative lg:z-20 lg:col-start-3 lg:row-start-1"
      >
        <div className="lg:absolute lg:inset-0">
          {panel ? (
            <panel.AiPolishPanel
              signedIn={signedIn}
              type={type}
              side={side}
              design={editor.current}
              quota={aiQuota}
              onClose={() => setAiOpen(false)}
              onUse={(t, r) => {
                editor.stashDrawing(t);
                editor.update(
                  {
                    art: {
                      kind: "paper",
                      url: r.url,
                      ...(r.urlB ? { urlB: r.urlB } : {}),
                      aiId: r.id,
                    },
                    display: "paper",
                  },
                  t
                );
                setAiOpen(false);
              }}
              onRemoveArt={() => editor.update({ art: null })}
            />
          ) : failed ? (
            <p role="alert">{c.ai.loadFailed}</p>
          ) : (
            aiOpen && <DoodleLoader />
          )}
        </div>
      </div>
    </>
  );
}
