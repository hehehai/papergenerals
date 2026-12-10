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
  ROOM_DENIED_CLOSE,
  ROOM_PING,
  ROOM_POLL_INTERVAL_MS,
  ROOM_POLL_MIN_GAP_MS,
  ROOM_PONG,
  type RoomDenial,
  sameMove,
  type RoomErrorCode,
  type RoomHttpErrorCode,
  type RoomPollResponse,
  type RoomState,
  type ServerMessage,
  type ShogiHandPieceType,
  type Side,
} from "@papergenerals/game";
import { useCallback, useEffect, useRef, useState } from "react";
import { runningClock, sideToMove } from "./clock";
import { getGuestIdentity } from "./guest";
import { CHAT_KEEP, chatLineKey, mergeChat } from "./room-chat";
import {
  forgetPolling,
  networkRtt,
  nextProbeDelay,
  rememberedPolling,
  rememberPolling,
  WS_PROBE_FIRST_MS,
  wsOpenTimeoutMs,
} from "./room-transport";

export type ConnectionStatus =
  | "connecting"
  | "open"
  | "reconnecting"
  | "closed";

/**
 * `websocket` normally; `polling` (「兼容模式」) when the network breaks
 * WebSockets (some mobile networks in mainland China, corporate proxies).
 */
export type RoomTransport = "websocket" | "polling";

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

/** Give up on WebSockets if a socket is not open after wsOpenTimeoutMs() (room-transport.ts)… */
/** …or after this many failures within the window. */
const WS_MAX_FAILURES = 3;
const WS_FAILURE_WINDOW_MS = 60_000;
/** Keep-alive interval; answered by the runtime (does not wake the room). */
const WS_HEARTBEAT_MS = 30_000;
const POLL_REQUEST_TIMEOUT_MS = 8_000;
/**
 * Hidden tab while seated in a live game: a slower poll that still beats the
 * 15 s presence timeout, so switching tabs neither shows you as offline nor
 * starts the 3-minute countdown (RECONNECT_GRACE_MS). Otherwise polling pauses while hidden.
 * (Browsers may throttle hidden timers to once a minute after ~5 min; that
 * still stays inside the grace period.)
 */
const POLL_HIDDEN_PLAYING_MS = 12_000;
/** After the game ends, keep polling (slowly) a little for rematch offers. */
const POLL_ENDED_MS = 15_000;
const POLL_ENDED_FOR_MS = 3 * 60_000;
/** Nothing happened in the room for this long: poll slowly, later stop. */
const POLL_IDLE_AFTER_MS = 10 * 60_000;
const POLL_IDLE_MS = 30_000;
const POLL_IDLE_STOP_MS = 30 * 60_000;

function initialTransport(): RoomTransport {
  if (import.meta.env.DEV) {
    // Dev/testing only: `?transport=poll` forces compatibility mode.
    const forced = new URLSearchParams(location.search).get("transport");
    if (forced === "poll") return "polling";
  }
  // Polling starts after a WebSocket failure — on this device lately, too
  // (then sockets are tried again in the background).
  return rememberedPolling() ? "polling" : "websocket";
}

/**
 * Something to tell the player (shown as a HUD toast, translated by code in
 * room/notice-text.ts). `text` is the server's Chinese message, a fallback for
 * codes the page doesn't know.
 */
export interface RoomNotice {
  id: number;
  code:
    | RoomErrorCode
    | RoomHttpErrorCode
    | "draw_declined"
    /** Back in the live game after leaving it (G1): 「欢迎回来，对局还在继续」. */
    | "welcome_back"
    | "network"
    | "unknown";
  text?: string;
}

const chatKey = chatLineKey;

/** Query string of the room endpoints: guest identity (+ the watch link). */
function roomQuery(watch: boolean) {
  const guest = getGuestIdentity();
  const q = new URLSearchParams({ guest: guest.id, name: guest.name });
  if (watch) q.set("watch", "1");
  return q;
}

/**
 * 「离开」 in the 3-room list: leave room `code` (its pages are told). Resolves
 * true when the room let go.
 */
export async function leaveRoomElsewhere(code: string) {
  try {
    const res = await fetch(`/api/rooms/${code}/leave?${roomQuery(false)}`, {
      method: "POST",
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * 「认输那一盘，来这里」 (G1): resign my game in room `code` from another
 * room's page. Resolves true when that game is over.
 */
export async function resignElsewhere(code: string) {
  try {
    const res = await fetch(`/api/rooms/${code}/resign?${roomQuery(false)}`, {
      method: "POST",
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Connection to a game room (Durable Object): a WebSocket, falling back to
 * HTTP polling (`GET …/state` every 2 s + `POST …/send`) when sockets cannot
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
  const wsRef = useRef<WebSocket | null>(null);
  const modeRef = useRef<RoomTransport>("websocket");
  /** Polling mode: posts a client message (set by the connection effect). */
  const postRef = useRef<((msg: ClientMessage) => void) | null>(null);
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

  const send = useCallback((msg: ClientMessage) => {
    if (modeRef.current === "polling") {
      if (msg.t !== "ping") postRef.current?.(msg);
      return;
    }
    const ws = wsRef.current;
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
  }, []);

  useEffect(() => {
    let closed = false;
    let attempt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let ping: ReturnType<typeof setInterval> | undefined;
    let openTimer: ReturnType<typeof setTimeout> | undefined;
    let pollTimer: ReturnType<typeof setTimeout> | undefined;
    let probeTimer: ReturnType<typeof setTimeout> | undefined;
    let probeWs: WebSocket | null = null;
    let probeDelay = WS_PROBE_FIRST_MS;
    const inflight = new Set<AbortController>();
    let pollFailures = 0;
    let endedAt: number | null = null;
    /** Last time a polled state differed from the previous one. */
    let changedAt = Date.now();
    let lastServerTime = 0;
    const wsFailures: number[] = [];
    const chatSeen = new Set<string>();
    const emotesSeen = new Set<string>();
    let reactionSeq = 0;
    const addReactions = (items: EmoteReaction[]) =>
      setReactions((r) =>
        [...r, ...items.map((x) => ({ ...x, seq: ++reactionSeq }))].slice(-24)
      );
    /** Raw JSON of the last designs per side (to keep object identity). */
    const designsJson: Record<Side, string | null> = { r: null, b: null };

    const query = () => roomQuery(watch);
    let lastPollAt = 0;

    /** Not let in: stop for good (until `retry`), show why. */
    const stop = (why: RoomDenial) => {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      clearTimeout(openTimer);
      clearTimeout(pollTimer);
      clearInterval(ping);
      dropProbe();
      const ws = wsRef.current;
      wsRef.current = null;
      if (ws) {
        ws.onclose = ws.onmessage = ws.onopen = null;
        try {
          ws.close();
        } catch {
          // already closed
        }
      }
      postRef.current = null;
      setDenied(why);
      setStatus("closed");
    };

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

    // -------------------------------------------------------------- WebSocket

    const openSocket = () => {
      const proto = location.protocol === "https:" ? "wss" : "ws";
      return new WebSocket(
        `${proto}://${location.host}/api/rooms/${code}/ws?${query()}`
      );
    };

    /**
     * Auto-answered by the runtime: keeps proxies from dropping an idle
     * socket without waking the Durable Object. Clock offsets come from the
     * serverTime of state/moved messages.
     */
    const keepAlive = (ws: WebSocket) => {
      clearInterval(ping);
      ping = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send(ROOM_PING);
      }, WS_HEARTBEAT_MS);
    };

    const connect = () => {
      const ws = openSocket();
      wsRef.current = ws;
      setStatus(attempt ? "reconnecting" : "connecting");
      clearTimeout(openTimer);
      openTimer = setTimeout(() => {
        // Never opened: this network probably blocks WebSockets.
        if (ws.readyState !== WebSocket.OPEN && wsRef.current === ws)
          fallBackToPolling();
      }, wsOpenTimeoutMs(networkRtt()));
      wire(ws);
    };

    /** The handlers of the room's socket (a new one, or a probe that got in). */
    const wire = (ws: WebSocket) => {
      ws.onopen = () => {
        clearTimeout(openTimer);
        attempt = 0;
        setStatus("open");
        keepAlive(ws);
      };
      ws.onmessage = (ev) => {
        if (ev.data === ROOM_PONG) return;
        const msg = JSON.parse(ev.data as string) as ServerMessage;
        handle(msg);
      };
      ws.onclose = (ev) => {
        clearInterval(ping);
        clearTimeout(openTimer);
        if (closed || wsRef.current !== ws) return;
        // Turned away (the `denied` message normally came first).
        if (ev.code === ROOM_DENIED_CLOSE) return stop({ code: "left" });
        const now = Date.now();
        wsFailures.push(now);
        while (wsFailures[0]! < now - WS_FAILURE_WINDOW_MS) wsFailures.shift();
        if (wsFailures.length >= WS_MAX_FAILURES) return fallBackToPolling();
        setStatus("reconnecting");
        attempt++;
        timer = setTimeout(connect, Math.min(8000, 500 * 2 ** attempt));
      };
    };

    const fallBackToPolling = () => {
      if (closed || modeRef.current === "polling") return;
      modeRef.current = "polling";
      setTransport("polling");
      rememberPolling();
      probeDelay = WS_PROBE_FIRST_MS;
      scheduleProbe();
      clearTimeout(timer);
      clearTimeout(openTimer);
      clearInterval(ping);
      const ws = wsRef.current;
      wsRef.current = null;
      if (ws) {
        ws.onclose = ws.onmessage = ws.onopen = null;
        try {
          ws.close();
        } catch {
          // already closed
        }
      }
      void poll();
    };

    // ------------------------------------------- back to sockets while polling

    const dropProbe = () => {
      clearTimeout(probeTimer);
      probeTimer = undefined;
      const ws = probeWs;
      probeWs = null;
      if (ws) {
        ws.onclose = ws.onmessage = ws.onopen = null;
        try {
          ws.close();
        } catch {
          // already closed
        }
      }
    };

    /** While polling, try a socket again now and then (backing off). */
    const scheduleProbe = () => {
      clearTimeout(probeTimer);
      if (closed || modeRef.current !== "polling") return;
      probeTimer = setTimeout(probe, probeDelay);
      probeDelay = nextProbeDelay(probeDelay);
    };

    const probe = () => {
      probeTimer = undefined;
      if (closed || modeRef.current !== "polling" || probeWs) return;
      // Not while nobody looks (the polls are paused or slow then anyway).
      if (document.hidden) return scheduleProbe();
      const ws = openSocket();
      probeWs = ws;
      const fail = () => {
        if (probeWs !== ws) return;
        clearTimeout(giveUp);
        dropProbe();
        rememberPolling();
        scheduleProbe();
      };
      const giveUp = setTimeout(fail, 2 * wsOpenTimeoutMs(networkRtt()));
      ws.onclose = fail;
      ws.onmessage = (ev) => {
        if (probeWs !== ws || ev.data === ROOM_PONG) return;
        const msg = JSON.parse(ev.data as string) as ServerMessage;
        clearTimeout(giveUp);
        probeWs = null;
        // Turned away: as on a poll.
        if (msg.t === "denied") return stop(msg.denied);
        upgrade(ws, msg);
      };
    };

    /** A probe socket got in: leave polling, carry on over it. */
    const upgrade = (ws: WebSocket, first: ServerMessage) => {
      if (closed) return;
      modeRef.current = "websocket";
      setTransport("websocket");
      forgetPolling();
      clearTimeout(pollTimer);
      pollTimer = undefined;
      for (const ctrl of inflight) ctrl.abort();
      wsFailures.length = 0;
      attempt = 0;
      wsRef.current = ws;
      wire(ws);
      keepAlive(ws);
      setStatus("open");
      handle(first);
    };

    // -------------------------------------------------------------- polling

    const fetchState = async (): Promise<boolean> => {
      const ctrl = new AbortController();
      inflight.add(ctrl);
      const timeout = setTimeout(() => ctrl.abort(), POLL_REQUEST_TIMEOUT_MS);
      try {
        lastPollAt = Date.now();
        const res = await fetch(`/api/rooms/${code}/state?${query()}`, {
          cache: "no-store",
          signal: ctrl.signal,
        });
        // Polled too soon (the room's minimum gap): nothing new, carry on.
        if (res.status === 429) return true;
        if (res.status === 403) {
          const body = (await res.json().catch(() => null)) as {
            denied?: RoomDenial;
          } | null;
          if (body?.denied) {
            stop(body.denied);
            return false;
          }
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = (await res.json()) as RoomPollResponse;
        // (Back on a socket meanwhile: it has the state.)
        if (closed || modeRef.current !== "polling") return false;
        applyPoll(body);
        return true;
      } catch {
        return false;
      } finally {
        clearTimeout(timeout);
        inflight.delete(ctrl);
      }
    };

    /** When to poll next (null = pause until the tab is visible / the player acts). */
    const nextPollDelay = (): number | null => {
      if (pollFailures) return Math.min(16_000, 1000 * 2 ** pollFailures);
      const s = stateRef.current;
      if (s?.status === "ended") {
        endedAt ??= Date.now();
        if (document.hidden || Date.now() - endedAt > POLL_ENDED_FOR_MS)
          return null;
        return POLL_ENDED_MS;
      }
      endedAt = null;
      if (document.hidden)
        return s?.status === "playing" && s.you.side
          ? POLL_HIDDEN_PLAYING_MS
          : null;
      // An idle room (e.g. waiting for a friend for a long time). A live game
      // always polls at full speed (presence and the reconnect grace).
      const idle = Date.now() - changedAt;
      if (s?.status !== "playing") {
        if (idle > POLL_IDLE_STOP_MS) return null;
        if (idle > POLL_IDLE_AFTER_MS) return POLL_IDLE_MS;
      }
      return ROOM_POLL_INTERVAL_MS;
    };

    /** The room refuses polls closer than this (players 1.5 s, spectators 3 s). */
    const minGap = () =>
      (stateRef.current?.you.side
        ? ROOM_POLL_MIN_GAP_MS.player
        : ROOM_POLL_MIN_GAP_MS.spectator) + 100;

    /** Arm the next poll, or pause (no timer) when nextPollDelay says so. */
    const schedulePoll = () => {
      clearTimeout(pollTimer);
      pollTimer = undefined;
      if (modeRef.current !== "polling") return;
      const delay = nextPollDelay();
      if (delay !== null)
        pollTimer = setTimeout(
          poll,
          Math.max(delay, lastPollAt + minGap() - Date.now())
        );
    };

    let polling = false;
    const poll = async () => {
      if (closed || polling) return;
      polling = true;
      clearTimeout(pollTimer);
      pollTimer = undefined;
      const ok = await fetchState();
      polling = false;
      if (closed || modeRef.current !== "polling") return;
      if (ok) {
        pollFailures = 0;
        setStatus("open");
      } else {
        pollFailures++;
        setStatus("reconnecting");
      }
      schedulePoll();
    };

    let sending: Promise<void> = Promise.resolve();
    postRef.current = (msg: ClientMessage) => {
      sending = sending.then(async () => {
        for (let tries = 0; tries < 2 && !closed; tries++) {
          try {
            const res = await fetch(`/api/rooms/${code}/send?${query()}`, {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify(msg),
            });
            // Not (or no longer) registered as a poller: join, then retry.
            if (res.status === 409 && tries === 0) {
              await fetchState();
              continue;
            }
            const body = (await res.json().catch(() => null)) as
              | (RoomPollResponse & { error?: undefined; denied?: undefined })
              | {
                  error: string;
                  code?: RoomHttpErrorCode;
                  state?: undefined;
                  denied?: RoomDenial;
                }
              | null;
            if (body?.denied) return stop(body.denied);
            if (body?.state) applyPoll(body);
            else if (body?.error)
              setNotice({
                id: Date.now(),
                code: body.code ?? "unknown",
                text: body.error,
              });
            // Acting (e.g. asking for a rematch) resumes paused polling.
            endedAt = null;
            changedAt = Date.now();
            if (!pollTimer && !polling) schedulePoll();
          } catch {
            setNotice({ id: Date.now(), code: "network" });
          }
          return;
        }
      });
    };

    const applyPoll = (body: RoomPollResponse) => {
      // Responses can overtake each other (poll vs. send): keep the newest.
      if (body.state.serverTime < lastServerTime) return;
      lastServerTime = body.state.serverTime;
      for (const msg of body.messages) if (msg.t !== "state") handle(msg);
      applyState(body.state);
      // Chat has no push channel here: show lines we have not seen yet.
      const fresh = body.chat.filter((l) => !chatSeen.has(chatKey(l)));
      for (const l of fresh) chatSeen.add(chatKey(l));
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
          prev && json === designsJson[side]
            ? prev.designs[side]
            : normalizePieceSet(raw.designs[side]);
        designsJson[side] = json;
      }
      const next: RoomState = { ...raw, designs };
      if (prev) {
        const strip = (s: RoomState) =>
          JSON.stringify({ ...s, designs: null, serverTime: 0 });
        const unchanged =
          prev.designs.r === next.designs.r &&
          prev.designs.b === next.designs.b &&
          strip(prev) === strip(next);
        if (unchanged) return;
      }
      changedAt = Date.now();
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
          chatSeen.add(chatKey(msg.line));
          setChat((c) => [...c, msg.line].slice(-CHAT_KEEP));
          break;
        case "emotes":
          addReactions(msg.items);
          break;
        case "chat_log":
          for (const l of msg.lines) chatSeen.add(chatKey(l));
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
        case "denied":
          stop(msg.denied);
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

    // Back in the foreground: refresh right away; hidden: slow down/pause.
    const onVisible = () => {
      if (modeRef.current !== "polling") return;
      if (!document.hidden) {
        changedAt = Math.max(changedAt, Date.now() - POLL_IDLE_AFTER_MS);
        const wait = lastPollAt + minGap() - Date.now();
        if (wait <= 0) void poll();
        else if (!polling) {
          clearTimeout(pollTimer);
          pollTimer = setTimeout(poll, wait);
        }
      } else if (!polling) schedulePoll();
    };
    document.addEventListener("visibilitychange", onVisible);

    setDenied(null);
    modeRef.current = initialTransport();
    setTransport(modeRef.current);
    if (modeRef.current === "polling") {
      void poll();
      scheduleProbe();
    } else connect();
    return () => {
      closed = true;
      document.removeEventListener("visibilitychange", onVisible);
      clearTimeout(timer);
      clearTimeout(openTimer);
      clearTimeout(pollTimer);
      clearInterval(ping);
      dropProbe();
      for (const ctrl of inflight) ctrl.abort();
      postRef.current = null;
      const ws = wsRef.current;
      wsRef.current = null;
      ws?.close();
      setStatus("closed");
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
