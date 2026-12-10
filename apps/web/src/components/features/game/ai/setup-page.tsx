import {
  ENGINE_LEVEL_ORDER,
  ROBOT_AVATAR,
  type Side,
  type Variant,
  variantOf,
} from "@papergenerals/game";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  Cloud,
  DoodleButton,
  DoodleCard,
  DoodleSegmented,
  PgAvatar,
  RoughBox,
  Star,
  Sun,
  Underline,
  Whale,
} from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import {
  AI_TIME_CONTROLS,
  type AiGameState,
  type AiSettings,
  type SideChoice,
  unfinishedAiGames,
} from "@/game/ai-game";
import { useGameWords } from "@/game/game-words";
import { cn } from "@/lib/utils";
import { PieceCharacter } from "../common/piece-character";
import { ShogiPieceIcon } from "../common/shogi-piece-icon";
import { SoundButton } from "../common/sound-settings";
import { VariantCards, VariantIcon } from "../common/variant-ui";
import { roundOf } from "../hud";
import { useLevelText } from "./level-text";

/** 「继续上一盘」: one unfinished saved game, opened with one click. */
function ContinueCard({
  game,
  onOpen,
  seed,
}: {
  game: AiGameState;
  onOpen: () => void;
  seed: number;
}) {
  const variant = variantOf(game);
  const { setup: c } = useIntlayer("ai-game");
  const words = useGameWords(variant);
  const level = useLevelText()[game.level].label;
  const plies = game.moves.length;
  const turn: Side = plies % 2 === 0 ? "r" : "b";
  return (
    <button
      className="dd-focus group relative isolate flex w-full flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 text-left transition-transform hover:-rotate-1 sm:flex-nowrap lg:gap-4 lg:px-5 lg:py-4"
      data-testid="ai-continue-card"
      data-variant={variant}
      onClick={onOpen}
      type="button"
    >
      <RoughBox
        bg="#fff6dc"
        fill="#f3c24a"
        fillWeight={1}
        hachureGap={16}
        seed={seed}
        shadow
        stroke="#8a6a10"
        strokeWidth={2.4}
      />
      <VariantIcon className="text-[40px] lg:text-[52px]" variant={variant} />
      <span className="min-w-0 flex-1 basis-[12rem]">
        <span className="block font-cute text-[21px] leading-tight text-ink lg:text-[22px]">
          {c.continue.round({
            variant: words.variantName(variant),
            round: (
              <span className="whitespace-nowrap">
                {words.round(roundOf(plies))}
              </span>
            ),
          })}
        </span>
        <span className="block font-hand text-[16px] leading-snug text-pencil lg:text-[18px]">
          {c.continue.meta({
            level,
            side: words.side(game.human),
            clock: words.tc(game.timeControl),
          })}
        </span>
        <span className="block font-hand text-[16px] leading-snug text-crayon-red lg:text-[17px]">
          {turn === game.human ? c.continue.yourMove : c.continue.computerMove}
        </span>
      </span>
      <span className="relative isolate ml-auto shrink-0 px-3.5 py-1 font-cute text-[17px] text-ink transition-transform group-hover:translate-x-0.5 lg:text-[19px]">
        <RoughBox
          bg="#fffdf6"
          seed={seed + 40}
          shape="pill"
          stroke="#2f2b3a"
          strokeWidth={1.8}
        />
        {c.continue.open}
      </span>
    </button>
  );
}

/** The 人机 setup page: continue a saved game, or pick the game, level, side and clock. */
export function SetupPage({
  initial,
  onStart,
  onContinue,
  onVariant,
}: {
  initial: AiSettings;
  onStart: (s: AiSettings) => void;
  onContinue: (variant: Variant) => void;
  /** The game picked (the board behind the page follows it). */
  onVariant?: (variant: Variant) => void;
}) {
  // Unfinished saved games (one per game), last played first.
  const [saved] = useState(unfinishedAiGames);
  const [variant, setVariant] = useState<Variant>(initial.variant);
  const [level, setLevel] = useState(initial.level);
  const [side, setSide] = useState<SideChoice>(initial.side);
  const [tcIndex, setTcIndex] = useState(() =>
    Math.max(
      0,
      AI_TIME_CONTROLS.findIndex(
        (t) =>
          (t.value === null && initial.timeControl === null) ||
          (t.value?.initialMs === initial.timeControl?.initialMs &&
            t.value?.incrementMs === initial.timeControl?.incrementMs)
      )
    )
  );
  const mySide: Side | null = side === "random" ? null : side;
  const { setup: c, computer } = useIntlayer("ai-game");
  const words = useGameWords(variant);
  const levelText = useLevelText();
  const sides =
    variant === "chess"
      ? c.sidesChess
      : variant === "shogi"
        ? c.sidesShogi
        : c.sides;
  const sideOptions = [
    { value: "r" as const, label: sides.r.value },
    { value: "b" as const, label: sides.b.value },
    { value: "random" as const, label: c.sides.random.value },
  ];
  return (
    <div
      className="absolute inset-0 z-30 overflow-y-auto bg-[rgb(244_239_227/0.9)]"
      data-testid="ai-setup"
    >
      <Sun
        animate="spin"
        className="pointer-events-none absolute top-4 right-6 hidden w-24 lg:block"
      />
      <Cloud className="pointer-events-none absolute top-10 right-40 hidden w-24 lg:block" />
      <Whale
        animate="bob"
        className="pointer-events-none absolute right-8 bottom-6 hidden w-36 lg:block"
      />
      <div className="relative mx-auto max-w-[960px] px-4 pt-4 pb-10 lg:pt-10">
        <header className="flex flex-wrap items-center gap-x-8 gap-y-1">
          <LocalizedLink
            className="font-hand text-[22px] text-ink-soft hover:text-ink"
            to="/"
          >
            {c.back}
          </LocalizedLink>
          <h1 className="font-brush text-[42px] leading-tight text-ink lg:text-[60px]">
            <Underline color="#3c4fae" seed={4}>
              {c.title}
            </Underline>
          </h1>
          <p className="font-hand text-[20px] text-faint lg:text-[24px]">
            {c.sub}
          </p>
          <div className="ml-auto">
            <SoundButton />
          </div>
        </header>

        {saved.length > 0 && (
          <section
            aria-labelledby="ai-continue-title"
            className="mt-5 lg:mt-7"
            data-testid="ai-continue"
          >
            <h2
              className="font-hand text-[24px] text-ink-soft"
              id="ai-continue-title"
            >
              {c.continue.title}
            </h2>
            <div
              className={cn(
                "mt-2 grid gap-3 lg:gap-4",
                saved.length > 1 && "lg:grid-cols-2"
              )}
            >
              {saved.map((g, i) => (
                <ContinueCard
                  game={g}
                  key={g.id}
                  onOpen={() => onContinue(variantOf(g))}
                  seed={11 + i}
                />
              ))}
            </div>
          </section>
        )}

        <DoodleCard
          className="mt-6 px-5 pt-5 pb-6 lg:mt-8 lg:px-8"
          tape="top-left"
        >
          {/* who plays whom */}
          <div className="flex items-center justify-center gap-4 lg:gap-8">
            <div className="flex flex-col items-center">
              {mySide && variant === "chess" ? (
                // chess: the king and the queen
                <span className="flex items-end" data-testid="setup-royals">
                  <PieceCharacter side={mySide} size={88} type="K" />
                  <PieceCharacter
                    className="-ml-4"
                    side={mySide}
                    size={76}
                    type="Q"
                  />
                </span>
              ) : mySide && variant === "shogi" ? (
                <ShogiPieceIcon
                  className="size-[84px]"
                  side={mySide}
                  type="K"
                />
              ) : mySide ? (
                <PieceCharacter side={mySide} size={88} type="K" />
              ) : (
                <span className="grid size-[88px] place-items-center font-brush text-[56px] text-faint">
                  ?
                </span>
              )}
              <span className="font-cute text-[16px] text-ink-soft">
                {c.youAs({
                  side: mySide ? words.side(mySide) : c.random.value,
                })}
              </span>
            </div>
            <span className="font-brush text-[48px] text-ink">{c.versus}</span>
            <div className="flex flex-col items-center">
              <PgAvatar config={ROBOT_AVATAR} name={computer.value} size={88} />
              <span className="font-cute text-[16px] text-ink-soft">
                {c.computerAs({ level: levelText[level].label })}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 className="font-hand text-[24px] text-ink-soft">{c.variant}</h2>
            {variant !== "shogi" && (
              <LocalizedLink
                className="dd-focus font-hand text-[19px] text-crayon-blue underline decoration-dashed underline-offset-4 hover:text-ink"
                data-testid="ai-learn-link"
                params={{ variant }}
                to="/learn/$variant"
              >
                {c.learnLink}
              </LocalizedLink>
            )}
            <LocalizedLink
              className="dd-focus font-hand text-[19px] text-crayon-blue underline decoration-dashed underline-offset-4 hover:text-ink"
              data-testid="ai-rules-link"
              to={
                variant === "chess"
                  ? "/rules/chess"
                  : variant === "shogi"
                    ? "/rules/shogi"
                    : "/rules/xiangqi"
              }
            >
              {c.rulesLink}
            </LocalizedLink>
          </div>
          <div className="mt-2">
            <VariantCards
              onValueChange={(v) => {
                setVariant(v);
                onVariant?.(v);
              }}
              value={variant}
            />
          </div>

          <h2 className="mt-4 font-hand text-[24px] text-ink-soft">
            {c.level}
          </h2>
          <div
            aria-label={c.level.value}
            className="mt-2 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
            role="radiogroup"
          >
            {ENGINE_LEVEL_ORDER.map((lv, i) => {
              const on = lv === level;
              return (
                <button
                  aria-checked={on}
                  className="dd-focus relative isolate flex flex-col items-start px-4 pt-3 pb-3 text-left transition-transform hover:-rotate-1"
                  key={lv}
                  onClick={() => setLevel(lv)}
                  role="radio"
                  type="button"
                >
                  <RoughBox
                    bg={on ? "#fff4d4" : "#fffdf6"}
                    fill={on ? "#f3c24a" : undefined}
                    hachureGap={8}
                    shadow={on}
                    stroke={on ? "#8a6a10" : "#9a93a0"}
                    strokeWidth={on ? 2.4 : 1.5}
                  />
                  <span className="flex w-full items-center justify-between">
                    <span className="font-cute text-[22px] text-ink">
                      {on ? "✓ " : ""}
                      {levelText[lv].label}
                    </span>
                    <span className="flex">
                      {Array.from({ length: i + 1 }, (_, k) => (
                        <Star className="w-4" key={k} />
                      ))}
                    </span>
                  </span>
                  <span className="mt-1 font-hand text-[17px] leading-snug text-pencil">
                    {levelText[lv].blurb}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div>
              <h2 className="font-hand text-[24px] text-ink-soft">{c.side}</h2>
              <DoodleSegmented
                aria-label={c.side.value}
                className="mt-2"
                onValueChange={(v) => setSide(v)}
                options={sideOptions}
                tone="red"
                value={side}
                variant="circle"
              />
            </div>
            <div>
              <h2 className="font-hand text-[24px] text-ink-soft">{c.clock}</h2>
              <DoodleSegmented
                aria-label={c.clock.value}
                className="mt-2"
                onValueChange={(v) => setTcIndex(Number(v))}
                options={AI_TIME_CONTROLS.map((t, i) => ({
                  value: String(i),
                  label: words.tc(t.value),
                }))}
                tone="red"
                value={String(tcIndex)}
                variant="circle"
              />
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <DoodleButton
              className="min-w-[220px] flex-1"
              onClick={() =>
                onStart({
                  variant,
                  level,
                  side,
                  timeControl: AI_TIME_CONTROLS[tcIndex]!.value,
                })
              }
              size="lg"
              tone="red"
            >
              {c.start}
            </DoodleButton>
            <DoodleButton render={<LocalizedLink to="/" />} size="md">
              {c.lobby}
            </DoodleButton>
          </div>
          {saved.some((g) => variantOf(g) === variant) && (
            <p
              className="mt-3 font-hand text-[17px] text-faint"
              data-testid="ai-replaces-note"
            >
              {c.replaces({ variant: words.variantName(variant) })}
            </p>
          )}
        </DoodleCard>
      </div>
    </div>
  );
}
