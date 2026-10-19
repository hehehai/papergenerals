import {
  END_REASON_LABELS,
  legalMoves,
  type PlayerInfo,
  type RoomState,
  type Side,
  type Square,
  sameSquare,
  other,
} from "@papergenerals/game";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { replay } from "@/game/replay";
import { useMyDesigns } from "@/game/use-my-designs";
import { remainingMs, useRoom } from "@/game/use-room";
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
  SIDE_LABEL,
  tcLabel,
  useFirstCheckHint,
  useToast,
  useWideLayout,
} from "./game-hud";
import { ResultPanel, reasonTextFor, verdictFor } from "./result-panel";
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
  const animating = useRef<Promise<void>>(Promise.resolve());

  const mySide = state?.you.side ?? null;
  const orientation: Side = mySide ?? "r";
  const replayed = useMemo(() => replay(state?.moves ?? []), [state?.moves]);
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
    if (!scene || !s) return;
    const { game, lost } = replay(s.moves);
    scene.setPosition(game.board, lost);
    scene.clearTrails();
    const last = s.moves[s.moves.length - 1];
    if (last)
      scene.markLastMove(
        last.from,
        last.to,
        s.moves.length % 2 === 1 ? "r" : "b"
      );
    scene.setSelection(null);
  }, []);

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
          const scene = sceneRef.current;
          const s = room.getState();
          const piece = s
            ? movingPieceOf(replay(s.moves.slice(0, e.ply)).game)
            : null;
          animating.current = animating.current.then(() => {
            const land =
              piece && moveSounds(piece, voiceOf(piece.side, piece.type));
            return scene
              ? scene.playMove(e.move.from, e.move.to, land ?? undefined)
              : land?.();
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
    [room.subscribe, syncScene]
  );

  useEffect(() => {
    if (room.notice) showToast(room.notice.text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.notice]);

  // ------------------------------------------------------------ input
  const selectedRef = useRef<Square | null>(null);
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
      const { game } = replay(s.moves);
      const piece = game.board[sq[1]]![sq[0]];
      if (game.turn !== s.you.side) {
        if (piece?.side === s.you.side) {
          scene.shake(sq);
          playCue("invalid");
        }
        return;
      }
      const sel = selectedRef.current;
      if (
        sel &&
        legalMoves(game.board, sel[0], sel[1]).some((t) => sameSquare(t, sq))
      ) {
        room.move([sel[0], sel[1]], [sq[0], sq[1]], s.moves.length);
        select(scene, null);
        return;
      }
      if (piece && piece.side === s.you.side) {
        select(scene, sq, legalMoves(game.board, sq[0], sq[1]), piece.side);
        playCue("select");
        return;
      }
      if (piece) {
        scene.shake(sq);
        playCue("invalid");
      }
      select(scene, null);
    },
    [room]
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
          ? "连接断开，正在重连…"
          : "正在进入房间…"}
      </div>
    );
  }

  const top: Side = other(orientation);
  const bottom: Side = orientation;
  const caps = capturesBy(records);
  const offline = room.status !== "open";
  const tc = tcLabel(state.settings.timeControl);

  const headline =
    state.status === "ended"
      ? "对局结束"
      : turn === mySide
        ? `轮到你了 · ${SIDE_LABEL[turn]}走棋`
        : mySide
          ? `等对手走 · ${SIDE_LABEL[turn]}走棋`
          : `${SIDE_LABEL[turn]}走棋`;
  const sub = (
    <>
      第 {roundOf(records.length)} 回合 · {tc}
      {mySide ? "" : " · 观战中"}
      <ConnectionModeBadge transport={room.transport} />
    </>
  );

  const playerProps = (side: Side, compact = false) => {
    const p = state.players[side];
    const active = playing && turn === side;
    return {
      side,
      compact,
      name: p?.name ?? "空位",
      avatar: p?.avatar ?? null,
      avatarSeed: p?.id ?? null,
      you: mySide === side,
      meta: playerMeta(p),
      clock: remainingMs(state, side, room.clockOffset),
      active,
      captured: caps[side],
      status:
        mySide === side && offline ? (
          "重连中…"
        ) : p && !p.connected ? (
          <span className="text-faint">离线</span>
        ) : active ? (
          mySide === side ? (
            "该你了"
          ) : (
            <>
              <PencilWiggle /> 思考中…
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
          {drawPending ? "已提和…" : "求和"}
        </DoodleButton>
        <DoodleButton
          onClick={() => confirm("确定认输吗？") && room.send({ t: "resign" })}
          size={size}
          tone="red"
        >
          认输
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
        ◎ 视角
      </DoodleButton>
      <DoodleButton
        block={block}
        onClick={() => setClassicOnly((v) => !v)}
        size={size}
        tone={classicOnly ? "green" : "plain"}
      >
        {classicOnly ? "✓ 只看经典棋子" : "只看经典棋子"}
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
      onSend={(text) => room.send({ t: "chat", text })}
      spectators={state.spectators}
    />
  );

  const showHud =
    state.status === "playing" || (state.status === "ended" && resultPeek);

  return (
    <div className="paper-grid relative h-dvh w-full overflow-hidden select-none">
      <BoardView
        className="absolute inset-0"
        game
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
                ← 大厅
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
                    ← 回大厅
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
  );
}

function resultPlayer(p: PlayerInfo | null, you: boolean) {
  return p ? { name: p.name, avatar: p.avatar, seed: p.id, you } : null;
}

function playerMeta(p: PlayerInfo | null) {
  if (!p) return "等待入座";
  return p.guest ? "游客" : null;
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
  return (
    <DoodleButton
      block={block}
      onClick={async () => {
        const r = await shareOrCopy({
          title: "来纸上谈兵杀一盘",
          text: `来纸上谈兵看我下棋 · 房间 XQ-${code}`,
          url: link,
        });
        if (r === "copied") flag();
      }}
      size={size}
      tone="yellow"
    >
      {copied ? "已复制 ✓" : "⇪ 邀请"}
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
  const me = state.you.side;
  const result = state.result ?? "draw";
  const verdict = verdictFor(result, me);
  const winner = result === "draw" ? null : result;
  const { game } = useMemo(() => replay(state.moves), [state.moves]);
  const last = state.moves[state.moves.length - 1];
  const lastPiece = last
    ? (game.board[last.to[1]]?.[last.to[0]] ?? null)
    : null;
  const foe = me ? other(me) : null;
  const opponentName = foe ? (state.players[foe]?.name ?? "对手") : "";
  const shareText =
    verdict === "win"
      ? `我在纸上谈兵赢了 ${opponentName} 一局！`
      : verdict === "lose"
        ? `我在纸上谈兵和 ${opponentName} 杀了一盘，下次一定赢回来！`
        : verdict === "draw"
          ? "我在纸上谈兵下了一盘和棋～"
          : "来纸上谈兵看这盘棋～";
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
      modeText={tcLabel(state.settings.timeControl)}
      onPeekChange={onPeekChange}
      peek={peek}
      note={
        me && foe && state.rematch[foe] && !state.rematch[me]
          ? `${opponentName} 想再来一局… ✉`
          : me && state.rematch[me]
            ? `已邀请 ${opponentName} 再来一局，等回复…`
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
              ? "等对方同意…"
              : foe && state.rematch[foe]
                ? "对方想再来！接受"
                : "再来一局"}
          </DoodleButton>
        ) : null
      }
      reason={state.reason}
      reasonText={reasonTextFor(state.reason, verdict, END_REASON_LABELS)}
      records={game.moves}
      share={{ title: "纸上谈兵", text: shareText, url: link }}
      verdict={verdict}
      viewer={me}
      winner={winner}
    />
  );
}
