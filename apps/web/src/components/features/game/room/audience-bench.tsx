/**
 * 观众席 (docs/方案-观战.md §3.1–3.2): who is watching, as avatars on a
 * hand-drawn bench under the board (desktop), a row above my card that can
 * fold down to 「👀 5」 (phone), or a strip on the waiting page. Tapping an
 * avatar shows the name; the host also gets 「请出房间」 (askConfirm).
 */
import {
  type AudienceMember,
  type RoomState,
  SPECTATOR_LIMIT,
} from "@papergenerals/game";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  askConfirm,
  DoodleButton,
  PgAvatar,
  RoughBox,
} from "@/components/doodle";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type Layout = "bench" | "row" | "strip";

export function AudienceBench({
  state,
  onKick,
  layout,
  className,
}: {
  state: RoomState;
  /** The host's 「请出房间」 (after confirming). */
  onKick: (key: string) => void;
  layout: Layout;
  className?: string;
}) {
  const c = useIntlayer("room").bench;
  const [folded, setFolded] = useState(false);
  const members = state.audience ?? [];
  const count = state.spectators;
  const host = !!state.you.host;
  const me = state.you.key;
  const avatars = (size: number) =>
    members.map((m) => (
      <Member
        host={host}
        key={m.key}
        me={m.key === me}
        member={m}
        onKick={onKick}
        size={size}
      />
    ));

  if (layout === "row")
    return (
      <div
        aria-label={c.label({ count }).value}
        className={cn(
          "pointer-events-auto flex min-h-7 items-center gap-1.5",
          className
        )}
        data-testid="audience-row"
        role="group"
      >
        <button
          aria-expanded={!folded}
          aria-label={(folded ? c.expand : c.collapse).value}
          className="relative isolate shrink-0 px-2 py-0.5 font-cute text-[15px] text-ink"
          data-testid="audience-fold"
          onClick={() => setFolded((v) => !v)}
          type="button"
        >
          <RoughBox bg="#fffdf6" radius={10} strokeWidth={1.3} />👀 {count}
        </button>
        {!folded && (
          <div className="flex min-w-0 items-center gap-1 overflow-x-auto py-0.5 [scrollbar-width:none]">
            {avatars(24)}
          </div>
        )}
      </div>
    );

  if (layout === "strip")
    return (
      <div
        aria-label={c.label({ count }).value}
        className={cn("flex flex-wrap items-center gap-2", className)}
        data-testid="audience-strip"
        role="group"
      >
        <span className="font-hand text-[20px] text-ink-soft">
          {c.title}{" "}
          <span className="font-cute text-[16px] text-faint">
            {c.count({ count, limit: SPECTATOR_LIMIT })}
          </span>
        </span>
        {avatars(32)}
      </div>
    );

  // The bench: a paper plank on two pencil legs.
  return (
    <div
      aria-label={c.label({ count }).value}
      className={cn(
        "pointer-events-auto relative isolate flex items-center gap-2 px-5 pt-2 pb-2.5",
        className
      )}
      data-testid="audience-bench"
      role="group"
    >
      <RoughBox
        bg="#fbf1dc"
        fill="#e9c98f"
        hachureGap={8}
        radius={14}
        stroke="#8a5a2b"
        strokeWidth={2}
      />
      <BenchLegs />
      <span className="shrink-0 font-hand text-[19px] whitespace-nowrap text-[#6b4320]">
        {c.title}{" "}
        <span className="font-cute text-[15px]">
          {c.count({ count, limit: SPECTATOR_LIMIT })}
        </span>
      </span>
      <div className="flex items-center gap-1.5">{avatars(30)}</div>
    </div>
  );
}

function BenchLegs() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-x-0 -bottom-3 -z-10 h-4 w-full"
      fill="none"
      preserveAspectRatio="none"
      viewBox="0 0 100 16"
    >
      <path
        d="M10 0 L7 15 M16 0 L13 15 M84 0 L87 15 M90 0 L93 15"
        stroke="#8a5a2b"
        strokeLinecap="round"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function Member({
  member,
  me,
  host,
  size,
  onKick,
}: {
  member: AudienceMember;
  me: boolean;
  host: boolean;
  size: number;
  onKick: (key: string) => void;
}) {
  const c = useIntlayer("room").bench;
  const [open, setOpen] = useState(false);
  const kick = async () => {
    setOpen(false);
    const ok = await askConfirm({
      title: c.kickTitle({ name: member.name }).value,
      description: c.kickText.value,
      confirmText: c.kickYes.value,
      cancelText: c.kickNo.value,
      tone: "danger",
    });
    if (ok) onKick(member.key);
  };
  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        render={
          <button
            aria-label={member.name}
            className={cn(
              "dd-focus shrink-0 rounded-full transition-transform hover:-translate-y-0.5",
              me && "ring-2 ring-crayon-blue ring-offset-1"
            )}
            data-audience={member.key}
            title={member.name}
            type="button"
          />
        }
      >
        <PgAvatar config={member.avatar} name={member.name} size={size} />
      </PopoverTrigger>
      <PopoverContent
        className="relative isolate w-auto max-w-[16rem] gap-2 bg-transparent px-4 py-3 font-cute shadow-none ring-0"
        data-testid="audience-menu"
        side="top"
        sideOffset={8}
      >
        <RoughBox bg="#fffdf6" radius={12} strokeWidth={1.6} />
        <div className="flex items-center gap-2">
          <PgAvatar config={member.avatar} size={40} />
          <div className="min-w-0">
            <div className="truncate text-[17px] text-ink">
              {member.name}
              {me && c.me}
            </div>
            <div className="text-[14px] text-pencil">
              {member.guest ? `${c.guest.value} · ` : ""}
              {c.watching}
            </div>
          </div>
        </div>
        {host && !me && (
          <DoodleButton
            data-testid="audience-kick"
            onClick={kick}
            size="xs"
            tone="red"
          >
            {c.kick}
          </DoodleButton>
        )}
      </PopoverContent>
    </Popover>
  );
}
