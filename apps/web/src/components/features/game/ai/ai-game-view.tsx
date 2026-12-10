import { ROBOT_AVATAR, type Side } from "@papergenerals/game";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleLoader } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { aiRemainingMs, settingsOf } from "@/game/ai-game";
import { useMyAvatar } from "@/game/avatar/use-my-avatar";
import { GameVariantProvider } from "@/game/game-variant";
import { getGuestIdentity } from "@/game/guest";
import { authClient } from "@/lib/auth-client";
import { boardInset } from "../board/board-insets";
import { BoardView } from "../board/board-view";
import {
  PromotionPicker,
  ShogiPromotionPicker,
} from "../board/promotion-picker";
import { SoundButton } from "../common/sound-settings";
import {
  capturesBy,
  CheckHintNote,
  CheckNote,
  HudHeadline,
  HudToast,
  MobileDock,
  MoreMenu,
  MoveStrip,
  PlayerHud,
  roundOf,
  useFirstCheckHint,
  useWideLayout,
} from "../hud";
import { ShogiHandRack } from "../hud/shogi-hand-rack";
import { AiResult } from "./ai-result";
import { LevelPicker } from "./level-picker";
import { NewGamePanel } from "./new-game-panel";
import { SetupPage } from "./setup-page";
import { useAiGame } from "./use-ai-game";

/** 人机对战 (/ai): the setup page, then the game against the computer. */
export function AiGameView() {
  const {
    game,
    loaded,
    setupOpen,
    settings,
    variant,
    words,
    levelText,
    replayed,
    turn,
    human,
    computer,
    outcome,
    over,
    playing,
    level,
    thinking,
    hinting,
    lastInfo,
    toast,
    canUndo,
    classicOnly,
    setClassicOnly,
    levelOpen,
    setLevelOpen,
    newGameOpen,
    setNewGameOpen,
    resultPeek,
    setResultPeek,
    board,
    showGame,
    undo,
    hint,
    resign,
    startGame,
    previewVariant,
    endGame,
    changeLevel,
  } = useAiGame();
  const t = useIntlayer("ai-game");
  const wide = useWideLayout();

  // ------------------------------------------------------------ names
  const { data: session } = authClient.useSession();
  // (The page renders on the client only: the guest's name is there at once.)
  const [guestName] = useState<string>(() =>
    typeof window === "undefined" ? t.you.value : getGuestIdentity().name
  );
  const myName = session?.user?.name || guestName;
  const { avatar: myAvatar } = useMyAvatar();

  const top: Side = computer;
  const bottom: Side = human;
  const records = replayed.game.moves;
  const caps = capturesBy(records);
  const last = records[records.length - 1];
  const inCheck = playing && !!last?.check;
  const checkHint = useFirstCheckHint(inCheck && turn === human);
  const tcText = words.tc(game?.timeControl);
  const levelLabel = levelText[level].label;
  const headline = !playing
    ? t.headline.over
    : turn === human
      ? (records.length === 0 ? t.headline.youFirst : t.headline.yourTurn)({
          move: words.toMove(turn),
        })
      : t.headline.thinking({ move: words.toMove(turn) });
  const variantTag =
    variant !== "xiangqi" ? `${words.variantName(variant)} · ` : "";
  const shogiHands = variant === "shogi" ? replayed.game.hands : undefined;
  const sub = (
    <>
      {variantTag}
      {t.headline.sub({
        round: words.round(roundOf(records.length)),
        level: levelLabel,
        clock: tcText,
      })}
    </>
  );

  const cards = (compact: boolean) =>
    game
      ? {
          top: (
            <PlayerHud
              active={playing && turn === top}
              avatar={ROBOT_AVATAR}
              captured={caps[top]}
              className={compact ? "min-w-0 flex-1" : undefined}
              clock={aiRemainingMs(game, top, turn, playing)}
              clockBase={playing && game.clocks ? game.clocks[top] : undefined}
              clockStartedAt={
                playing && turn === top ? game.turnStartedAt : null
              }
              compact={compact}
              meta={levelLabel}
              name={t.computer.value}
              side={top}
              status={
                thinking ? (
                  <DoodleLoader delay={false} label={t.player.thinking.value} />
                ) : null
              }
            />
          ),
          bottom: (
            <PlayerHud
              active={playing && turn === bottom}
              avatar={myAvatar}
              captured={caps[bottom]}
              className={compact ? undefined : "mt-auto"}
              clock={aiRemainingMs(game, bottom, turn, playing)}
              clockBase={
                playing && game.clocks ? game.clocks[bottom] : undefined
              }
              clockStartedAt={
                playing && turn === bottom ? game.turnStartedAt : null
              }
              compact={compact}
              meta={bottom === "r" ? t.player.first : t.player.second}
              name={myName}
              side={bottom}
              status={playing && turn === bottom ? t.player.yourTurn : null}
              you
            />
          ),
        }
      : null;

  const actions = (size: "xs" | "sm") =>
    game && !setupOpen ? (
      <>
        <DoodleButton disabled={!canUndo} onClick={undo} size={size}>
          {t.actions.undo}
        </DoodleButton>
        <DoodleButton
          disabled={!playing || turn !== human || hinting}
          onClick={() => void hint()}
          size={size}
          tone="green"
        >
          {hinting ? t.actions.hinting : t.actions.hint}
        </DoodleButton>
        {playing && (
          <DoodleButton onClick={resign} size={size} tone="red">
            {t.actions.resign}
          </DoodleButton>
        )}
        <DoodleButton
          aria-expanded={newGameOpen}
          data-testid="ai-new-game"
          onClick={() => {
            setLevelOpen(false);
            setNewGameOpen((v) => !v);
          }}
          size={size}
          tone="yellow"
        >
          {t.actions.newGame}
        </DoodleButton>
      </>
    ) : null;

  const tools = (block: boolean) => (
    <>
      <DoodleButton
        block={block}
        onClick={() => board.sceneRef.current?.resetView()}
        size="xs"
      >
        {t.actions.view}
      </DoodleButton>
      <DoodleButton
        block={block}
        onClick={() => setClassicOnly((v) => !v)}
        size="xs"
        tone={classicOnly ? "green" : "plain"}
      >
        {classicOnly ? t.actions.classicOn : t.actions.classicOff}
      </DoodleButton>
    </>
  );

  const strip = (compact: boolean) => (
    <MoveStrip
      className={compact ? "flex-1" : "max-h-[480px] min-h-[120px] flex-1"}
      ongoing={playing}
      records={records}
      title={!compact}
    />
  );

  const showHud = !!game && !setupOpen && (!over || resultPeek);
  const c = cards(!wide);

  return (
    <GameVariantProvider value={variant}>
      <main className="paper-grid relative h-dvh w-full overflow-hidden select-none">
        <BoardView
          className="absolute inset-0"
          game
          variant={variant}
          hint={showHud && playing}
          onReady={board.onReady}
          onSquareClick={board.onSquareClick}
          orientation={human}
        />

        {showHud && c && wide && (
          <>
            <HudHeadline
              className="absolute top-3 left-1/2 -translate-x-1/2"
              sub={sub}
              title={headline}
            />
            <div
              className="pointer-events-none absolute inset-y-0 left-0 flex w-[280px] flex-col gap-3 py-4 pl-4"
              {...boardInset("left")}
            >
              {c.top}
              {shogiHands && (
                <ShogiHandRack
                  classicOnly={classicOnly}
                  hand={shogiHands[top]}
                  side={top}
                />
              )}
              {strip(false)}
              {lastInfo && import.meta.env.DEV && (
                <p className="-mt-2 pl-2 font-hand text-[14px] text-faint">
                  {lastInfo.book
                    ? t.debug.book
                    : t.debug.searched({
                        depth: lastInfo.depth,
                        score: lastInfo.score,
                      })}
                </p>
              )}
              <div className="pointer-events-auto flex flex-wrap gap-2 pl-1">
                {actions("sm")}
              </div>
              {shogiHands && (
                <ShogiHandRack
                  classicOnly={classicOnly}
                  hand={shogiHands[bottom]}
                  interactive={playing && turn === human}
                  onSelect={board.selectDrop}
                  selected={board.selectedDrop}
                  showFaceToggle
                  side={bottom}
                />
              )}
              {c.bottom}
            </div>
            <div
              className="pointer-events-auto absolute top-4 right-4 flex max-w-[300px] flex-wrap justify-end gap-1.5"
              {...boardInset("top")}
            >
              <DoodleButton
                render={<LocalizedLink to="/" />}
                size="xs"
                tone="ghost"
              >
                {t.actions.lobby}
              </DoodleButton>
              <div className="relative">
                <DoodleButton
                  onClick={() => setLevelOpen((v) => !v)}
                  size="xs"
                  tone={levelOpen ? "yellow" : "plain"}
                >
                  {t.actions.level}
                </DoodleButton>
                {levelOpen && game && (
                  <LevelPicker current={game.level} onPick={changeLevel} />
                )}
              </div>
              {tools(false)}
              <SoundButton />
            </div>
          </>
        )}

        {showHud && c && !wide && (
          <>
            <div
              className="pointer-events-none absolute inset-x-0 top-0 flex flex-col gap-1.5 p-2.5"
              {...boardInset("top")}
            >
              <div className="flex items-start gap-2">
                {c.top}
                <div className="flex flex-col gap-1.5 pt-1">
                  <SoundButton />
                  <MoreMenu>
                    <DoodleButton
                      block
                      render={<LocalizedLink to="/" />}
                      size="xs"
                    >
                      {t.actions.backToLobby}
                    </DoodleButton>
                    <DoodleButton
                      block
                      onClick={() => setLevelOpen(true)}
                      size="xs"
                    >
                      {t.actions.level}
                    </DoodleButton>
                    {tools(true)}
                  </MoreMenu>
                </div>
              </div>
              <HudHeadline className="mt-1" sub={sub} title={headline} />
              {shogiHands && (
                <ShogiHandRack
                  classicOnly={classicOnly}
                  compact
                  hand={shogiHands[top]}
                  side={top}
                />
              )}
            </div>
            {levelOpen && game && (
              <div className="absolute top-[140px] right-3 z-40">
                <LevelPicker current={game.level} onPick={changeLevel} />
              </div>
            )}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-2.5 pb-[max(env(safe-area-inset-bottom),10px)]"
              {...boardInset("bottom")}
            >
              {shogiHands && (
                <ShogiHandRack
                  classicOnly={classicOnly}
                  compact
                  hand={shogiHands[bottom]}
                  interactive={playing && turn === human}
                  onSelect={board.selectDrop}
                  selected={board.selectedDrop}
                  showFaceToggle
                  side={bottom}
                />
              )}
              {c.bottom}
              <MobileDock actions={actions("xs")} moves={strip(true)} />
            </div>
          </>
        )}

        {showHud && (
          <>
            {inCheck && (
              <CheckNote
                at={turn === human ? "bottom" : "top"}
                compact={!wide}
              />
            )}
            {checkHint && <CheckHintNote compact={!wide} />}
            {toast && <HudToast key={toast.id} text={toast.text} />}
          </>
        )}
        {board.promo &&
          playing &&
          (variant === "shogi" ? (
            <ShogiPromotionPicker
              compact={!wide}
              onCancel={() => board.pickShogiPromotion(null)}
              onPick={(promote) => board.pickShogiPromotion(promote)}
              pieceType={board.promo.pieceType ?? "P"}
              side={human}
            />
          ) : (
            <PromotionPicker
              compact={!wide}
              onCancel={board.cancelPromotion}
              onPick={board.pickPromotion}
              side={human}
            />
          ))}

        {game && over && !setupOpen && outcome && (
          <AiResult
            canUndo={canUndo && outcome.result !== human}
            game={game}
            lastPiece={(() => {
              if (!last) return null;
              const p = replayed.game.board[last.to[1]]?.[last.to[0]];
              return p ? { type: p.type, side: p.side } : null;
            })()}
            onAgain={() =>
              // A game from a position starts there again.
              startGame(
                settingsOf(game),
                game.fen ? { fen: game.fen, side: game.human } : undefined
              )
            }
            onPeekChange={setResultPeek}
            onSetup={() => showGame(null)}
            onUndo={() => {
              setResultPeek(false);
              undo();
            }}
            me={{ name: myName, avatar: myAvatar }}
            outcome={outcome}
            peek={resultPeek}
            records={records}
          />
        )}

        {newGameOpen && game && !setupOpen && (
          <NewGamePanel
            compact={!wide}
            game={game}
            onCancel={() => setNewGameOpen(false)}
            onContinue={(v) => {
              setNewGameOpen(false);
              showGame(v);
            }}
            onEnd={endGame}
            onRestart={(next) => startGame(next)}
            onSetup={() => {
              setNewGameOpen(false);
              showGame(null);
            }}
            over={over}
          />
        )}

        {loaded && setupOpen && (
          <SetupPage
            initial={settings}
            onContinue={showGame}
            onStart={startGame}
            onVariant={previewVariant}
          />
        )}
        {/* (「这个局面没法开始」 from /ai?fen=… lands on the setup page) */}
        {loaded && setupOpen && toast && (
          <HudToast key={toast.id} text={toast.text} />
        )}
      </main>
    </GameVariantProvider>
  );
}
