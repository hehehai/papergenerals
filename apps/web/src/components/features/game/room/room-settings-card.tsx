/** The room settings on the waiting page (read-only chips). */
import { type RoomState, TIME_CONTROLS, variantOf } from "@papergenerals/game";
import { type ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleToggle, RoughBox } from "@/components/doodle";
import { useGameWords } from "@/game/game-words";
import { VariantBadge } from "../common/variant-ui";

// ---------------------------------------------------------------- settings

function StaticChips<V extends string>({
  options,
  value,
  variant = "circle",
}: {
  options: { value: V; label: ReactNode }[];
  value: V;
  variant?: "circle" | "chip";
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <span
            aria-current={on ? "true" : undefined}
            className="dd-chip cursor-default! hover:transform-none!"
            data-selected={on ? "" : undefined}
            data-size="sm"
            data-variant={variant}
            key={o.value}
          >
            {on ? (
              variant === "circle" ? (
                <RoughBox
                  fill="#f39a6a"
                  hachureGap={6}
                  shape="ellipse"
                  stroke="#e0572e"
                  strokeWidth={2.2}
                />
              ) : (
                <RoughBox
                  bg="#e6eafb"
                  fill="#8a9ae0"
                  hachureGap={7}
                  stroke="#232b6e"
                  strokeWidth={2}
                />
              )
            ) : (
              <RoughBox radius={10} stroke="#bdb7c2" strokeWidth={1.2} />
            )}
            {o.label}
          </span>
        );
      })}
    </div>
  );
}

function SettingRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-3 lg:grid-cols-[11rem_minmax(0,1fr)]">
      <span className="font-hand text-[20px] text-ink-soft lg:text-[22px]">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {children}
      </div>
    </div>
  );
}

export function Settings({ state }: { state: RoomState }) {
  const s = state.settings;
  const { settings: c } = useIntlayer("room");
  const words = useGameWords();
  const tcValue = s.timeControl ? words.tc(s.timeControl) : "none";
  const tcOptions: { value: string; label: ReactNode }[] = [
    ...Object.keys(TIME_CONTROLS).map((k) => ({ value: k, label: k })),
    { value: "none", label: c.noClock },
  ];
  // New optional setting; rooms created before it existed are listed.
  const listed = (s as { listed?: boolean }).listed !== false;
  if (!tcOptions.some((o) => o.value === tcValue))
    tcOptions.push({ value: tcValue, label: tcValue });
  const variant = variantOf(s);
  return (
    <div className="mt-6 space-y-3.5" data-testid="room-settings">
      <SettingRow label={c.variant.value}>
        <span data-testid="room-variant">
          <VariantBadge className="text-[16px]" variant={variant} />
        </span>
      </SettingRow>
      <SettingRow label={c.clock.value}>
        <StaticChips options={tcOptions} value={tcValue} />
      </SettingRow>
      <SettingRow label={c.who.value}>
        <StaticChips
          options={[
            { value: "listed", label: c.listed },
            { value: "invite", label: c.invite },
          ]}
          value={listed ? "listed" : "invite"}
          variant="chip"
        />
      </SettingRow>
      <SettingRow label={c.custom.value}>
        <DoodleToggle
          checked={s.allowCustomPieces}
          disabled
          hint={s.allowCustomPieces ? c.customOn : c.customOff}
          label={s.allowCustomPieces ? c.allowed : c.notAllowed}
          onCheckedChange={() => {}}
          size="sm"
        />
      </SettingRow>
      <SettingRow label={c.spectate.value}>
        <DoodleToggle
          checked={s.allowSpectators !== false}
          disabled
          hint={s.allowSpectators !== false ? c.spectateOn : c.spectateOff}
          label={s.allowSpectators !== false ? c.allowed : c.notAllowed}
          onCheckedChange={() => {}}
          size="sm"
        />
      </SettingRow>
      {s.allowSpectators !== false && (
        <SettingRow label={c.emotes.value}>
          <DoodleToggle
            checked={s.allowEmotes !== false}
            disabled
            hint={s.allowEmotes !== false ? c.emotesOn : c.emotesOff}
            label={s.allowEmotes !== false ? c.allowed : c.notAllowed}
            onCheckedChange={() => {}}
            size="sm"
          />
        </SettingRow>
      )}
      <SettingRow label={c.side.value}>
        <StaticChips
          options={[
            {
              value: "r",
              label:
                variant === "shogi"
                  ? words.side("r")
                  : variant === "chess"
                    ? c.white
                    : c.red,
            },
            {
              value: "b",
              label: variant === "shogi" ? words.side("b") : c.black,
            },
            { value: "random", label: c.random },
          ]}
          value={s.hostSide}
        />
      </SettingRow>
      <p className="font-hand text-[16px] text-faint">{c.fixed}</p>
    </div>
  );
}
