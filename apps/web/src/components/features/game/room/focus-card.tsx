/**
 * The 专注设置 card (docs/方案-观战.md §3.3), loaded when ⚙ is first
 * opened (focus-button.tsx). Every switch applies at once and is kept on
 * this device.
 */
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleSegmented, DoodleToggle } from "@/components/doodle";
import type { Focus, FocusPrefs } from "@/game/focus-prefs";

function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-cute text-[15px] text-ink-soft">{label}</span>
      {children}
    </div>
  );
}

export default function FocusCard({
  prefs,
  focus,
  onChange,
  player,
  wide,
  emotes = false,
}: {
  prefs: FocusPrefs;
  /** What applies now (the sound default depends on the role). */
  focus: Focus;
  onChange: (change: Partial<FocusPrefs>) => void;
  /** I sit in this room (一键专注 is for players). */
  player: boolean;
  /** Desktop: the chat panel row (phones have the chat tab). */
  wide: boolean;
  /** Show the 观众的贴图 row (once emotes are in rooms). */
  emotes?: boolean;
}) {
  const c = useIntlayer("room-focus").focus;
  const locked = player && prefs.focus;
  const onOff = (value: boolean, set: (v: boolean) => void, testid: string) => (
    <DoodleSegmented
      aria-label={testid}
      data-testid={testid}
      onValueChange={(v) => set(v === "on")}
      options={[
        { value: "on", label: c.show.value },
        { value: "off", label: c.hide.value },
      ]}
      size="sm"
      value={value ? "on" : "off"}
    />
  );
  return (
    <div className="flex w-72 flex-col gap-3" data-testid="focus-card">
      <h3 className="font-hand text-[24px] leading-none text-ink">{c.title}</h3>
      {player && (
        <DoodleToggle
          checked={prefs.focus}
          data-testid="focus-all"
          hint={c.focusHint}
          label={c.focus}
          onCheckedChange={(v) => onChange({ focus: v })}
        />
      )}
      <fieldset
        className="flex flex-col gap-3 disabled:opacity-45"
        disabled={locked}
      >
        {wide && (
          <Row label={c.chat}>
            <DoodleSegmented
              aria-label={c.chat.value}
              data-testid="focus-chat"
              onValueChange={(v) => onChange({ chat: v })}
              options={[
                { value: "auto", label: c.chatAuto.value },
                { value: "closed", label: c.chatClosed.value },
                { value: "open", label: c.chatOpen.value },
              ]}
              size="sm"
              value={prefs.chat}
            />
            {prefs.chat === "auto" && (
              <span className="font-hand text-[15px] text-faint">
                {c.chatAutoHint}
              </span>
            )}
          </Row>
        )}
        <Row label={c.notify}>
          <DoodleSegmented
            aria-label={c.notify.value}
            data-testid="focus-notify"
            onValueChange={(v) => onChange({ notify: v })}
            options={[
              { value: "full", label: c.notifyFull.value },
              { value: "dot", label: c.notifyDot.value },
              { value: "off", label: c.notifyOff.value },
            ]}
            size="sm"
            value={prefs.notify}
          />
        </Row>
        <Row label={c.bench}>
          {onOff(prefs.bench, (v) => onChange({ bench: v }), "focus-bench")}
        </Row>
        {emotes && (
          <Row label={c.emotes}>
            {onOff(
              prefs.emotes,
              (v) => onChange({ emotes: v }),
              "focus-emotes"
            )}
          </Row>
        )}
        <Row label={c.quickOnly}>
          <DoodleSegmented
            aria-label={c.quickOnly.value}
            data-testid="focus-quick-only"
            onValueChange={(v) => onChange({ quickOnly: v === "on" })}
            options={[
              { value: "on", label: c.on.value },
              { value: "off", label: c.off.value },
            ]}
            size="sm"
            value={prefs.quickOnly ? "on" : "off"}
          />
          <span className="font-hand text-[15px] text-faint">
            {c.quickOnlyHint}
          </span>
        </Row>
        <Row label={c.sound}>
          <DoodleSegmented
            aria-label={c.sound.value}
            data-testid="focus-sound"
            onValueChange={(v) => onChange({ sound: v === "on" })}
            options={[
              { value: "on", label: c.on.value },
              { value: "off", label: c.off.value },
            ]}
            size="sm"
            value={focus.sound ? "on" : "off"}
          />
        </Row>
      </fieldset>
      <p className="font-hand text-[14px] text-faint">{c.saved}</p>
    </div>
  );
}
