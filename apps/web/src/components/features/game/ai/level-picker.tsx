import { ENGINE_LEVEL_ORDER, type EngineLevel } from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleCard } from "@/components/doodle";
import { useLevelText } from "./level-text";

/** The 难度 menu during a game. */
export function LevelPicker({
  current,
  onPick,
}: {
  current: EngineLevel;
  onPick: (level: EngineLevel) => void;
}) {
  const { levelPicker: c } = useIntlayer("ai-game");
  const levelText = useLevelText();
  return (
    <DoodleCard
      className="absolute top-full right-0 z-30 mt-2 w-64 p-3"
      rotate={-0.8}
      tone="white"
    >
      <p className="font-hand text-[18px] text-faint">{c.title}</p>
      <div className="mt-2 grid gap-1.5">
        {ENGINE_LEVEL_ORDER.map((lv) => (
          <DoodleButton
            align="start"
            block
            hint={levelText[lv].blurb}
            key={lv}
            onClick={() => onPick(lv)}
            size="xs"
            tone={lv === current ? "yellow" : "plain"}
          >
            {lv === current ? "✓ " : ""}
            {levelText[lv].label}
          </DoodleButton>
        ))}
      </div>
    </DoodleCard>
  );
}
