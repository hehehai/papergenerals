import {
  type PlayerInfo,
  type PromotionPieceType,
  type RoomState,
  type Side,
  type Square,
  sameSquare,
  other,
  variantOf,
} from "@papergenerals/game";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { DoodleButton } from "@/components/doodle";
import {
  moveSounds,
  movingPieceOf,
  playCue,
  resultCue,
  useClockTick,
  useCueOnChange,
  useGameAudio,
  useVoicePreset,
} from "@/game/audio";
import type { BoardScene, Designs } from "@/game/board-scene";
import { GameVariantProvider, useGameVariant } from "@/game/game-variant";
import { useGameWords } from "@/game/game-words";
import { replay } from "@/game/replay";
import { checkSquare, ReplayCache } from "@/game/replay-cache";
import { useMyDesigns } from "@/game/use-my-designs";
import { type RoomNotice, remainingMs, useRoom } from "@/game/use-room";
import { boardInset } from "./board-insets";
import { BoardView } from "./board-view";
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
  PencilWiggle,
  PlayerHud,
  roundOf,
  useFirstCheckHint,
  useToast,
  useWideLayout,
} from "./game-hud";
import { PromotionPicker } from "./promotion-picker";
import { ResultPanel, verdictFor } from "./result-panel";
import { RoomWaiting } from "./room-waiting";
import { shareOrCopy, useFlag, useRoomLink } from "./share";
import { SoundButton } from "./sound-settings";

export function RoomView({ code }: { code: string }) {
  const myDesigns = useMyDesigns();
  const room = useRoom(code, { myDesigns });
  const { state } = room;
  const sceneRef = useRef<BoardScene | null>(null);
  const [classicOnly, setClassicOnly] = useState(false);
  const [toast, showToast] = useToast();
  const c = useIntlayer("room");
  // 棋种 of the room (rooms from before variants: xiangqi).
  const variant = variantOf(state?.settings);
  const words = useGameWords(variant);
  const noticeText = useNoticeText();
  const animating = useRef<Promise<void>>(Promise.resolve());

  const mySide = state?.you.side ?? null;
  const orientation: Side = mySide ?? "r";
  // Incremental: one new move plays one move, not the whole game.
  const cache = useMemo(() => new ReplayCache(), []);
  const replayed = useMemo(
    () => cache.get(state?.moves ?? [], variant),
    [cache, state?.moves, variant]
  );
  const turn = replayed.game.turn;
  const stateRef = useRef(state);
  stateRef.current = state;

  const designs: Designs = useMemo(() => {
    if (!state || classicOnly || !state.settings.allowCustomPieces)
      return { r: null, b: null };
    return state.designs;
  }, [classicOnly, state]);

  // ------------------------------------------------------------ scene sync
  const syncScene = useCallback(() => {
    const scene = sceneRef.current;
    const s = stateRef.current;
    if (!scene || !s || scene.variant !== variantOf(s.settings)) return;
    const { game, lost } = cache.get(s.moves, variantOf(s.settings));
    scene.setPosition(game.board, lost);
    scene.clearTrails();
    scene.setCheck(checkSquare(game));
    const last = s.moves[s.moves.length - 1];
    if (last)
      scene.markLastMove(
        last.from,
        last.to,
        s.moves.length % 2 === 1 ? "r" : "b"
      );
    scene.setSelection(null);
  }, [cache]);

  const onReady = useCallback(
    (scene: BoardScene) => {
      sceneRef.current = scene;
      scene.setDesigns(designsRef.current);
      syncScene();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [syncScene]
  );

  const designsRef = useRef(designs);
  designsRef.current = designs;
  useEffect(() => {
    sceneRef.current?.setDesigns(designs);
  }, [designs]);

  // ------------------------------------------------------------ sounds
  useGameAudio(state?.status === "playing");
  const voiceOf = useVoicePreset(designs, mySide);

  useEffect(
    () =>
      room.subscribe((e) => {
        if (e.type === "resync") {
          animating.current = animating.current.then(() => syncScene());
          selectedRef.current = null;
        } else if (e.type === "moved") {
          selectedRef.current = null;
          setPromo(null);
          const scene = sceneRef.current;
          const s = room.getState();
          const variant = variantOf(s?.settings);
          const after = s
            ? cache.get(s.moves.slice(0, e.ply), variant).game
            : null;
          const piece = after ? movingPieceOf(after) : null;
          // Chess: the board after the move (castling, en passant,
          // promotion) and the king in check; boards are replaced, not
          // mutated, so they can be kept until the animation runs.
          const board = after && variant === "chess" ? after.board : undefined;
          const check = after ? checkSquare(after) : null;
          animating.current = animating.current.then(async () => {
            const land =
              piece && moveSounds(piece, voiceOf(piece.side, piece.type));
            if (!scene) return land?.();
            scene.setCheck(null);
            await scene.playMove(
              e.move.from,
              e.move.to,
              land ?? undefined,
              board
            );
            scene.setCheck(check);
          });
        } else if (e.type === "ended") {
          const s = room.getState();
          if (s?.result) {
            const cue = resultCue(s.result, s.you.side);
            animating.current = animating.current.then(() => playCue(cue));
          }
        }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [room.subscribe, syncScene, cache]
  );

  useEffect(() => {
    if (room.notice) showToast(noticeText(room.notice));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.notice]);

  // ------------------------------------------------------------ input
  const selectedRef = useRef<Square | null>(null);
  // Chess: a pawn move to the last rank waits for 后 / 车 / 象 / 马.
  const [promo, setPromo] = useState<{
    from: Square;
    to: Square;
    ply: number;
  } | null>(null);
  const select = (
    scene: BoardScene,
    sq: Square | null,
    targets: Square[] = [],
    side: Side = "r"
  ) => {
    selectedRef.current = sq;
    scene.setSelection(sq, targets, side);
  };
  const onSquareClick = useCallback(
    (sq: Square) => {
      const s = stateRef.current;
      const scene = sceneRef.current;
      if (!s || !scene || s.status !== "playing" || !s.you.side) return;
      const { game } = cache.get(s.moves, variantOf(s.settings));
      const piece = game.board[sq[1]]![sq[0]];
      if (game.turn !== s.you.side) {
        if (piece?.side === s.you.side) {
          scene.shake(sq);
          playCue("invalid");
        }
        return;
      }
      const sel = selectedRef.current;
      if (sel && game.legalTargets(sel).some((t) => sameSquare(t, sq))) {
        if (game.needsPromotion(sel, sq)) {
          setPromo({ from: sel, to: sq, ply: s.moves.length });
          return;
        }
        room.move([sel[0], sel[1]], [sq[0], sq[1]], s.moves.length);
        select(scene, null);
        return;
      }
      if (piece && piece.side === s.you.side) {
        select(scene, sq, game.legalTargets(sq), piece.side);
        playCue("select");
        return;
      }
      if (piece) {
        scene.shake(sq);
        playCue("invalid");
      }
      select(scene, null);
    },
    [room, cache]
  );

  const pickPromotion = useCallback(
    (type: PromotionPieceType | null) => {
      const p = promo;
      setPromo(null);
      const scene = sceneRef.current;
      if (scene) {
        selectedRef.current = null;
        scene.setSelection(null);
      }
      if (!p || !type) return;
      const s = stateRef.current;
      if (s?.status !== "playing" || s.moves.length !== p.ply) return;
      room.move([p.from[0], p.from[1]], [p.to[0], p.to[1]], p.ply, type);
    },
    [promo, room]
  );
  const cancelPromotion = useCallback(
    () => pickPromotion(null),
    [pickPromotion]
  );

  // Test hook (dev only): click a board square without raycasting.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    (window as unknown as { __pg?: unknown }).__pg = {
      click: onSquareClick,
      state: () => stateRef.current,
      scene: () => sceneRef.current,
    };
  }, [onSquareClick]);

  // ------------------------------------------------------------ clocks
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 250);
    return () => clearInterval(t);
  }, []);

  const records = replayed.game.moves;
  const last = records[records.length - 1];
  const playing = state?.status === "playing";
  const inCheck = !!(playing && last?.check);
  const checkHint = useFirstCheckHint(inCheck && turn === mySide);
  const [resultPeek, setResultPeek] = useState(false);
  const wide = useWideLayout();
  const round = state?.round;
  useEffect(() => setResultPeek(false), [round]);

  // `undefined` until the room is loaded: no sounds for what was already there.
  const foe = state && mySide ? state.players[other(mySide)] : null;
  useCueOnChange(state ? (foe?.id ?? null) : undefined, "join");
  const lastChat = room.chat[room.chat.length - 1];
  useCueOnChange(
    state ? (lastChat ? `${lastChat.at}|${lastChat.name}` : null) : undefined,
    "chat"
  );
  useClockTick(
    state && mySide ? remainingMs(state, mySide, room.clockOffset) : null,
    playing && turn === mySide
  );

  if (!state) {
    return (
      <div className="paper-grid grid h-dvh place-items-center font-hand text-3xl text-ink-soft">
        {room.status === "reconnecting"
          ? c.loading.reconnecting
          : c.loading.entering}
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
  // Chess games say so (xiangqi is the default game).
  const variantTag =
    variant === "chess" ? `${words.variantName(variant)} · ` : "";
  const sub = (
    <>
      {variantTag}
      {words.round(roundOf(records.length))} · {tc}
      {mySide ? "" : c.headline.watching}
      <ConnectionModeBadge transport={room.transport} />
    </>
  );

  const playerProps = (side: Side, compact = false) => {
    const p = state.players[side];
    const active = playing && turn === side;
    return {
      side,
      compact,
      name: p?.name ?? c.player.empty.value,
      avatar: p?.avatar ?? null,
      avatarSeed: p?.id ?? null,
      you: mySide === side,
      meta: p ? (p.guest ? c.player.guest : null) : c.player.waitingSeat,
      clock: remainingMs(state, side, room.clockOffset),
      active,
      captured: caps[side],
      status:
        mySide === side && offline ? (
          c.player.reconnecting
        ) : p && !p.connected ? (
          <span className="text-faint">{c.player.offline}</span>
        ) : active ? (
          mySide === side ? (
            c.player.yourTurn
          ) : (
            <>
              <PencilWiggle /> {c.player.thinking}
            </>
          )
        ) : null,
    };
  };

  const drawPending = !!state.drawOffer && state.drawOffer === mySide;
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
        <DoodleButton
          onClick={() =>
            confirm(c.actions.confirmResign.value) && room.send({ t: "resign" })
          }
          size={size}
          tone="red"
        >
          {c.actions.resign}
        </DoodleButton>
      </>
    ) : null;

  const tools = (size: "xs" | "sm", block = false) => (
    <>
      <InviteButton block={block} code={state.code} size={size} />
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

  const chat = (bare = false) => (
    <ChatPanel
      bare={bare}
      canChat={room.status === "open"}
      className={bare ? "flex-1" : "max-h-[600px] min-h-0 flex-1"}
      lines={room.chat}
      mySide={mySide}
      onQuick={(id) => room.send({ t: "quick", id })}
      onSend={(text) => room.send({ t: "chat", text })}
      spectators={state.spectators}
    />
  );

  const showHud =
    state.status === "playing" || (state.status === "ended" && resultPeek);

  return (
    <GameVariantProvider value={variant}>
      <div className="paper-grid relative h-dvh w-full overflow-hidden select-none">
        <BoardView
          className="absolute inset-0"
          game
          variant={variant}
          hint={showHud && playing}
          onReady={onReady}
          onSquareClick={onSquareClick}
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
              className="pointer-events-none absolute inset-y-0 left-0 flex w-[280px] flex-col gap-4 py-4 pl-4"
              {...boardInset("left")}
            >
              <PlayerHud {...playerProps(top)} />
              <MoveStrip
                className="max-h-[480px] min-h-[120px] flex-1"
                ongoing={!!playing}
                records={records}
              />
              <div className="pointer-events-auto flex gap-2 pl-1">
                {actions("sm")}
              </div>
              <PlayerHud className="mt-auto" {...playerProps(bottom)} />
            </div>
            <div
              className="pointer-events-none absolute top-4 right-4 bottom-[180px] flex w-[262px] flex-col gap-3"
              {...boardInset("right")}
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
              </div>
              {chat()}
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
            </div>
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-2 p-2.5 pb-[max(env(safe-area-inset-bottom),10px)]"
              {...boardInset("bottom")}
            >
              <PlayerHud {...playerProps(bottom, true)} />
              <MobileDock
                actions={actions("xs")}
                chat={chat(true)}
                chatCount={room.chat.length}
                moves={
                  <MoveStrip
                    className="flex-1"
                    ongoing={!!playing}
                    records={records}
                    title={false}
                  />
                }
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
            {playing && mySide && state.drawOffer === other(mySide) && (
              <DrawOfferNote
                className="top-[24%] left-1/2 -translate-x-1/2 lg:top-[30%] lg:left-[calc(50%-250px)] lg:translate-x-0"
                onAnswer={(accept) => room.send({ t: "draw_answer", accept })}
              />
            )}
            {toast && <HudToast key={toast.id} text={toast.text} />}
          </>
        )}
        {promo && playing && mySide && (
          <PromotionPicker
            compact={!wide}
            onCancel={cancelPromotion}
            onPick={pickPromotion}
            side={mySide}
          />
        )}

        {state.status === "waiting" && <RoomWaiting state={state} />}
        {state.status === "ended" && (
          <RoomResult
            onPeekChange={setResultPeek}
            onRematch={() => room.send({ t: "rematch" })}
            peek={resultPeek}
            state={state}
          />
        )}
      </div>
    </GameVariantProvider>
  );
}

function resultPlayer(p: PlayerInfo | null, you: boolean) {
  return p ? { name: p.name, avatar: p.avatar, seed: p.id, you } : null;
}

/** HUD toast text of a room notice, in the page's language. */
function useNoticeText() {
  const { notices } = useIntlayer("room");
  const { locale } = useLocale();
  return useCallback(
    (notice: RoomNotice) => {
      // Notice codes come from the server at runtime: dynamic lookup.
      const known = (notices as Record<string, { value: string } | undefined>)[
        notice.code
      ];
      if (known) return known.value;
      // Unknown code: the server's Chinese message, on Chinese pages only.
      if (notice.text && locale !== "en") return notice.text;
      return notices.unknown.value;
    },
    [notices, locale]
  );
}

function InviteButton({
  code,
  size,
  block,
}: {
  code: string;
  size: "xs" | "sm";
  block?: boolean;
}) {
  const link = useRoomLink(code);
  const [copied, flag] = useFlag();
  const c = useIntlayer("room");
  const variant = useGameVariant();
  return (
    <DoodleButton
      block={block}
      onClick={async () => {
        const r = await shareOrCopy({
          title: c.share.title.value,
          text: (variant === "chess" ? c.share.watchChess : c.share.watch)({
            code,
          }).value,
          url: link,
        });
        if (r === "copied") flag();
      }}
      size={size}
      tone="yellow"
    >
      {copied ? c.actions.copied : c.actions.invite}
    </DoodleButton>
  );
}

/** Total thinking time, exact once the server has settled the clocks. */
function roomDuration(state: RoomState) {
  const tc = state.settings.timeControl;
  const c = state.clocks;
  if (!tc || !c || c.since !== null) return null;
  const n = state.moves.length;
  const used = (side: Side) => {
    const moves = side === "r" ? Math.ceil(n / 2) : Math.floor(n / 2);
    return tc.initialMs + moves * tc.incrementMs - c[side];
  };
  const total = used("r") + used("b");
  return total > 0 ? total : null;
}

function RoomResult({
  state,
  onRematch,
  peek,
  onPeekChange,
}: {
  state: RoomState;
  onRematch: () => void;
  peek: boolean;
  onPeekChange: (peek: boolean) => void;
}) {
  const link = useRoomLink(state.code);
  const c = useIntlayer("room");
  const words = useGameWords();
  const me = state.you.side;
  const result = state.result ?? "draw";
  const verdict = verdictFor(result, me);
  const winner = result === "draw" ? null : result;
  const variant = variantOf(state.settings);
  const { game } = useMemo(
    () => replay(state.moves, variant),
    [state.moves, variant]
  );
  const last = state.moves[state.moves.length - 1];
  const lastPiece = last
    ? (game.board[last.to[1]]?.[last.to[0]] ?? null)
    : null;
  const foe = me ? other(me) : null;
  const opponentName = foe
    ? (state.players[foe]?.name ?? c.result.opponent.value)
    : "";
  const shareText =
    verdict === "win"
      ? c.share.won({ name: opponentName }).value
      : verdict === "lose"
        ? c.share.lost({ name: opponentName }).value
        : verdict === "draw"
          ? c.share.drew.value
          : c.share.watched.value;
  return (
    <ResultPanel
      durationMs={roomDuration(state)}
      players={{
        r: resultPlayer(state.players.r, me === "r"),
        b: resultPlayer(state.players.b, me === "b"),
      }}
      lastPiece={
        lastPiece ? { type: lastPiece.type, side: lastPiece.side } : null
      }
      modeText={
        (variant === "chess" ? `${words.variantName(variant)} · ` : "") +
        words.tc(state.settings.timeControl)
      }
      onPeekChange={onPeekChange}
      peek={peek}
      note={
        me && foe && state.rematch[foe] && !state.rematch[me]
          ? c.result.wantsRematch({ name: opponentName })
          : me && state.rematch[me]
            ? c.result.invitedRematch({ name: opponentName })
            : null
      }
      primary={
        me ? (
          <DoodleButton
            disabled={state.rematch[me]}
            onClick={onRematch}
            size="lg"
            tone="red"
          >
            {state.rematch[me]
              ? c.result.waiting
              : foe && state.rematch[foe]
                ? c.result.accept
                : c.result.rematch}
          </DoodleButton>
        ) : null
      }
      reason={state.reason}
      reasonText={words.reason(state.reason, verdict)}
      records={game.moves}
      share={{ title: c.share.resultTitle.value, text: shareText, url: link }}
      verdict={verdict}
      viewer={me}
      winner={winner}
    />
  );
}
