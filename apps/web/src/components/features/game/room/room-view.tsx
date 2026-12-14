import { canAbort, type Side, other } from "@papergenerals/game";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  askConfirm,
  DoodleButton,
  DoodleLoader,
  PageLoader,
} from "@/components/doodle";
import { audio, useCueOnChange } from "@/game/audio";
import { GameVariantProvider } from "@/game/game-variant";
import { useGameWords } from "@/game/game-words";
import { useMyDesigns } from "@/game/use-my-designs";
import { remainingMs, useRoom } from "@/game/use-room";
import { formatClock } from "@/game/clock";
import { guardsLeaving } from "@/game/leave-rules";
import { boardInset } from "../board/board-insets";
import { BoardView } from "../board/board-view";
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
import { useRoomBoard } from "./use-room-board";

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
  const c2 = useIntlayer("room-focus");
  const {
    board,
    variant,
    turn,
    records,
    shogiHands,
    canReplay,
    view,
    viewPly,
    behind,
  } = useRoomBoard(room, classicOnly);
  const { sceneRef, promo } = board;
  const words = useGameWords(variant);
  const noticeText = useNoticeText();

  const mySide = state?.you.side ?? null;
  // Spectators may turn the board around (default: the side moving first below).
  const [flipped, setFlipped] = useState(false);
  const orientation: Side = mySide ?? (flipped ? "b" : "r");

  const notify = useEffectEvent(() => {
    if (room.notice)
      showToast(
        noticeText(room.notice),
        room.notice.code === "welcome_back" ? 3500 : undefined
      );
  });
  useEffect(() => notify(), [room.notice]);

  const last = records[records.length - 1];
  const playing = state?.status === "playing";
  const online = useOnline();
  const seatedInGame = playing && !!mySide;
  // Players aren't interrupted by 「有新版本啦」 (spectators may see it).
  useHoldUpdates(seatedInGame);
  // Seated in a game: the home page asks about it later (G1 phase 2).
  useEffect(() => {
    if (seatedInGame) markRoomGame();
  }, [seatedInGame]);
  // Playing in another room (G1 phase 2): 「你还有一局没下完」 until dismissed.
  const elsewhere = state?.you.elsewhere ?? null;
  const [watchHere, setWatchHere] = useState<string | null>(null);
  const early = !!state && canAbort(state.moves.length);
  // Leaving mid-game asks first (G1): 继续下棋 / 暂时离开 / 认输并离开.
  useLeaveGuard({
    active: guardsLeaving(state),
    early,
    resignAndWait: room.resignAndWait,
  });
  const inCheck = !!(playing && last?.check);
  const checkHint = useFirstCheckHint(inCheck && turn === mySide);
  const [peekedGame, setPeekedGame] = useState<string | null>(null);
  const gameKey = `${code}:${state?.round}`;
  const resultPeek = peekedGame === gameKey;
  // Forget the previous result even if this room or round number comes back.
  if (peekedGame !== null && !resultPeek) setPeekedGame(null);
  const wide = useWideLayout();
  const [prefs, updatePrefs] = useFocusPrefs();
  const focus = resolveFocus(prefs, {
    player: !!mySide,
    live: playing,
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

  // `undefined` until the room is loaded: no sounds for what was already there.
  const foeSide = mySide ? other(mySide) : null;
  const foe = state && foeSide ? state.players[foeSide] : null;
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
  const connected = room.status === "open";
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
  const topRack = shogiHands && (
    <ShogiHandRack
      classicOnly={classicOnly}
      compact={!wide}
      hand={shogiHands[top]}
      side={top}
    />
  );
  const bottomRack = shogiHands && (
    <ShogiHandRack
      classicOnly={classicOnly}
      compact={!wide}
      hand={shogiHands[bottom]}
      interactive={
        playing && mySide === bottom && turn === mySide && viewPly === null
      }
      onSelect={board.selectDrop}
      selected={board.selectedDrop}
      showFaceToggle
      side={bottom}
    />
  );
  const sub = (
    <>
      {variantTag}
      {words.round(roundOf(records.length))} · {tc}
      {mySide ? "" : c.headline.watching}
      <ConnectionModeBadge transport={room.transport} />
    </>
  );

  const awayOf = (side: Side) => (playing ? state.away?.[side] : undefined);
  const foeAway = foeSide ? awayOf(foeSide) : undefined;
  const foeNotePosition = wide
    ? "top-[30%] left-[calc(50%+190px)]"
    : "top-[30%] left-1/2 -translate-x-1/2";
  const playerProps = (side: Side) => {
    const p = state.players[side];
    const active = playing && turn === side;
    const away = awayOf(side);
    return {
      side,
      compact: !wide,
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
        mySide === side && !connected ? (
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
  const size = wide ? "sm" : "xs";
  const actions =
    playing && mySide ? (
      <>
        <DoodleButton
          disabled={!!state.drawOffer}
          onClick={() => room.send({ t: "draw_offer" })}
          size={size}
        >
          {drawPending ? c.actions.drawOffered : c.actions.offerDraw}
        </DoodleButton>
        {/* Before both moved, resigning cancels the game instead. */}
        <DoodleButton
          data-testid={early ? "abort-game" : undefined}
          onClick={async () => {
            const prompt = early ? c.abort : c.actions.confirmResign;
            const ok = await askConfirm({
              title: prompt.title.value,
              description: prompt.text.value,
              confirmText: early ? c.abort.yes.value : c.actions.resign.value,
              cancelText: prompt.no.value,
              tone: "danger",
            });
            if (ok) room.send({ t: "resign" });
          }}
          size={size}
          tone="red"
        >
          {early ? c.abort.button : c.actions.resign}
        </DoodleButton>
      </>
    ) : null;

  const spectating = !mySide;
  const allowSpectators = state.settings.allowSpectators !== false;
  const bench = state.spectators > 0 && focus.bench;
  const focusButton = (
    <FocusButton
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
    !mySide && allowEmotes && connected ? (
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
  const tools = (
    <>
      <DoodleButton
        block={!wide}
        render={<LocalizedLink to="/" />}
        size="xs"
        tone={wide ? "ghost" : "plain"}
      >
        {wide ? c.actions.lobby : c.actions.backToLobby}
      </DoodleButton>
      {allowSpectators && (
        <InviteButton block={!wide} code={state.code} size="xs" watch />
      )}
      {spectating && (
        <DoodleButton
          block={!wide}
          data-testid="flip-board"
          onClick={() => setFlipped((v) => !v)}
          size="xs"
        >
          {c.actions.flip}
        </DoodleButton>
      )}
      <DoodleButton
        block={!wide}
        onClick={() => sceneRef.current?.resetView()}
        size="xs"
      >
        {c.actions.view}
      </DoodleButton>
      <DoodleButton
        block={!wide}
        onClick={() => setClassicOnly((v) => !v)}
        size="xs"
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
        : chatState.tab === "audience" && playing
          ? c2.hints.hidden
          : undefined;
  const chat = (
    <ChatPanel
      bare={!wide}
      canChat={connected}
      channels={{
        tabs: chatState.tabs,
        tab: chatState.tab,
        onTab: chatState.setTab,
        unread: chatState.unread,
        canSpeak: chatState.canSpeak,
        hint: chatHint,
      }}
      className={wide ? "max-h-[600px] min-h-0 flex-1" : "flex-1"}
      focusAt={chatState.focusAt}
      isMine={chatState.isMine}
      lines={chatState.lines}
      mySide={mySide}
      onFold={wide ? () => chatState.setOpen(false) : undefined}
      onQuick={(id) => room.send({ t: "quick", id })}
      onSend={(text) => room.send({ t: "chat", text })}
      speakerOf={chatState.speakerOf}
      emoteButton={
        chatState.canSpeak && connected && (mySide || allowEmotes) ? (
          <EmoteButton onSend={(id) => room.sendEmote(id, true)} />
        ) : undefined
      }
      stillEmote={(l) => l.channel === "audience" && !focus.emotes}
      hidden={chatState.hidden}
    />
  );
  const strip = (
    <MoveStrip
      className={wide ? "max-h-[480px] min-h-[120px] flex-1" : "flex-1"}
      title={wide}
      onPick={canReplay ? view : undefined}
      ongoing={playing}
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

  const showHud = playing || (state.status === "ended" && resultPeek);

  return (
    <GameVariantProvider value={variant}>
      <main className="paper-grid relative h-dvh w-full overflow-hidden select-none">
        <BoardView
          className="absolute inset-0"
          game
          variant={variant}
          hint={playing}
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
              {topRack}
              {strip}
              <div className="pointer-events-auto flex gap-2 pl-1">
                {actions}
              </div>
              {bottomRack}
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
                {tools}
                <SoundButton />
                {focusButton}
              </div>
              {chatState.open ? (
                chat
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
                <PlayerHud className="min-w-0 flex-1" {...playerProps(top)} />
                <div className="flex flex-col gap-1.5 pt-1">
                  <SoundButton />
                  {focusButton}
                  <MoreMenu>{tools}</MoreMenu>
                </div>
              </div>
              <HudHeadline className="mt-1" sub={sub} title={headline} />
              {topRack}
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
              {bottomRack}
              <PlayerHud {...playerProps(bottom)} />
              <MobileDock
                actions={actions}
                chat={chat}
                chatBadge={
                  <ChatTabBadge chat={chatState} notify={focus.notify} />
                }
                moves={strip}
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
            {foeAway && connected && (
              <AwayNote
                away={foeAway}
                className={foeNotePosition}
                name={foe?.name ?? ""}
                offset={room.clockOffset}
                onEnd={room.endGame}
              />
            )}
            {playing &&
              mySide &&
              !state.settings.timeControl &&
              state.turnSince !== undefined &&
              !foeAway &&
              !state.away?.[mySide] &&
              connected && (
                <StallNote
                  className={
                    turn === mySide
                      ? "top-[13%] left-1/2 -translate-x-1/2"
                      : foeNotePosition
                  }
                  key={state.turnSince}
                  mine={turn === mySide}
                  name={state.players[turn]?.name ?? ""}
                  offset={room.clockOffset}
                  onEnd={room.endGame}
                  turnSince={state.turnSince}
                />
              )}
            {playing && mySide && state.drawOffer === foeSide && (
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
            onPeekChange={(peek) => setPeekedGame(peek ? gameKey : null)}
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
