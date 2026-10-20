/** Pieces of the waiting page: a seat, the round share buttons, icons, decorations. */
import { type PlayerInfo, type Side } from "@papergenerals/game";
import { type ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import {
  Cloud,
  DoodleCard,
  Flower,
  Grass,
  Heart,
  Mushroom,
  PaperPlane,
  PgAvatar,
  RoughBox,
  Star,
  StarGarland,
  Sun,
  Whale,
} from "@/components/doodle";
import { useGameWords } from "@/game/game-words";
import { cn } from "@/lib/utils";
import { PAPER_INK } from "../hud";
import { PieceCharacter } from "../common/piece-character";

// ---------------------------------------------------------------- seats

export function Seat({
  side,
  player,
  you,
  onInvite,
  invited,
  chess,
}: {
  /** Chess room: the queen stands on the other side of the avatar. */
  chess: boolean;
  side: Side;
  player: PlayerInfo | null;
  you: boolean;
  onInvite: () => void;
  invited: boolean;
}) {
  const { seat: c } = useIntlayer("room");
  const words = useGameWords();
  if (!player)
    return (
      <DoodleCard
        className="flex min-h-[230px] flex-col items-center justify-center px-2 py-4 text-center lg:min-h-[300px]"
        data-testid={`seat-${side}`}
        shadow={false}
        tone="white"
      >
        <WigglePencil />
        <div className="mt-3 font-hand text-[22px] text-ink-soft lg:text-[24px]">
          {c.waiting}
        </div>
        <div className="font-cute text-[15px] text-faint">
          {c.empty({ side: words.side(side) })}
        </div>
        <button
          className="mt-2 font-hand text-[20px] text-crayon-blue hover:underline"
          onClick={onInvite}
          type="button"
        >
          {invited ? c.linkCopied : c.invite}
        </button>
      </DoodleCard>
    );
  return (
    <DoodleCard
      className="flex min-h-[230px] flex-col items-center justify-end px-2 pt-3 pb-4 text-center lg:min-h-[300px]"
      data-testid={`seat-${side}`}
      hatched={false}
      tone={side === "r" ? "red" : "blue"}
    >
      {/* the player's 手绘组合头像, with their side's 帅/将 beside it (and 后 in chess) */}
      <span className="relative lg:hidden">
        <PgAvatar
          config={player.avatar}
          name={player.name}
          seed={player.id}
          size={96}
        />
        <PieceCharacter
          className="absolute -right-5 -bottom-2"
          side={side}
          size={44}
          type="K"
        />
        {chess && (
          <PieceCharacter
            className="absolute -bottom-2 -left-5"
            side={side}
            size={40}
            type="Q"
          />
        )}
      </span>
      <span className="relative hidden lg:block">
        <PgAvatar
          config={player.avatar}
          name={player.name}
          seed={player.id}
          size={136}
        />
        <PieceCharacter
          className="absolute -right-7 -bottom-2"
          side={side}
          size={60}
          type="K"
        />
        {chess && (
          <PieceCharacter
            className="absolute -bottom-2 -left-7"
            side={side}
            size={54}
            type="Q"
          />
        )}
      </span>
      <div className="mt-2 max-w-full truncate font-cute text-[19px] text-ink lg:text-[22px]">
        {player.name}
        {you && c.me}
      </div>
      <div className="font-cute text-[14px] text-pencil lg:text-[15px]">
        <span style={{ color: PAPER_INK[side] }}>{words.side(side)}</span>
        {player.guest ? c.guest : ""}
      </div>
      <div
        className={cn(
          "mt-1 font-hand text-[22px]",
          player.connected ? "text-crayon-green-text" : "text-faint"
        )}
      >
        {player.connected ? c.ready : c.away}
      </div>
    </DoodleCard>
  );
}

function WigglePencil() {
  return (
    <svg
      aria-hidden
      className="h-[86px] w-[96px]"
      fill="none"
      viewBox="0 0 96 86"
    >
      <path
        className="pg-scribble"
        d="M44 22 C 24 22, 14 40, 20 56 C 26 72, 52 76, 64 62 C 76 48, 70 26, 50 22 C 44 21, 38 24, 36 27"
        pathLength={100}
        stroke="#4a4558"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <g className="pg-wiggle" style={{ transformOrigin: "60px 40px" }}>
        <path
          d="M58 36 L80 6 L88 12 L66 42 Z"
          fill="#8a9ae0"
          stroke="#232b6e"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <path
          d="M58 36 L66 42 L56 46 Z"
          fill="#f3d9b1"
          stroke="#232b6e"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
        <path
          d="M80 6 L88 12 L91 8 L84 2 Z"
          fill="#f2a0a8"
          stroke="#232b6e"
          strokeWidth="1.8"
        />
      </g>
    </svg>
  );
}

export function RoundAction({
  icon,
  label,
  onClick,
  tone,
  testId,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  tone: "green" | "yellow" | "blue" | "red";
  testId?: string;
}) {
  const t = {
    green: { bg: "#e8f5dc", fill: "#9cc77a", stroke: "#3f6a2a" },
    yellow: { bg: "#fff4d4", fill: "#f3c24a", stroke: "#8a6a10" },
    blue: { bg: "#e6eafb", fill: "#8a9ae0", stroke: "#232b6e" },
    red: { bg: "#fde6d4", fill: "#f39a6a", stroke: "#8f3a20" },
  }[tone];
  return (
    <button
      className="group dd-focus flex w-[84px] flex-col items-center gap-1.5"
      data-testid={testId}
      onClick={onClick}
      type="button"
    >
      <span
        className="relative isolate grid size-[62px] place-items-center transition-transform group-hover:-rotate-6"
        style={{ color: t.stroke }}
      >
        <RoughBox
          bg={t.bg}
          fill={t.fill}
          hachureGap={6}
          shape="ellipse"
          stroke={t.stroke}
          strokeWidth={2}
        />
        {icon}
      </span>
      <span className="font-cute text-[15px] whitespace-nowrap text-ink">
        {label}
      </span>
    </button>
  );
}

const iconProps = {
  "aria-hidden": true,
  className: "size-7",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: 2.4,
  viewBox: "0 0 24 24",
} as const;

export function ShareIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 15 V3.5 M7.5 7.5 L12 3 L16.5 7.5" />
      <path d="M8 11 H5.5 V20.5 H18.5 V11 H16" />
    </svg>
  );
}
export function LinkIcon() {
  return (
    <svg {...iconProps}>
      <path d="M10 14 a4 4 0 0 0 5.6 0 l3-3 a4 4 0 0 0 -5.6 -5.6 l-1.2 1.2" />
      <path d="M14 10 a4 4 0 0 0 -5.6 0 l-3 3 a4 4 0 0 0 5.6 5.6 l1.2 -1.2" />
    </svg>
  );
}
export function EyeIcon() {
  return (
    <svg {...iconProps}>
      <path d="M2.5 12.5 C 6 6.5, 18 6.5, 21.5 12.5 C 18 17.5, 6 17.5, 2.5 12.5 Z" />
      <circle cx="12" cy="12.3" r="3" />
    </svg>
  );
}
export function DownloadIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 3.5 V15 M7.5 10.5 L12 15 L16.5 10.5" />
      <path d="M4.5 19.5 H19.5" />
    </svg>
  );
}

export function Decorations() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <StarGarland className="absolute -top-1 left-[56%] hidden w-[380px] lg:block" />
      <Cloud className="absolute top-8 right-44 hidden w-24 lg:block" />
      <Sun
        animate="spin"
        className="absolute top-3 right-6 hidden w-24 lg:block"
      />
      <Star className="absolute top-[150px] left-[46%] hidden w-7 lg:block" />
      <PaperPlane className="absolute top-[340px] left-[45.5%] hidden w-20 lg:block" />
      <Heart className="absolute top-[620px] left-[47%] hidden w-6 lg:block" />
      <Flower className="absolute bottom-6 left-[46%] hidden w-8 lg:block" />
      <Grass className="absolute bottom-4 left-10 hidden w-10 lg:block" />
      <Mushroom className="absolute bottom-6 left-24 hidden w-9 lg:block" />
      <Whale
        animate="bob"
        className="absolute right-8 bottom-4 hidden w-36 lg:block"
      />
    </div>
  );
}
