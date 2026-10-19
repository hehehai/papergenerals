/**
 * Waiting / share page of a room (mockup 02-room-share): room code, QR code,
 * link + share buttons on the left; seats and the (read-only) room settings
 * on the right. Shown while the room status is `waiting`.
 */
import {
  type PlayerInfo,
  type RoomState,
  type Side,
  TIME_CONTROLS,
  variantOf,
} from "@papergenerals/game";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { type ReactNode, useMemo, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { encode } from "uqr";
import {
  Cloud,
  DoodleButton,
  DoodleCard,
  DoodleInput,
  DoodleToggle,
  Flower,
  Grass,
  Heart,
  Mushroom,
  PaperPlane,
  PgAvatar,
  RoughBox,
  Star,
  StarGarland,
  StickyNote,
  Sun,
  Underline,
  Whale,
} from "@/components/doodle";
import { canvasFont } from "@/game/canvas-fonts";
import { useGameWords } from "@/game/game-words";
import { cn } from "@/lib/utils";
import { SIDE_INK } from "./game-hud";
import { PieceCharacter, pieceCharacterUrl } from "./piece-character";
import {
  canWebShare,
  copyText,
  isWeChat,
  shareOrCopy,
  useFlag,
  useRoomLink,
} from "./share";
import { VariantBadge } from "./variant-ui";

export function RoomWaiting({ state }: { state: RoomState }) {
  const link = useRoomLink(state.code);
  const seated = state.you.side;
  // Client-only route (ssr: false), so the browser can be asked right away.
  const [wechat] = useState(isWeChat);
  const [webShare] = useState(canWebShare);
  const { share, waiting: c } = useIntlayer("room");
  const { locale } = useLocale();
  const chess = variantOf(state.settings) === "chess";
  const shareData = {
    title: share.title.value,
    text: (chess ? share.inviteChess : share.invite)({ code: state.code })
      .value,
    url: link,
  };
  const [copied, flagCopied] = useFlag();
  const [invited, flagInvited] = useFlag();
  const invite = async () => {
    const r = await shareOrCopy(shareData);
    if (r === "copied") flagInvited();
  };
  const copy = async () => {
    if (await copyText(link)) flagCopied();
  };

  // My seat first, then the other one.
  const first: Side =
    seated ?? (state.players.r || !state.players.b ? "r" : "b");
  const second: Side = first === "r" ? "b" : "r";

  return (
    <div
      className="paper-grid absolute inset-0 z-20 overflow-y-auto"
      data-testid="room-waiting"
    >
      <Decorations />
      <div className="relative mx-auto max-w-[1360px] px-4 pt-4 pb-10 lg:px-14 lg:pt-10">
        {/* header */}
        <header className="flex flex-wrap items-center gap-x-8 gap-y-1">
          <LocalizedLink
            className="font-hand text-[22px] text-ink-soft hover:text-ink"
            to="/"
          >
            {c.back}
          </LocalizedLink>
          <h1 className="font-brush text-[42px] leading-tight text-ink lg:text-[60px]">
            <Underline color="#3c4fae" seed={2}>
              {seated ? c.titleHost : c.titleGuest}
            </Underline>
          </h1>
          <p className="font-hand text-[20px] text-faint lg:text-[24px]">
            {seated ? c.subHost : c.subGuest}
          </p>
        </header>

        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-[100px]">
          {/* left: code, QR, link, share */}
          <DoodleCard className="px-5 pt-5 pb-6 lg:px-8 lg:pt-7" seed="share">
            <div className="font-hand text-[24px] text-ink-soft">{c.code}</div>
            <div
              className="relative isolate mt-1 inline-block px-5 py-1"
              data-testid="room-code"
            >
              <RoughBox
                bg="#fde6d4"
                fill="#f39a6a"
                hachureGap={7}
                stroke="#c8401f"
                strokeWidth={2.6}
              />
              <span className="font-cute text-[48px] tracking-[0.06em] text-[#c8401f] lg:text-[64px]">
                XQ-{state.code}
              </span>
            </div>
            <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-hand text-[18px] text-faint">
              <VariantBadge
                className="text-[16px]"
                variant={variantOf(state.settings)}
              />
              {c.codeHint}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <QrCode
                className="w-[168px] lg:w-[184px]"
                label={c.qrLabel({ code: `XQ-${state.code}` }).value}
                text={link}
              />
              <div className="font-hand text-[24px] leading-[1.6] text-ink-soft">
                {c.scan1}
                <br />
                {c.scan2}
                <br />
                {c.scan3}
                <div className="font-hand text-[18px] text-faint">
                  {c.noApp}
                </div>
              </div>
            </div>

            <DoodleInput
              aria-label={c.linkLabel.value}
              end={
                <DoodleButton onClick={copy} size="sm" tone="yellow">
                  {copied ? c.copied : c.copy}
                </DoodleButton>
              }
              frameClassName="mt-5"
              onFocus={(e) => e.currentTarget.select()}
              readOnly
              start={<span aria-hidden>🔗</span>}
              value={link}
            />

            <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
              <div className="flex flex-wrap items-start gap-4">
                {webShare && (
                  <RoundAction
                    icon={<ShareIcon />}
                    label={c.systemShare.value}
                    onClick={invite}
                    tone="green"
                  />
                )}
                <RoundAction
                  icon={<LinkIcon />}
                  label={copied ? c.copied.value : c.copyLink.value}
                  onClick={copy}
                  tone="yellow"
                />
                <RoundAction
                  icon={<DownloadIcon />}
                  label={c.saveQr.value}
                  onClick={() =>
                    void saveQrPng(link, {
                      caption: (chess ? c.qrCaptionChess : c.qrCaption)({
                        code: state.code,
                      }).value,
                      file: c.qrFile({ code: state.code }).value,
                      locale,
                    })
                  }
                  tone="blue"
                />
              </div>
              <StickyNote
                className="ml-auto w-fit max-w-[250px] font-hand text-[20px] leading-snug text-[#3a3020]"
                rotate={-3}
              >
                {c.autoStart1}
                <br />
                {c.autoStart2}
                <br />
                {c.autoStart3}
              </StickyNote>
            </div>
          </DoodleCard>

          {/* right: seats + settings */}
          <DoodleCard className="px-5 pt-5 pb-6 lg:px-8 lg:pt-7" seed="seats">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-hand text-[30px] text-ink">
                {c.waitingFoe}
                <span className="pg-wiggle inline-block">…</span>
              </h2>
              {state.spectators > 0 && (
                <span className="font-cute text-[15px] text-faint">
                  {c.spectators({ count: state.spectators })}
                </span>
              )}
            </div>

            <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 lg:gap-4">
              <Seat
                chess={chess}
                invited={invited}
                onInvite={invite}
                player={state.players[first]}
                side={first}
                you={seated === first}
              />
              <span className="font-brush text-[44px] text-ink lg:text-[64px]">
                {c.versus}
              </span>
              <Seat
                chess={chess}
                invited={invited}
                onInvite={invite}
                player={state.players[second]}
                side={second}
                you={seated === second}
              />
            </div>

            <Settings state={state} />

            <div className="mt-6 flex flex-wrap gap-4">
              <DoodleButton render={<LocalizedLink to="/" />} size="md">
                {seated ? c.cancel : c.lobby}
              </DoodleButton>
              <DoodleButton className="min-w-0 flex-1" disabled size="md">
                {c.start}
              </DoodleButton>
            </div>
          </DoodleCard>
        </div>
      </div>

      {wechat && (
        <div
          className="fixed top-2 right-3 z-50 flex flex-col items-end"
          data-testid="wechat-hint"
        >
          <span className="mr-3 font-hand text-[36px] leading-none text-crayon-red">
            ↗
          </span>
          <StickyNote
            className="font-hand text-[20px] text-ink"
            rotate={2}
            tape={false}
          >
            {c.wechat}
          </StickyNote>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- seats

function Seat({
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
        <span style={{ color: SIDE_INK[side] }}>{words.side(side)}</span>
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

function Settings({ state }: { state: RoomState }) {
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
      <SettingRow label={c.side.value}>
        <StaticChips
          options={[
            { value: "r", label: variant === "chess" ? c.white : c.red },
            { value: "b", label: c.black },
            { value: "random", label: c.random },
          ]}
          value={s.hostSide}
        />
      </SettingRow>
      <p className="font-hand text-[16px] text-faint">{c.fixed}</p>
    </div>
  );
}

// ---------------------------------------------------------------- share UI

function RoundAction({
  icon,
  label,
  onClick,
  tone,
}: {
  icon: ReactNode;
  label: string;
  onClick: () => void;
  tone: "green" | "yellow" | "blue" | "red";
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

function ShareIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 15 V3.5 M7.5 7.5 L12 3 L16.5 7.5" />
      <path d="M8 11 H5.5 V20.5 H18.5 V11 H16" />
    </svg>
  );
}
function LinkIcon() {
  return (
    <svg {...iconProps}>
      <path d="M10 14 a4 4 0 0 0 5.6 0 l3-3 a4 4 0 0 0 -5.6 -5.6 l-1.2 1.2" />
      <path d="M14 10 a4 4 0 0 0 -5.6 0 l-3 3 a4 4 0 0 0 5.6 5.6 l1.2 -1.2" />
    </svg>
  );
}
function DownloadIcon() {
  return (
    <svg {...iconProps}>
      <path d="M12 3.5 V15 M7.5 10.5 L12 15 L16.5 10.5" />
      <path d="M4.5 19.5 H19.5" />
    </svg>
  );
}

function Decorations() {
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

// ---------------------------------------------------------------- QR code

function qrMatrix(text: string) {
  return encode(text, { ecc: "Q", border: 0 });
}

function modulesPath(data: boolean[][]) {
  let d = "";
  data.forEach((row, y) =>
    row.forEach((on, x) => {
      if (on) d += `M${x} ${y}h1v1h-1z`;
    })
  );
  return d;
}

/** Scannable QR code (crisp modules) in a hand-drawn frame, horse in the middle. */
export function QrCode({
  text,
  label,
  className,
}: {
  text: string;
  label: string;
  className?: string;
}) {
  const qr = useMemo(() => qrMatrix(text), [text]);
  const pad = 2;
  const vb = qr.size + pad * 2;
  return (
    <div
      className={cn("relative isolate aspect-square shrink-0 p-2", className)}
      data-qr-text={text}
      data-testid="room-qr"
    >
      <RoughBox bg="#fff" stroke="#2f2b3a" strokeWidth={2.2} />
      <svg
        aria-label={label}
        className="size-full"
        role="img"
        shapeRendering="crispEdges"
        viewBox={`${-pad} ${-pad} ${vb} ${vb}`}
      >
        <rect fill="#fff" height={vb} width={vb} x={-pad} y={-pad} />
        <path d={modulesPath(qr.data)} fill="#2f2b3a" />
      </svg>
      <span className="absolute top-1/2 left-1/2 grid size-[19%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-md bg-white p-px">
        <PieceCharacter side="r" size={30} type="N" />
      </span>
    </div>
  );
}

/** Download the QR code as a PNG with the room code under it. */
async function saveQrPng(
  text: string,
  { caption, file, locale }: { caption: string; file: string; locale: string }
) {
  const qr = qrMatrix(text);
  const scale = 16;
  const margin = 4 * scale;
  const qrPx = qr.size * scale;
  const w = qrPx + margin * 2;
  const h = w + 90;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#2f2b3a";
  qr.data.forEach((row, y) =>
    row.forEach((on, x) => {
      if (on)
        ctx.fillRect(margin + x * scale, margin + y * scale, scale, scale);
    })
  );
  // Horse in the middle (the QR uses level Q, so a small logo is safe).
  try {
    const url = await pieceCharacterUrl("N", "r");
    const img = new Image();
    img.src = url;
    await img.decode();
    const box = Math.round(qrPx * 0.19);
    const bx = margin + (qrPx - box) / 2;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(bx, bx, box, box);
    const s = Math.min(box / img.width, box / img.height) * 0.92;
    ctx.drawImage(
      img,
      bx + (box - img.width * s) / 2,
      bx + (box - img.height * s) / 2,
      img.width * s,
      img.height * s
    );
  } catch {
    // no logo, the code still scans
  }
  ctx.fillStyle = "#c8401f";
  ctx.font = await canvasFont("cute", 44, locale);
  ctx.textAlign = "center";
  ctx.fillText(caption, w / 2, w + 40);
  const blob = await new Promise<Blob | null>((r) =>
    canvas.toBlob(r, "image/png")
  );
  if (!blob) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
