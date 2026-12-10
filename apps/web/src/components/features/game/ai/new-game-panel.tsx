import {
  type Variant,
  VARIANTS,
  variantInfo,
  variantOf,
} from "@papergenerals/game";
import { type ReactNode, useEffect, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleCard, RoughBox, TONES } from "@/components/doodle";
import {
  type AiGameState,
  type AiSettings,
  settingsOf,
  unfinishedAiGames,
} from "@/game/ai-game";
import { useGameWords } from "@/game/game-words";
import { cn } from "@/lib/utils";
import { VariantIcon } from "../common/variant-ui";
import { roundOf } from "../hud";

/**
 * 「新的一局」 during a game: start over, switch to the other game (back to
 * its unfinished game, or a new one), more settings, end this game, cancel.
 * Choices that throw away moves ask once, right in the panel.
 */
export function NewGamePanel({
  game,
  over,
  compact,
  onRestart,
  onContinue,
  onSetup,
  onEnd,
  onCancel,
}: {
  game: AiGameState;
  over: boolean;
  compact: boolean;
  onRestart: (settings: AiSettings) => void;
  onContinue: (variant: Variant) => void;
  onSetup: () => void;
  onEnd: () => void;
  onCancel: () => void;
}) {
  const { newGame: c } = useIntlayer("ai-game");
  const words = useGameWords();
  const variant = variantOf(game);
  const otherVariants = VARIANTS.filter(
    (v) => v !== variant && variantInfo(v).playable
  );
  const settings = settingsOf(game);
  // Other games' unfinished saves, if any (read once, when opened).
  const [savedByVariant] = useState(() => {
    const map = new Map<Variant, AiGameState>();
    for (const g of unfinishedAiGames()) map.set(variantOf(g), g);
    return map;
  });
  const [asking, setAsking] = useState<"restart" | "end" | null>(null);
  // Moves would be lost: ask first.
  const atStake = !over && game.moves.length > 0;
  const name = words.variantName(variant);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const confirmRow = (text: ReactNode, onYes: () => void) => (
    <div
      className="flex flex-wrap items-center gap-2 px-1 py-1"
      data-testid="ai-new-game-confirm"
      role="alert"
    >
      <span className="w-full font-hand text-[18px] leading-snug text-crayon-red">
        {text}
      </span>
      <DoodleButton onClick={onYes} size="sm" tone="red">
        {c.yes}
      </DoodleButton>
      <DoodleButton onClick={() => setAsking(null)} size="sm">
        {c.no}
      </DoodleButton>
    </div>
  );

  return (
    <div
      className={cn(
        "absolute inset-0 z-40 flex justify-center bg-[rgb(244_239_227/0.55)] p-3",
        compact
          ? "items-end pb-[max(env(safe-area-inset-bottom),12px)]"
          : "items-center"
      )}
      data-testid="ai-new-game-panel"
    >
      <button
        aria-label={c.cancel.value}
        className="absolute inset-0 cursor-default"
        onClick={onCancel}
        tabIndex={-1}
        type="button"
      />
      <DoodleCard
        aria-labelledby="ai-new-game-title"
        className="relative max-h-full w-full max-w-[420px] overflow-y-auto px-4 pt-4 pb-4"
        role="dialog"
        rotate={-0.6}
        tape="top-right"
        tone="white"
      >
        <h2
          className="font-brush text-[30px] leading-tight text-ink"
          id="ai-new-game-title"
        >
          {c.title}
        </h2>
        {!over && (
          <p className="mt-0.5 font-hand text-[17px] leading-snug text-pencil">
            {c.saved}
          </p>
        )}
        <div className="mt-3 grid gap-2">
          {asking === "restart" ? (
            confirmRow(c.restartConfirm, () => onRestart(settings))
          ) : (
            <PanelChoice
              choice="restart"
              hint={c.restartHint({ variant: name })}
              onClick={() =>
                atStake ? setAsking("restart") : onRestart(settings)
              }
              title={c.restart}
              tone="yellow"
            />
          )}
          {otherVariants.map((otherVariant) => {
            const otherSave = savedByVariant.get(otherVariant) ?? null;
            const otherName = words.variantName(otherVariant);
            return otherSave ? (
              <div className="grid gap-1" key={otherVariant}>
                <PanelChoice
                  choice={`continue-${otherVariant}`}
                  hint={c.continueOtherHint({
                    round: words.round(roundOf(otherSave.moves.length)),
                  })}
                  icon={<VariantIcon variant={otherVariant} />}
                  onClick={() => onContinue(otherVariant)}
                  title={c.continueOther({ variant: otherName })}
                  tone="purple"
                />
                <button
                  className="-mt-0.5 self-start px-2 text-left font-hand text-[17px] text-pencil underline decoration-dotted underline-offset-4 hover:text-ink"
                  data-choice={`new-${otherVariant}`}
                  onClick={() =>
                    onRestart({ ...settings, variant: otherVariant })
                  }
                  type="button"
                >
                  {c.newOther({ variant: otherName })}
                </button>
              </div>
            ) : (
              <PanelChoice
                choice={`switch-${otherVariant}`}
                hint={c.switchHint}
                icon={<VariantIcon variant={otherVariant} />}
                key={otherVariant}
                onClick={() =>
                  onRestart({ ...settings, variant: otherVariant })
                }
                title={c.switchTo({ variant: otherName })}
                tone="purple"
              />
            );
          })}
          <PanelChoice
            choice="setup"
            hint={c.moreHint}
            onClick={onSetup}
            title={c.more}
            tone="plain"
          />
          {asking === "end" ? (
            confirmRow(c.endConfirm, onEnd)
          ) : (
            <PanelChoice
              choice="end"
              hint={c.endHint}
              onClick={() => (atStake ? setAsking("end") : onEnd())}
              title={c.end}
              tone="red"
            />
          )}
        </div>
        <div className="mt-3 flex justify-end">
          <DoodleButton
            data-choice="cancel"
            onClick={onCancel}
            size="sm"
            tone="ghost"
          >
            {c.cancel}
          </DoodleButton>
        </div>
      </DoodleCard>
    </div>
  );
}

/** One choice of the 「新的一局」 panel: what it does, and a line on what happens. */
function PanelChoice({
  choice,
  title,
  hint,
  icon,
  tone,
  onClick,
}: {
  choice: string;
  title: ReactNode;
  hint: ReactNode;
  icon?: ReactNode;
  tone: "yellow" | "purple" | "plain" | "red";
  onClick: () => void;
}) {
  const t = TONES[tone];
  return (
    <button
      className="dd-focus relative isolate flex w-full items-center gap-2.5 px-3.5 py-2 text-left transition-transform hover:-rotate-[0.6deg]"
      data-choice={choice}
      onClick={onClick}
      type="button"
    >
      <RoughBox
        bg={t.bg}
        fill={t.fill}
        hachureGap={12}
        seed={`ng-${choice}`}
        stroke={t.stroke}
        strokeWidth={1.8}
      />
      {icon && <span className="shrink-0 text-[26px]">{icon}</span>}
      <span className="min-w-0">
        <span className="block font-cute text-[20px] leading-tight text-ink">
          {title}
        </span>
        <span className="block font-hand text-[17px] leading-snug text-pencil">
          {hint}
        </span>
      </span>
    </button>
  );
}
