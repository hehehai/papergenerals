/**
 * Sound settings UI: the panel (master switch, 音效 / 棋子语音 / 背景音乐
 * switches + volume, 「棋子用经典声音」) shared by the in-game 🔊 popover and
 * the account 设置 page. Settings are per device (localStorage).
 */
import { useEffect, useState } from "react";
import { DoodleButton, DoodleCard, DoodleToggle } from "@/components/doodle";
import {
  audio,
  AUDIO_BUSES,
  type AudioBus,
  BUS_LABELS,
  setAudioSettings,
  setBus,
  useAudioSettings,
} from "@/game/audio";
import { cn } from "@/lib/utils";
import { DoodleRange } from "./workshop-ui";

const BUS_HINTS: Record<AudioBus, string> = {
  sfx: "落子、吃子、将军、结算",
  voice: "棋子走动时的小叫声",
  music: "对局时的轻音乐",
};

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
  const s = useAudioSettings();
  useEffect(() => audio.install(), []);
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <DoodleToggle
        checked={s.enabled}
        data-testid="sound-master"
        hint={s.enabled ? null : "已全部静音"}
        label={<span className="text-[17px]">声音</span>}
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
        hint={compact ? null : "不听对手自定义的叫声"}
        label={<span className="text-[15px]">棋子用经典声音</span>}
        onCheckedChange={(on) => setAudioSettings({ classicVoices: on })}
        size="sm"
      />
      {!compact && (
        <p className="font-hand text-[17px] text-faint">
          背景音乐只在下棋时播放（首页、等人和结算时不放），进入对局后点一下页面才会响。
        </p>
      )}
    </div>
  );
}

function BusRow({ bus, compact }: { bus: AudioBus; compact?: boolean }) {
  const s = useAudioSettings();
  const b = s[bus];
  const pct = Math.round(b.volume * 100);
  return (
    <>
      <DoodleToggle
        aria-label={BUS_LABELS[bus]}
        checked={b.on}
        data-testid={`sound-${bus}`}
        disabled={!s.enabled}
        onCheckedChange={(on) => setBus(bus, { on })}
        size="sm"
      />
      <span className="flex flex-col leading-tight">
        <span className="font-cute text-[15px] whitespace-nowrap text-ink">
          {BUS_LABELS[bus]}
        </span>
        {!compact && (
          <span className="font-hand text-[15px] text-faint">
            {BUS_HINTS[bus]}
          </span>
        )}
      </span>
      <DoodleRange
        aria-label={`${BUS_LABELS[bus]}音量`}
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
  const s = useAudioSettings();
  const [open, setOpen] = useState(false);
  const muted = !s.enabled;
  return (
    <div className="pointer-events-auto relative">
      <DoodleButton
        aria-expanded={open}
        aria-label={muted ? "声音（已静音）" : "声音"}
        data-testid="sound-button"
        onClick={() => setOpen((v) => !v)}
        size={size}
        title="声音设置"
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
            className="absolute top-full right-0 z-40 mt-2 w-[min(290px,calc(100vw-24px))] p-3.5"
            data-testid="sound-popover"
            rotate={-0.6}
            tone="white"
          >
            <SoundSettingsPanel compact />
          </DoodleCard>
        </>
      )}
    </div>
  );
}

/** Hand-drawn little speaker (waves, or a cross when muted). */
export function SpeakerIcon({ muted }: { muted: boolean }) {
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
