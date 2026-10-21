/**
 * Sound settings UI: the panel (master switch, 音效 / 棋子语音 / 背景音乐
 * switches + volume, 「棋子用经典声音」) shared by the in-game 🔊 popover and
 * the account 设置 page. Settings are per device (localStorage). The popover
 * also holds 画质 (board-quality-setting.tsx).
 */
import { useEffect, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleCard,
  DoodleRange,
  DoodleToggle,
} from "@/components/doodle";
import {
  audio,
  AUDIO_BUSES,
  type AudioBus,
  setAudioSettings,
  setBus,
  useAudioSettings,
} from "@/game/audio";
import { cn } from "@/lib/utils";
import { BoardQualitySetting } from "./board-quality-setting";

/** Bus names and hints (static field reads). */
function useBusText(bus: AudioBus) {
  const c = useIntlayer("sound-settings");
  const label = {
    sfx: c.bus.sfx,
    voice: c.bus.voice,
    music: c.bus.music,
    tutor: c.bus.tutor,
  }[bus];
  const hint = {
    sfx: c.busHint.sfx,
    voice: c.busHint.voice,
    music: c.busHint.music,
    tutor: c.busHint.tutor,
  }[bus];
  return { label, hint, volumeOf: c.volumeOf };
}

/** A short sample of a bus after its volume changed. */
function previewBus(bus: AudioBus) {
  audio.unlock();
  if (bus === "sfx") audio.play("land");
  else if (bus === "voice") audio.pieceVoice("P", "r", "default");
}

export function SoundSettingsPanel({
  compact,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const c = useIntlayer("sound-settings");
  const s = useAudioSettings();
  useEffect(() => audio.install(), []);
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <DoodleToggle
        checked={s.enabled}
        data-testid="sound-master"
        hint={s.enabled ? null : c.allMuted}
        label={<span className="text-[17px]">{c.sound}</span>}
        onCheckedChange={(on) => {
          setAudioSettings({ enabled: on });
          if (on) audio.unlock();
        }}
        size={compact ? "sm" : "md"}
      />
      <div
        className={cn(
          "grid grid-cols-[auto_auto_minmax(0,1fr)_2.2em] items-center gap-x-2.5 gap-y-2",
          !s.enabled && "opacity-50"
        )}
      >
        {AUDIO_BUSES.map((bus) => (
          <BusRow bus={bus} compact={compact} key={bus} />
        ))}
      </div>
      <DoodleToggle
        checked={s.classicVoices}
        data-testid="sound-classic"
        hint={compact ? null : c.classicVoicesHint}
        label={<span className="text-[15px]">{c.classicVoices}</span>}
        onCheckedChange={(on) => setAudioSettings({ classicVoices: on })}
        size="sm"
      />
      <DoodleToggle
        checked={s.emotes}
        data-testid="sound-emotes"
        hint={compact ? null : c.emotesHint}
        label={<span className="text-[15px]">{c.emotes}</span>}
        onCheckedChange={(on) => setAudioSettings({ emotes: on })}
        size="sm"
      />
      {!compact && (
        <p className="font-hand text-[17px] text-faint">{c.musicNote}</p>
      )}
    </div>
  );
}

function BusRow({ bus, compact }: { bus: AudioBus; compact?: boolean }) {
  const s = useAudioSettings();
  const text = useBusText(bus);
  const b = s[bus];
  const pct = Math.round(b.volume * 100);
  return (
    <>
      <DoodleToggle
        aria-label={text.label.value}
        checked={b.on}
        data-testid={`sound-${bus}`}
        disabled={!s.enabled}
        onCheckedChange={(on) => setBus(bus, { on })}
        size="sm"
      />
      <span className="flex flex-col leading-tight">
        <span className="font-cute text-[15px] whitespace-nowrap text-ink">
          {text.label}
        </span>
        {!compact && (
          <span className="font-hand text-[15px] text-faint">{text.hint}</span>
        )}
      </span>
      <DoodleRange
        aria-label={text.volumeOf({ bus: text.label.value }).value}
        className={cn("w-full", (!b.on || !s.enabled) && "opacity-40")}
        max={100}
        min={0}
        onChange={(v) => setBus(bus, { volume: v / 100, on: v > 0 })}
        onCommit={() => previewBus(bus)}
        step={5}
        value={pct}
      />
      <span className="text-right font-cute text-[14px] text-pencil tabular-nums">
        {pct}
      </span>
    </>
  );
}

/** 🔊 button + doodle popover for the game HUD. */
export function SoundButton({ size = "xs" }: { size?: "xs" | "sm" }) {
  const c = useIntlayer("sound-settings");
  const s = useAudioSettings();
  const [open, setOpen] = useState(false);
  const muted = !s.enabled;
  return (
    <div className="pointer-events-auto relative">
      <DoodleButton
        aria-expanded={open}
        aria-label={muted ? c.buttonMuted.value : c.button.value}
        data-testid="sound-button"
        onClick={() => setOpen((v) => !v)}
        size={size}
        title={c.buttonTitle.value}
        tone={open ? "yellow" : "plain"}
      >
        <SpeakerIcon muted={muted} />
      </DoodleButton>
      {open && (
        <>
          <button
            aria-hidden
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setOpen(false)}
            tabIndex={-1}
            type="button"
          />
          <DoodleCard
            className="absolute top-full right-0 z-40 mt-2 max-h-[calc(100dvh-96px)] w-[min(290px,calc(100vw-24px))] overflow-y-auto p-3.5"
            data-testid="sound-popover"
            rotate={-0.6}
            tone="white"
          >
            <SoundSettingsPanel compact />
            <div className="my-3 border-t border-dashed border-pencil/40" />
            <BoardQualitySetting compact />
          </DoodleCard>
        </>
      )}
    </div>
  );
}

/** Hand-drawn little speaker (waves, or a cross when muted). */
function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      aria-hidden
      className="size-[18px]"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="M3.5 9.2 L7.6 9 L12.6 4.6 Q13.2 12 12.8 19.3 L7.7 15.2 L3.6 15 Q3.1 12 3.5 9.2 Z" />
      {muted ? (
        <path d="M16.3 9.1 L21.2 14.6 M21 9 L16.5 14.8" />
      ) : (
        <path d="M16 9.3 Q17.6 12 16.1 14.8 M18.6 6.6 Q22.2 12.1 18.7 17.6" />
      )}
    </svg>
  );
}
