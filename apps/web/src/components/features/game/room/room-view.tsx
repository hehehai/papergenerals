import { canAbort, type Side, other, variantOf } from "@papergenerals/game";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  askConfirm,
  DoodleButton,
  DoodleLoader,
  PageLoader,
} from "@/components/doodle";
import {
  playCue,
  resultCue,
  useCueOnChange,
  useGameAudio,
  useVoicePreset,
} from "@/game/audio";
import type { Designs } from "@/game/board-scene";
import { GameVariantProvider } from "@/game/game-variant";
import { useGameWords } from "@/game/game-words";
import { ReplayCache } from "@/game/replay-cache";
import { useMyDesigns } from "@/game/use-my-designs";
import { remainingMs, useRoom } from "@/game/use-room";
import { formatClock } from "@/game/clock";
import { guardsLeaving } from "@/game/leave-rules";
import { boardInset } from "../board/board-insets";
import { BoardView } from "../board/board-view";
import { useGameBoard } from "../board/use-game-board";
import { ConnectionModeBadge } from "./connection-badge";
import {
  capturesBy,
  ChatPanel,
  CheckHintNote,
  CheckNote,
  DrawOfferNote,
  HudHeadline,
  HudToast,
  MobileDock,
  MoreMenu,
  MoveStrip,
  PlayerHud,
  roundOf,
  useFirstCheckHint,
  useToast,
  useWideLayout,
} from "../hud";
import {
  PromotionPicker,
  ShogiPromotionPicker,
} from "../board/promotion-picker";
import { ShogiHandRack } from "../hud/shogi-hand-rack";
import { InviteButton } from "./invite-button";
import { useOnline } from "@/hooks/use-online";
import { OfflineRoomPanel } from "../../pwa/lazy";
import { useHoldUpdates } from "../../pwa/use-pwa";
import { useNoticeText } from "./notice-text";
import { AudienceBench } from "./audience-bench";
import { AwayNote } from "./away-note";
import { StallNote } from "./stall-note";
import { ElsewherePanel } from "./elsewhere-panel";
import { markRoomGame } from "@/game/my-game-hint";
import { useLeaveGuard } from "./use-leave-guard";
import { RoomDenied } from "./room-denied";
import { RoomResult } from "./room-result";
import { RoomWaiting } from "./room-waiting";
import { SoundButton } from "../common/sound-settings";
import { exposeTestHook } from "@/lib/test-hooks";
import { resolveFocus } from "@/game/focus-prefs";
import { useClassicOnly } from "@/game/game-prefs";
import { cn } from "@/lib/utils";
import { ChatClip, ChatTabBadge, ChatTopNote } from "./chat-clip";
import { FocusButton } from "./focus-button";
import { ReplayBar } from "./replay-bar";
import { useTimeLeft } from "../hud/use-countdown";
import { useFocusPrefs } from "./use-focus-prefs";
import { useRoomChat } from "./use-room-chat";
import { EmoteButton } from "../emotes/emote-button";
import { audio } from "@/game/audio";

/**
 * A room (/r/$code): waiting for the opponent, the game, the result.
 * `watch`: opened with the 观战链接 (`?watch=1`) — never takes a seat.
 */
export function RoomView({
  code,
  watch = false,
}: {
  code: string;
  watch?: boolean;
}) {
  const myDesigns = useMyDesigns();
  const room = useRoom(code, { myDesigns, watch });
  const { state } = room;
  const [classicOnly, setClassicOnly] = useClassicOnly();
  const [toast, showToast] = useToast();
  const c = useIntlayer("room");
  // 棋种 of the room (rooms from before variants: xiangqi).
  const variant = variantOf(state?.settings);
  const words = useGameWords(variant);
  const noticeText = useNoticeText();

  const mySide = state?.you.side ?? null;
  // Spectators may turn the board around (default: the side moving first below).
  const [flipped, setFlipped] = useState(false);
  const orientation: Side = mySide ?? (flipped ? "b" : "r");
  // Incremental: one new move plays one move, not the whole game.
  const cache = useMemo(() => new ReplayCache(), []);
  const replayed = useMemo(
    () => cache.get(state?.moves ?? [], variant),
    [cache, state?.moves, variant]
  );
  const turn = replayed.game.turn;
  const stateRef = useRef(state);
  stateRef.current = state;
  const c2 = useIntlayer("room-focus");

  // ------------------------------------------------------------ 回看棋步
  // Spectators (and players once the game is over) look back at an earlier
  // move on this page only; new moves wait behind 「回到最新」.
  const canReplay = !!state && (!state.you.side || state.status !== "playing");
  const [viewPly, setViewPly] = useState<number | null>(null);
  const [behind, setBehind] = useState(false);
  const viewRef = useRef(viewPly);
  viewRef.current = viewPly;

  const designs: Designs = useMemo(() => {
    if (!state || classicOnly || !state.settings.allowCustomPieces)
      return { r: null, b: null };
    return state.designs;
  }, [classicOnly, state]);

  // ------------------------------------------------------------ board
  useGameAudio(state?.status === "playing");
  const voiceOf = useVoicePreset(designs, mySide);
  const board = useGameBoard({
    cache,
    designs,
    position: () => {
      const s = stateRef.current;
      if (!s) return null;
      const view = viewRef.current;
      return {
        moves: view === null ? s.moves : s.moves.slice(0, view),
        variant: variantOf(s.settings),
      };
    },
    player: () => {
      const s = stateRef.current;
      if (!s || s.status !== "playing" || !s.you.side) return null;
      return {
        moves: s.moves,
        variant: variantOf(s.settings),
        side: s.you.side,
      };
    },
    play: (m, ply) => {
      room.move(
        m.from ? [m.from[0], m.from[1]] : null,
        [m.to[0], m.to[1]],
        ply,
        {
          promotion: m.promotion,
          promote: m.promote,
          drop: m.drop,
        }
      );
    },
    voiceOf,
  });
  const { sceneRef, animating, promo } = board;

  useEffect(
    () =>
      room.subscribe((e) => {
        if (e.type === "resync") {
          board.resync();
        } else if (e.type === "moved") {
          // Looking back: the board stays, 「回到最新」 says there is more.
          if (viewRef.current !== null) {
            setBehind(true);
            return;
          }
          board.clearPromotion();
          const s = room.getState();
          const after = s
            ? cache.get(s.moves.slice(0, e.ply), variantOf(s.settings)).game
            : null;
          board.animateMove(e.move, after);
        } else if (e.type === "ended") {
          const s = room.getState();
          if (s?.result) {
            const cue = resultCue(s.result, s.you.side);
            animating.current = animating.current.then(() => playCue(cue));
          }
        }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [room.subscribe, cache]
  );

  useEffect(() => {
    if (room.notice)
      showToast(
        noticeText(room.notice),
        room.notice.code === "welcome_back" ? 3500 : undefined
      );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.notice]);

  // Test hook (dev only): click a board square without raycasting.
  useEffect(
    () =>
      exposeTestHook("__pg", {
        click: board.onSquareClick,
        state: () => stateRef.current,
        scene: () => sceneRef.current,
      }),
    [board.onSquareClick, sceneRef]
  );

  const records = replayed.game.moves;
  /** Look at the position after `ply` (null / the last one: live). */
  const view = (ply: number | null) => {
    const live = ply === null || ply >= records.length;
    const prev = viewRef.current ?? records.length;
    const next = live ? null : Math.max(0, ply);
    viewRef.current = next;
    setViewPly(next);
    if (live) setBehind(false);
    const to = next ?? records.length;
    const s = stateRef.current;
    if (s && to === prev + 1 && records[prev]) {
      const after = cache.get(s.moves.slice(0, to), variantOf(s.settings)).game;
      board.animateMove(records[prev], after);
    } else board.resync();
  };
  const viewRound = state?.round;
  useEffect(() => {
    if (viewRef.current === null) return;
    viewRef.current = null;
    setViewPly(null);
    setBehind(false);
    board.resync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewRound, canReplay]);
  useEffect(() => {
    if (!canReplay) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, [contenteditable]")) return;
      const at = viewRef.current ?? records.length;
      if (e.key === "ArrowLeft" && at > 0) view(at - 1);
      else if (e.key === "ArrowRight" && viewRef.current !== null) view(at + 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const last = records[records.length - 1];
  const playing = state?.status === "playing";
  const online = useOnline();
  // Players aren't interrupted by 「有新版本啦」 (spectators may see it).
  useHoldUpdates(!!playing && !!mySide);
  // Seated in a game: the home page asks about it later (G1 phase 2).
  const seatedInGame = !!playing && !!mySide;
  useEffect(() => {
    if (seatedInGame) markRoomGame();
  }, [seatedInGame]);
  // Playing in another room (G1 phase 2): 「你还有一局没下完」 until dismissed.
  const elsewhere = state?.you.elsewhere ?? null;
  const [watchHere, setWatchHere] = useState<string | null>(null);
  // Leaving mid-game asks first (G1): 继续下棋 / 暂时离开 / 认输并离开.
  useLeaveGuard({
    active: guardsLeaving(state),
    early: !!state && canAbort(state.moves.length),
    resignAndWait: room.resignAndWait,
  });
  const inCheck = !!(playing && last?.check);
  const checkHint = useFirstCheckHint(inCheck && turn === mySide);
  const [resultPeek, setResultPeek] = useState(false);
  const wide = useWideLayout();
  const [prefs, updatePrefs] = useFocusPrefs();
  const focus = resolveFocus(prefs, {
    player: !!mySide,
    live: state?.status === "playing",
  });
  const chatState = useRoomChat({
    lines: room.chat,
    state,
    focus,
    wide,
    serverNow: () => Date.now() + room.clockOffset,
  });
  const [movesOpen, setMovesOpen] = useState(false);
  // a reaction's sound (贴图音效; 观众的贴图 off: neither seen nor heard)
  const lastReaction = room.reactions[room.reactions.length - 1];
  const reactionSeq = useRef(0);
  useEffect(() => {
    if (!lastReaction || lastReaction.seq <= reactionSeq.current) return;
    reactionSeq.current = lastReaction.seq;
    if (focus.emotes) audio.emote(lastReaction.id);
  }, [lastReaction, focus.emotes]);
  const round = state?.round;
  useEffect(() => setResultPeek(false), [round]);

  // `undefined` until the room is loaded: no sounds for what was already there.
  const foe = state && mySide ? state.players[other(mySide)] : null;
  useCueOnChange(state ? (foe?.id ?? null) : undefined, "join");
  if (room.denied)
    return <RoomDenied denied={room.denied} onRetry={room.retry} />;
  if (!state && !online) {
    return (
      <div className="paper-grid grid h-dvh place-items-center p-4">
        <OfflineRoomPanel />
      </div>
    );
  }
  if (!state) {
    return (
      <div
        className="paper-grid grid h-dvh place-items-center"
        data-testid="room-loading"
      >
        <PageLoader
          label={
            room.status === "reconnecting"
              ? c.loading.reconnecting.value
              : c.loading.entering.value
          }
        />
      </div>
    );
  }

  const top: Side = other(orientation);
  const bottom: Side = orientation;
  const caps = capturesBy(records);
  const offline = room.status !== "open";
  const tc = words.tc(state.settings.timeControl);

  const headline =
    state.status === "ended"
      ? c.headline.over
      : turn === mySide
        ? c.headline.yourTurn({ move: words.toMove(turn) })
        : mySide
          ? c.headline.waitFoe({ move: words.toMove(turn) })
          : words.toMove(turn);
  const variantTag =
    variant !== "xiangqi" ? `${words.variantName(variant)} · ` : "";
  const shogiHands =
    variant === "shogi"
      ? (viewPly === null
          ? replayed.game
          : cache.get((state.moves ?? []).slice(0, viewPly), variant).game
        ).hands
      : undefined;
  const sub = (
    <>
      {variantTag}
      {words.round(roundOf(records.length))} · {tc}
      {mySide ? "" : c.headline.watching}
      <ConnectionModeBadge transport={room.transport} />
    </>
  );

  const awayOf = (side: Side) => (playing ? state.away?.[side] : undefined);
  const foeSide = mySide ? other(mySide) : null;
  const foeAway = foeSide ? awayOf(foeSide) : undefined;
  const playerProps = (side: Side, compact = false) => {
    const p = state.players[side];
    const active = playing && turn === side;
    const away = awayOf(side);
    return {
      side,
      compact,
      name: p?.name ?? c.player.empty.value,
      avatar: p?.avatar ?? null,
      avatarSeed: p?.id ?? null,
      you: mySide === side,
      meta: p ? (p.guest ? c.player.guest : null) : c.player.waitingSeat,
      clock: remainingMs(state, side, room.clockOffset),
      clockBase:
        active && state.clocks?.since != null ? state.clocks[side] : undefined,
      clockStartedAt: active ? state.clocks?.since : null,
      clockOffset: room.clockOffset,
      active,
      captured: caps[side],
      status:
        mySide === side && offline ? (
          <DoodleLoader
            delay={false}
            label={c.player.reconnecting.value}
            tone="red"
          />
        ) : away ? (
          <AwayClock until={away.until} offset={room.clockOffset} />
        ) : p && !p.connected ? (
          <span className="text-faint">{c.player.offline}</span>
        ) : active ? (
          mySide === side ? (
            c.player.yourTurn
          ) : (
            <DoodleLoader delay={false} label={c.player.thinking.value} />
          )
        ) : null,
    };
  };

  const drawPending = !!state.drawOffer && state.drawOffer === mySide;
  const early = canAbort(state.moves.length);
  const actions = (size: "xs" | "sm") =>
    playing && mySide ? (
      <>
        <DoodleButton
          disabled={!!state.drawOffer}
          onClick={() => room.send({ t: "draw_offer" })}
          size={size}
        >
          {drawPending ? c.actions.drawOffered : c.actions.offerDraw}
        </DoodleButton>
        {early ? (
          // Before both moved: 「取消对局」 (void, G1 phase 3).
          <DoodleButton
            data-testid="abort-game"
            onClick={async () => {
              const ok = await askConfirm({
                title: c.abort.title.value,
                description: c.abort.text.value,
                confirmText: c.abort.yes.value,
                cancelText: c.abort.no.value,
                tone: "danger",
              });
              if (ok) room.send({ t: "resign" });
            }}
            size={size}
            tone="red"
          >
            {c.abort.button}
          </DoodleButton>
        ) : (
          <DoodleButton
            onClick={async () => {
              const ok = await askConfirm({
                title: c.actions.confirmResign.title.value,
                description: c.actions.confirmResign.text.value,
                confirmText: c.actions.resign.value,
                cancelText: c.actions.confirmResign.no.value,
                tone: "danger",
              });
              if (ok) room.send({ t: "resign" });
            }}
            size={size}
            tone="red"
          >
            {c.actions.resign}
          </DoodleButton>
        )}
      </>
    ) : null;

  const spectating = !mySide;
  const allowSpectators = state.settings.allowSpectators !== false;
  const bench = state.spectators > 0 && focus.bench;
  const focusButton = (block = false) => (
    <FocusButton
      block={block}
      focus={focus}
      onChange={updatePrefs}
      emotes
      player={!!mySide}
      prefs={prefs}
      wide={wide}
    />
  );
  // 贴图表情: spectators react on the bench (if the room allows), everyone
  // can stick one in their chat channel.
  const allowEmotes = state.settings.allowEmotes !== false;
  const benchReact =
    !mySide && allowEmotes && room.status === "open" ? (
      <EmoteButton
        label="👏"
        onSend={(id) => room.sendEmote(id)}
        testId="bench-emote"
      />
    ) : undefined;
  const benchProps = {
    onKick: room.kick,
    reactions: focus.emotes ? room.reactions : undefined,
    react: benchReact,
    state,
  };
  const tools = (size: "xs" | "sm", block = false) => (
    <>
      {allowSpectators && (
        <InviteButton block={block} code={state.code} size={size} watch />
      )}
      {spectating && (
        <DoodleButton
          block={block}
          data-testid="flip-board"
          onClick={() => setFlipped((v) => !v)}
          size={size}
        >
          {c.actions.flip}
        </DoodleButton>
      )}
      <DoodleButton
        block={block}
        onClick={() => sceneRef.current?.resetView()}
        size={size}
      >
        {c.actions.view}
      </DoodleButton>
      <DoodleButton
        block={block}
        onClick={() => setClassicOnly((v) => !v)}
        size={size}
        tone={classicOnly ? "green" : "plain"}
      >
        {classicOnly ? c.actions.classicOn : c.actions.classicOff}
      </DoodleButton>
    </>
  );

  const chatHint =
    chatState.tab === "game" && !mySide
      ? c2.hints.playersOnly
      : chatState.tab === "audience" && mySide
        ? c2.hints.audienceOnly
        : chatState.tab === "audience" && state.status === "playing"
          ? c2.hints.hidden
          : undefined;
  const chat = (bare = false) => (
    <ChatPanel
      bare={bare}
      canChat={room.status === "open"}
      channels={{
        tabs: chatState.tabs,
        tab: chatState.tab,
        onTab: chatState.setTab,
        unread: chatState.unread,
        canSpeak: chatState.canSpeak,
        hint: chatHint,
      }}
      className={bare ? "flex-1" : "max-h-[600px] min-h-0 flex-1"}
      focusAt={chatState.focusAt}
      isMine={chatState.isMine}
      lines={chatState.lines}
      mySide={mySide}
      onFold={bare ? undefined : () => chatState.setOpen(false)}
      onQuick={(id) => room.send({ t: "quick", id })}
      onSend={(text) => room.send({ t: "chat", text })}
      speakerOf={chatState.speakerOf}
      emoteButton={
        chatState.canSpeak &&
        room.status === "open" &&
        (mySide || allowEmotes) ? (
          <EmoteButton onSend={(id) => room.sendEmote(id, true)} />
        ) : undefined
      }
      stillEmote={(l) => l.channel === "audience" && !focus.emotes}
      hidden={chatState.hidden}
    />
  );
  const strip = (props: { className: string; title?: boolean }) => (
    <MoveStrip
      {...props}
      onPick={canReplay ? view : undefined}
      ongoing={!!playing}
      records={records}
      viewPly={viewPly}
    />
  );
  const replayBar = viewPly !== null && (
    <ReplayBar
      behind={behind}
      onView={view}
      ply={viewPly}
      total={records.length}
    />
  );

  const showHud =
    state.status === "playing" || (state.status === "ended" && resultPeek);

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
          orientation={orientation}
        />

        {showHud && wide && (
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
              <PlayerHud {...playerProps(top)} />
              {shogiHands && (
                <ShogiHandRack
                  classicOnly={classicOnly}
                  hand={shogiHands[top]}
                  side={top}
                />
              )}
              {strip({ className: "max-h-[480px] min-h-[120px] flex-1" })}
              <div className="pointer-events-auto flex gap-2 pl-1">
                {actions("sm")}
              </div>
              {shogiHands && (
                <ShogiHandRack
                  classicOnly={classicOnly}
                  hand={shogiHands[bottom]}
                  interactive={
                    playing &&
                    mySide === bottom &&
                    turn === mySide &&
                    viewPly === null
                  }
                  onSelect={board.selectDrop}
                  selected={board.selectedDrop}
                  showFaceToggle
                  side={bottom}
                />
              )}
              <PlayerHud className="mt-auto" {...playerProps(bottom)} />
            </div>
            {bench && (
              <div
                className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 justify-center"
                {...boardInset("bottom")}
              >
                <AudienceBench layout="bench" {...benchProps} />
              </div>
            )}
            {replayBar && (
              <div className="pointer-events-none absolute top-[92px] left-1/2 flex -translate-x-1/2 justify-center">
                {replayBar}
              </div>
            )}
            <div
              className={cn(
                "pointer-events-none absolute top-4 right-4 bottom-[180px] flex flex-col gap-3",
                chatState.open ? "w-[262px]" : "w-[262px] items-end"
              )}
              {...(chatState.open ? boardInset("right") : {})}
            >
              <div className="pointer-events-auto flex flex-wrap justify-end gap-1.5">
                <DoodleButton
                  render={<LocalizedLink to="/" />}
                  size="xs"
                  tone="ghost"
                >
                  {c.actions.lobby}
                </DoodleButton>
                {tools("xs")}
                <SoundButton />
                {focusButton()}
              </div>
              {chatState.open ? (
                chat()
              ) : (
                <div
                  className="flex flex-1 items-center"
                  {...boardInset("right")}
                >
                  <ChatClip
                    chat={chatState}
                    className="-mr-4"
                    notify={focus.notify}
                  />
                </div>
              )}
            </div>
          </>
        )}
        {showHud && !wide && (
          <>
            <div
              className="pointer-events-none absolute inset-x-0 top-0 flex flex-col gap-1.5 p-2.5"
              {...boardInset("top")}
            >
              <div className="flex items-start gap-2">
                <PlayerHud
                  className="min-w-0 flex-1"
                  {...playerProps(top, true)}
                />
                <div className="flex flex-col gap-1.5 pt-1">
                  <SoundButton />
                  {focusButton()}
                  <MoreMenu>
                    <DoodleButton
                      block
                      render={<LocalizedLink to="/" />}
                      size="xs"
                    >
                      {c.actions.backToLobby}
                    </DoodleButton>
                    {tools("xs", true)}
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
              {replayBar && (
                <div className="flex justify-center">{replayBar}</div>
              )}
            </div>
            <ChatTopNote chat={chatState} />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-2.5 pb-[max(env(safe-area-inset-bottom),10px)]"
              {...boardInset("bottom")}
            >
              {bench && <AudienceBench layout="row" {...benchProps} />}
              {shogiHands && (
                <ShogiHandRack
                  classicOnly={classicOnly}
                  compact
                  hand={shogiHands[bottom]}
                  interactive={
                    playing &&
                    mySide === bottom &&
                    turn === mySide &&
                    viewPly === null
                  }
                  onSelect={board.selectDrop}
                  selected={board.selectedDrop}
                  showFaceToggle
                  side={bottom}
                />
              )}
              <PlayerHud {...playerProps(bottom, true)} />
              <MobileDock
                actions={actions("xs")}
                chat={chat(true)}
                chatBadge={
                  <ChatTabBadge chat={chatState} notify={focus.notify} />
                }
                moves={strip({ className: "flex-1", title: false })}
                onTabChange={(t) => {
                  chatState.setOpen(t === "chat");
                  setMovesOpen(t === "moves");
                }}
                tab={chatState.open ? "chat" : movesOpen ? "moves" : null}
              />
            </div>
          </>
        )}
        {showHud && (
          <>
            {/* ------------------------------------------------ notes */}
            {inCheck && (
              <CheckNote
                at={turn === orientation ? "bottom" : "top"}
                compact={!wide}
              />
            )}
            {checkHint && <CheckHintNote compact={!wide} />}
            {playing && foeSide && foeAway && room.status === "open" && (
              <AwayNote
                away={foeAway}
                className={
                  wide
                    ? "top-[30%] left-[calc(50%+190px)]"
                    : "top-[30%] left-1/2 -translate-x-1/2"
                }
                name={state.players[foeSide]?.name ?? ""}
                offset={room.clockOffset}
                onEnd={room.endGame}
              />
            )}
            {playing &&
              mySide &&
              foeSide &&
              !state.settings.timeControl &&
              state.turnSince !== undefined &&
              !foeAway &&
              !state.away?.[mySide] &&
              room.status === "open" && (
                <StallNote
                  className={
                    turn === mySide
                      ? "top-[13%] left-1/2 -translate-x-1/2"
                      : wide
                        ? "top-[30%] left-[calc(50%+190px)]"
                        : "top-[30%] left-1/2 -translate-x-1/2"
                  }
                  key={state.turnSince}
                  mine={turn === mySide}
                  name={state.players[turn]?.name ?? ""}
                  offset={room.clockOffset}
                  onEnd={room.endGame}
                  turnSince={state.turnSince}
                />
              )}
            {playing && mySide && state.drawOffer === other(mySide) && (
              <DrawOfferNote
                className="top-[24%] left-1/2 -translate-x-1/2 lg:top-[30%] lg:left-[calc(50%-250px)] lg:translate-x-0"
                onAnswer={(accept) => room.send({ t: "draw_answer", accept })}
              />
            )}
            {toast && <HudToast key={toast.id} text={toast.text} />}
          </>
        )}
        {promo &&
          playing &&
          mySide &&
          (variant === "shogi" ? (
            <ShogiPromotionPicker
              compact={!wide}
              onCancel={() => board.pickShogiPromotion(null)}
              onPick={(promote) => board.pickShogiPromotion(promote)}
              pieceType={promo.pieceType ?? "P"}
              side={mySide}
            />
          ) : (
            <PromotionPicker
              compact={!wide}
              onCancel={board.cancelPromotion}
              onPick={board.pickPromotion}
              side={mySide}
            />
          ))}

        {state.status === "waiting" && (
          <RoomWaiting onKick={room.kick} onSit={room.sit} state={state} />
        )}
        {state.status === "ended" && (
          <RoomResult
            onPeekChange={setResultPeek}
            onRematch={() => room.send({ t: "rematch" })}
            onSit={room.sit}
            peek={resultPeek}
            state={state}
          />
        )}
        {elsewhere &&
          !mySide &&
          !watch &&
          watchHere !== elsewhere &&
          (state.status === "waiting" || (state.vacant?.length ?? 0) > 0) && (
            <ElsewherePanel
              code={elsewhere}
              onResigned={room.retry}
              onWatch={() => setWatchHere(elsewhere)}
            />
          )}
      </main>
    </GameVariantProvider>
  );
}

/** 「离开了 · 2:15」 on the card of a player who left the live game (G1). */
function AwayClock({ until, offset }: { until: number; offset: number }) {
  const c = useIntlayer("room");
  const left = useTimeLeft(until, offset) ?? 0;
  return (
    <span className="text-crayon-red tabular-nums" data-testid="away-clock">
      {c.player.away({ time: formatClock(left) })}
    </span>
  );
}
