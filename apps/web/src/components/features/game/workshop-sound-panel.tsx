/**
 * Workshop 「声音」 section: the selected piece's voice (one of the shared
 * presets, stored in the set's `sounds` so opponents hear it too) + ▶ 试听.
 */
import {
  PIECE_NAMES,
  type SetPieceType,
  type Side,
  SOUND_PRESETS,
  type SoundPresetId,
} from "@papergenerals/game";
import { useMemo } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, RoughBox } from "@/components/doodle";
import { useGameWords } from "@/game/game-words";
import { audio, useAudioSettings } from "@/game/audio";

/** Name + description of every voice preset, and what 默认 is per piece. */
export function useSoundPresetText() {
  const { sound } = useIntlayer("workshop");
  return useMemo(() => {
    // Preset ids are data: dynamic lookup into the catalog.
    const presets = sound.presets as unknown as Record<
      SoundPresetId,
      { name: { value: string }; hint: { value: string } }
    >;
    const defaults = sound.defaults as unknown as Record<
      SetPieceType,
      { value: string }
    >;
    return {
      name: (id: SoundPresetId) => presets[id]?.name.value ?? id,
      hint: (id: SoundPresetId) => presets[id]?.hint.value ?? "",
      defaultVoice: (type: SetPieceType) => defaults[type].value,
    };
  }, [sound]);
}

export function PieceSoundControls({
  type,
  side,
  value,
  onPick,
}: {
  type: SetPieceType;
  side: Side;
  value: SoundPresetId;
  onPick: (preset: SoundPresetId) => void;
}) {
  const s = useAudioSettings();
  const { sound: c } = useIntlayer("workshop");
  const presets = useSoundPresetText();
  const words = useGameWords();
  const silent = !s.enabled || !s.voice.on || s.voice.volume === 0;
  return (
    <section className="mt-4" data-testid="sound-panel">
      <h3 className="mb-1.5 flex flex-wrap items-baseline gap-x-2.5 font-hand text-[26px] leading-tight text-ink-soft">
        {c.title}
        <small className="font-cute text-[15px] text-faint">
          {c.note({
            piece:
              words.locale === "en"
                ? `${words.piece(type)} (${PIECE_NAMES[side][type]})`
                : PIECE_NAMES[side][type],
          })}
        </small>
      </h3>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {SOUND_PRESETS.map((id) => {
          const on = value === id;
          return (
            <button
              aria-pressed={on}
              className="dd-focus relative isolate px-1 py-1.5 text-[15px] whitespace-nowrap transition-transform hover:-rotate-2"
              data-sound={id}
              key={id}
              onClick={() => {
                onPick(id);
                audio.preview(type, side, id);
              }}
              title={
                id === "default" ? presets.defaultVoice(type) : presets.hint(id)
              }
              type="button"
            >
              <RoughBox
                bg={on ? "#e4f0fb" : "#fffdf6"}
                radius={10}
                stroke={on ? "#2a3488" : "#4a4558"}
                strokeWidth={on ? 2.2 : 1.3}
              />
              {presets.name(id)}
              {on ? " ✓" : ""}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <DoodleButton
          data-testid="sound-preview"
          disabled={value === "mute"}
          onClick={() => audio.preview(type, side, value)}
          size="xs"
          tone="blue"
        >
          {c.preview}
        </DoodleButton>
        <span className="font-hand text-[17px] text-faint">
          {value === "default"
            ? presets.defaultVoice(type)
            : presets.hint(value)}
          {silent && c.voiceOff}
        </span>
      </div>
    </section>
  );
}
