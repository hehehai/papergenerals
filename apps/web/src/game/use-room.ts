import {
  type ChatLine,
  type ClientMessage,
  type EmoteId,
  type EmoteReaction,
  type MoveRecord,
  normalizePieceSet,
  publicPieceSet,
  type PieceSetDesigns,
  type PromotionPieceType,
  type RoomDenial,
  sameMove,
  type RoomPollResponse,
  type RoomState,
  type ServerMessage,
  type ShogiHandPieceType,
  type Side,
} from "@papergenerals/game";
import { useCallback, useEffect, useRef, useState } from "react";
import { runningClock, sideToMove } from "./clock";
import { CHAT_KEEP, chatLineKey, mergeChat } from "./room-chat";
import {
  type ConnectionStatus,
  connectRoom,
  type RoomNotice,
  type RoomTransport,
} from "./room-connection";
export {
  type ConnectionStatus,
  type RoomNotice,
  type RoomTransport,
  leaveRoomElsewhere,
  resignElsewhere,
} from "./room-connection";

/** A bench reaction as shown (`seq` tells repeated ones apart). */
export interface ShownReaction extends EmoteReaction {
  seq: number;
}

export type RoomEvent =
  | { type: "moved"; move: MoveRecord; ply: number }
  | { type: "resync" }
  | { type: "ended" };

interface Options {
  /** Designs to publish once seated (custom piece set). */
  myDesigns: PieceSetDesigns | null;
  /** 观战链接 (`?watch=1`): come in as a spectator, never take a seat. */
  watch?: boolean;
}

/**
 * Connection to a game room (Durable Object): a WebSocket, falling back to
 * HTTP polling (`GET …/state` + `POST …/send`) when sockets cannot
 * open or keep dropping. The returned API is the same for both transports.
 */
export function useRoom(code: string, { myDesigns, watch = false }: Options) {
  const [state, setStateRaw] = useState<RoomState | null>(null);
  /** Not let in / sent away (see RoomDenial); the connection stops. */
  const [denied, setDenied] = useState<RoomDenial | null>(null);
  /** Bumped by `retry()`: connect again from scratch. */
  const [session, setSession] = useState(0);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [transport, setTransport] = useState<RoomTransport>("websocket");
  const [chat, setChat] = useState<ChatLine[]>([]);
  /** Bench reactions (贴图表情), newest last. */
  const [reactions, setReactions] = useState<ShownReaction[]>([]);
  const [notice, setNotice] = useState<RoomNotice | null>(null);
  const [clockOffset, setClockOffset] = useState(0);
  const connection = useRef<ReturnType<typeof connectRoom> | null>(null);
  const stateRef = useRef<RoomState | null>(null);
  const listeners = useRef(new Set<(e: RoomEvent) => void>());
  const designsRef = useRef(myDesigns);
  designsRef.current = myDesigns;
  const publishedFor = useRef<string | null>(null);

  const emit = (e: RoomEvent) => {
    for (const fn of listeners.current) fn(e);
  };

  const setState = useCallback(
    (next: RoomState | null | ((s: RoomState | null) => RoomState | null)) => {
      const value = typeof next === "function" ? next(stateRef.current) : next;
      stateRef.current = value;
      setStateRaw(value);
    },
    []
  );

  const send = useCallback(
    (msg: ClientMessage) => connection.current?.send(msg),
    []
  );

  useEffect(() => {
    const chatSeen = new Set<string>();
    const emotesSeen = new Set<string>();
    let reactionSeq = 0;
    const addReactions = (items: EmoteReaction[]) =>
      setReactions((r) =>
        [...r, ...items.map((x) => ({ ...x, seq: ++reactionSeq }))].slice(-24)
      );
    /** Raw JSON of the last designs per side (to keep object identity). */
    const designsJson: Record<Side, string | null> = { r: null, b: null };
    // Reuse the previous poll's snapshot until a socket replaces or patches it.
    let lastPolled: RoomState | null = null;
    let lastSnapshot: string | undefined;

    /** Publish my custom pieces once per seat/round. */
    const publishDesigns = (s: RoomState) => {
      const side = s.you.side;
      const key = side ? `${side}:${s.round}` : null;
      if (
        key &&
        publishedFor.current !== key &&
        s.settings.allowCustomPieces &&
        designsRef.current !== null
      ) {
        publishedFor.current = key;
        send({ t: "designs", designs: publicPieceSet(designsRef.current) });
      }
    };

    const applyPoll = (body: RoomPollResponse) => {
      applyState(body.state);
      // Chat has no push channel here: show lines we have not seen yet.
      const fresh = body.chat.filter((l) => !chatSeen.has(chatLineKey(l)));
      for (const l of fresh) chatSeen.add(chatLineKey(l));
      // (The first poll is the log so far, like `chat_log` on a socket.)
      if (fresh.length) setChat((c) => mergeChat(c, fresh));
      // Bench reactions of the last seconds (no push channel either).
      const newEmotes = (body.emotes ?? []).filter(
        (r) => !emotesSeen.has(`${r.at}|${r.key}|${r.id}`)
      );
      for (const r of newEmotes) emotesSeen.add(`${r.at}|${r.key}|${r.id}`);
      if (newEmotes.length)
        addReactions(newEmotes.map(({ key, id, n }) => ({ key, id, n })));
    };

    /** Diff a polled state against the current one and emit the same events as the socket. */
    const applyState = (raw: RoomState) => {
      setClockOffset(raw.serverTime - Date.now());
      const prev = stateRef.current;
      const designs = { ...raw.designs };
      for (const side of ["r", "b"] as const) {
        const json = JSON.stringify(raw.designs[side]);
        designs[side] =
          prev && prev === lastPolled && json === designsJson[side]
            ? prev.designs[side]
            : normalizePieceSet(raw.designs[side]);
        designsJson[side] = json;
      }
      const next: RoomState = { ...raw, designs };
      const snapshot = JSON.stringify({
        ...next,
        designs: null,
        serverTime: 0,
      });
      if (
        prev &&
        prev === lastPolled &&
        prev.designs.r === designs.r &&
        prev.designs.b === designs.b &&
        snapshot === lastSnapshot
      )
        return;
      lastPolled = next;
      lastSnapshot = snapshot;
      const continues =
        !!prev &&
        prev.round === next.round &&
        next.moves.length >= prev.moves.length &&
        prev.moves.every(
          (m, i) => !!next.moves[i] && sameMove(m, next.moves[i])
        );
      setState(next);
      if (!prev || !continues) {
        emit({ type: "resync" });
      } else {
        const added = next.moves.slice(prev.moves.length);
        if (added.length > 3) emit({ type: "resync" });
        else
          added.forEach((move, i) =>
            emit({ type: "moved", move, ply: prev.moves.length + i + 1 })
          );
        if (prev.status === "playing" && next.status === "ended")
          emit({ type: "ended" });
        if (
          prev.drawOffer &&
          prev.drawOffer === prev.you.side &&
          !next.drawOffer &&
          next.status === "playing"
        )
          setNotice({ id: Date.now(), code: "draw_declined" });
      }
      publishDesigns(next);
    };

    // -------------------------------------------------------------- messages

    const handle = (msg: ServerMessage) => {
      switch (msg.t) {
        case "state": {
          lastPolled = null;
          lastSnapshot = undefined;
          setClockOffset(msg.state.serverTime - Date.now());
          // Rooms persisted before decorations may hold legacy-shaped sets.
          setState({
            ...msg.state,
            designs: {
              r: normalizePieceSet(msg.state.designs.r),
              b: normalizePieceSet(msg.state.designs.b),
            },
          });
          emit({ type: "resync" });
          publishDesigns(msg.state);
          break;
        }
        case "moved":
          setClockOffset(msg.serverTime - Date.now());
          setState((s) =>
            s && s.moves.length === msg.ply - 1
              ? {
                  ...s,
                  moves: [...s.moves, msg.move],
                  clocks: msg.clocks,
                  drawOffer: null,
                  // (B5: the other side starts thinking now.)
                  turnSince: msg.serverTime,
                }
              : s
          );
          emit({ type: "moved", move: msg.move, ply: msg.ply });
          break;
        case "ended":
          setState(
            (s) =>
              s && {
                ...s,
                status: "ended",
                result: msg.result,
                reason: msg.reason,
              }
          );
          emit({ type: "ended" });
          break;
        case "chat":
          chatSeen.add(chatLineKey(msg.line));
          setChat((c) => [...c, msg.line].slice(-CHAT_KEEP));
          break;
        case "emotes":
          addReactions(msg.items);
          break;
        case "chat_log":
          for (const l of msg.lines) chatSeen.add(chatLineKey(l));
          setChat((c) => mergeChat(c, msg.lines));
          break;
        case "draw_offer":
          setState((s) => s && { ...s, drawOffer: msg.from });
          break;
        case "draw_declined":
          setState((s) => s && { ...s, drawOffer: null });
          setNotice({ id: Date.now(), code: "draw_declined" });
          break;
        case "designs":
          setState(
            (s) =>
              s && {
                ...s,
                designs: {
                  ...s.designs,
                  [msg.side]: normalizePieceSet(msg.designs),
                },
              }
          );
          break;
        case "presence":
          setState(
            (s) =>
              s && {
                ...s,
                players: msg.players,
                spectators: msg.spectators,
                audience: msg.audience ?? s.audience,
                // (`{}`: nobody is away; absent: an older room, keep ours)
                away: msg.away
                  ? Object.keys(msg.away).length
                    ? msg.away
                    : undefined
                  : s.away,
              }
          );
          break;
        case "welcome_back":
          setNotice({ id: Date.now(), code: "welcome_back" });
          break;
        case "error":
          if (msg.code !== "stale")
            setNotice({ id: Date.now(), code: msg.code, text: msg.message });
          break;
        case "pong":
          // Reply to an explicit {t:"ping", at} (keep-alives get ROOM_PONG).
          if (msg.serverTime !== undefined)
            setClockOffset(msg.serverTime - Date.now());
          break;
      }
    };

    const room = connectRoom(code, watch, {
      getState: () => stateRef.current,
      setStatus,
      setTransport,
      setNotice,
      setDenied,
      onMessage: handle,
      onPoll: applyPoll,
    });
    connection.current = room;
    return () => {
      connection.current = null;
      room.close();
    };
  }, [code, send, setState, watch, session]);

  // Re-publish when the player edits their set mid-session.
  useEffect(() => {
    if (
      myDesigns !== null &&
      state?.you.side &&
      state.settings.allowCustomPieces &&
      status === "open"
    )
      send({ t: "designs", designs: publicPieceSet(myDesigns) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myDesigns]);

  const subscribe = useCallback((fn: (e: RoomEvent) => void) => {
    listeners.current.add(fn);
    return () => {
      listeners.current.delete(fn);
    };
  }, []);

  /**
   * Optimistically applies nothing: moves are animated when the server
   * confirms. Supports chess promotion and Shogi promote / drop moves.
   */
  const move = useCallback(
    (
      from: [number, number] | null,
      to: [number, number],
      ply: number,
      opts?: {
        promotion?: PromotionPieceType;
        promote?: boolean;
        drop?: ShogiHandPieceType;
      }
    ) =>
      send({
        t: "move",
        from,
        to,
        ply,
        ...(opts?.promotion ? { promotion: opts.promotion } : {}),
        ...(opts?.promote !== undefined ? { promote: opts.promote } : {}),
        ...(opts?.drop ? { drop: opts.drop } : {}),
      }),
    [send]
  );

  /** The latest state, already updated when an event is emitted. */
  const getState = useCallback(() => stateRef.current, []);

  /** Try again after a denial (「过一会儿再试」, after leaving another room). */
  const retry = useCallback(() => setSession((n) => n + 1), []);

  /** The host's 「请出房间」 (a bench key). */
  const kick = useCallback((key: string) => send({ t: "kick", key }), [send]);

  /** 贴图表情: a bench reaction, or (`chat`) a sticker line. */
  const sendEmote = useCallback(
    (id: EmoteId, chat = false) =>
      send(chat ? { t: "emote", id, chat: true } : { t: "emote", id }),
    [send]
  );

  /** 「坐下来下一盘」: take a vacant seat (RoomState.vacant). */
  const sit = useCallback(() => send({ t: "sit" }), [send]);

  /** 「不等了，结束对局」: the opponent is away long enough (RoomState.away). */
  const endGame = useCallback(() => send({ t: "end_game" }), [send]);

  /**
   * Resign and wait (at most `timeoutMs`) until the room says the game is
   * over — before leaving the page (「认输并离开」), so the message is not
   * lost with the closing connection. Resolves whether it ended.
   */
  const resignAndWait = useCallback(
    (timeoutMs = 4000) =>
      new Promise<boolean>((resolve) => {
        if (stateRef.current?.status !== "playing") return resolve(true);
        let timer: ReturnType<typeof setTimeout> | undefined;
        const onEvent = () => {
          if (stateRef.current?.status !== "playing") finish(true);
        };
        const finish = (ok: boolean) => {
          clearTimeout(timer);
          if (!listeners.current.delete(onEvent)) return; // already settled
          resolve(ok);
        };
        listeners.current.add(onEvent);
        timer = setTimeout(() => finish(false), timeoutMs);
        send({ t: "resign" });
      }),
    [send]
  );

  return {
    state,
    getState,
    status,
    chat,
    notice,
    clockOffset,
    send,
    move,
    subscribe,
    /** Extra (non-breaking): "polling" shows the 「兼容模式」 badge. */
    transport,
    denied,
    retry,
    kick,
    sit,
    endGame,
    resignAndWait,
    reactions,
    sendEmote,
  };
}

export function remainingMs(
  state: RoomState,
  side: Side,
  clockOffset: number,
  now = Date.now()
) {
  const c = state.clocks;
  if (!c) return null;
  const turn = sideToMove(state.moves.length);
  if (c.since === null || side !== turn || state.status !== "playing")
    return c[side];
  return runningClock(c[side], c.since, now, clockOffset);
}
