/** A single room connection, from the first attempt until denial or cleanup. */
import {
  type ClientMessage,
  ROOM_DENIED_CLOSE,
  ROOM_PING,
  ROOM_POLL_INTERVAL_MS,
  ROOM_POLL_MIN_GAP_MS,
  ROOM_PONG,
  type RoomDenial,
  type RoomErrorCode,
  type RoomHttpErrorCode,
  type RoomPollResponse,
  type RoomState,
  type ServerMessage,
} from "@papergenerals/game";
import { getGuestIdentity } from "./guest";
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

/** Query string of the room endpoints: guest identity (+ the watch link). */
function roomQuery(watch: boolean) {
  const guest = getGuestIdentity();
  const q = new URLSearchParams({ guest: guest.id, name: guest.name });
  if (watch) q.set("watch", "1");
  return q;
}

async function actElsewhere(code: string, action: "leave" | "resign") {
  try {
    const res = await fetch(
      `/api/rooms/${code}/${action}?${roomQuery(false)}`,
      { method: "POST" }
    );
    return res.ok;
  } catch {
    return false;
  }
}

/** Leave another room, telling its pages. */
export const leaveRoomElsewhere = (code: string) => actElsewhere(code, "leave");
/** 「认输那一盘，来这里」 (G1): resolves true once that game is over. */
export const resignElsewhere = (code: string) => actElsewhere(code, "resign");

interface Handlers {
  getState(): RoomState | null;
  setStatus(status: ConnectionStatus): void;
  setTransport(mode: RoomTransport): void;
  setDenied(why: RoomDenial | null): void;
  setNotice(notice: RoomNotice): void;
  onMessage(msg: ServerMessage): void;
  onPoll(body: RoomPollResponse): void;
}

function disconnect(ws: WebSocket | null) {
  if (!ws) return;
  ws.onclose = ws.onmessage = ws.onopen = null;
  try {
    ws.close();
  } catch {
    // already closed
  }
}

export function connectRoom(
  code: string,
  watch: boolean,
  {
    getState,
    setStatus,
    setTransport,
    setDenied,
    setNotice,
    onMessage,
    onPoll,
  }: Handlers
) {
  let socket: WebSocket | null = null;
  let mode = initialTransport();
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
  let pollGeneration = 0;
  // Only the head of the serialized POST queue can be waiting for a reconnect.
  let resumePost: (() => void) | undefined;
  const wsFailures: number[] = [];

  const url = (action: "ws" | "send" | "state") =>
    `/api/rooms/${code}/${action}?${roomQuery(watch)}`;
  let lastPollAt = 0;

  function dropSocket() {
    clearTimeout(timer);
    clearTimeout(openTimer);
    clearInterval(ping);
    disconnect(socket);
    socket = null;
  }

  function dropPolling() {
    pollGeneration++;
    clearTimeout(pollTimer);
    pollTimer = undefined;
    clearTimeout(probeTimer);
    disconnect(probeWs);
    probeWs = null;
    for (const ctrl of inflight) ctrl.abort();
  }

  /** Denied or left the page. Stop for good (until a fresh session). */
  function close(why?: RoomDenial) {
    if (closed) return;
    closed = true;
    resumePost?.();
    document.removeEventListener("visibilitychange", onVisible);
    dropSocket();
    dropPolling();
    if (why) setDenied(why);
    setStatus("closed");
  }

  // -------------------------------------------------------------- WebSocket

  const openSocket = () => {
    const proto = location.protocol === "https:" ? "wss" : "ws";
    return new WebSocket(`${proto}://${location.host}${url("ws")}`);
  };

  /**
   * Auto-answered by the runtime: keeps proxies from dropping an idle
   * socket without waking the Durable Object. Clock offsets come from the
   * serverTime of state/moved messages.
   */
  const opened = (ws: WebSocket) => {
    resumePost?.();
    clearTimeout(openTimer);
    attempt = 0;
    setStatus("open");
    clearInterval(ping);
    ping = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) ws.send(ROOM_PING);
    }, WS_HEARTBEAT_MS);
  };

  const connect = () => {
    const ws = openSocket();
    socket = ws;
    setStatus(attempt ? "reconnecting" : "connecting");
    clearTimeout(openTimer);
    openTimer = setTimeout(() => {
      // Never opened: this network probably blocks WebSockets.
      if (ws.readyState !== WebSocket.OPEN && socket === ws)
        fallBackToPolling();
    }, wsOpenTimeoutMs(networkRtt()));
    wire(ws);
  };

  /** The handlers of the room's socket (a new one, or a probe that got in). */
  const wire = (ws: WebSocket) => {
    ws.onopen = () => opened(ws);
    ws.onmessage = (ev) => {
      if (ev.data === ROOM_PONG) return;
      const msg = JSON.parse(ev.data as string) as ServerMessage;
      if (msg.t === "denied") close(msg.denied);
      else onMessage(msg);
    };
    ws.onclose = (ev) => {
      clearInterval(ping);
      clearTimeout(openTimer);
      if (closed || socket !== ws) return;
      // Turned away (the `denied` message normally came first).
      if (ev.code === ROOM_DENIED_CLOSE) return close({ code: "left" });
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
    if (closed || mode === "polling") return;
    mode = "polling";
    resumePost?.();
    setTransport("polling");
    rememberPolling();
    probeDelay = WS_PROBE_FIRST_MS;
    scheduleProbe();

    dropSocket();
    void poll();
  };

  /** While polling, try a socket again now and then (backing off). */
  const scheduleProbe = () => {
    clearTimeout(probeTimer);
    if (closed || mode !== "polling") return;
    probeTimer = setTimeout(probe, probeDelay);
    probeDelay = nextProbeDelay(probeDelay);
  };

  const probe = () => {
    probeTimer = undefined;
    if (closed || mode !== "polling" || probeWs) return;
    // Not while nobody looks (the polls are paused or slow then anyway).
    if (document.hidden) return scheduleProbe();
    const ws = openSocket();
    probeWs = ws;
    const fail = () => {
      if (probeWs !== ws) return;

      disconnect(probeWs);
      probeWs = null;
      rememberPolling();
      scheduleProbe();
    };
    // A probe and its next attempt never overlap, so share one timer.
    probeTimer = setTimeout(fail, 2 * wsOpenTimeoutMs(networkRtt()));
    ws.onclose = fail;
    ws.onmessage = (ev) => {
      if (probeWs !== ws || ev.data === ROOM_PONG) return;
      const msg = JSON.parse(ev.data as string) as ServerMessage;
      if (msg.t === "denied") return close(msg.denied);
      // The probe got in: leave polling, carry on over it.
      probeWs = null;
      dropPolling();
      mode = "websocket";
      setTransport(mode);
      forgetPolling();
      wsFailures.length = 0;
      socket = ws;
      wire(ws);
      opened(ws);
      onMessage(msg);
    };
  };

  // -------------------------------------------------------------- polling

  type PollReply =
    | RoomPollResponse
    | {
        error: string;
        code?: RoomHttpErrorCode;
        denied?: RoomDenial;
      };

  const readReply = async (res: Response): Promise<PollReply | null> => {
    const body = (await res.json().catch(() => null)) as PollReply | null;
    if (closed || !body) return null;
    if ("denied" in body && body.denied) {
      close(body.denied);
      return null;
    }
    return body;
  };

  const fetchState = async (): Promise<boolean> => {
    const ctrl = new AbortController();
    inflight.add(ctrl);
    const timeout = setTimeout(() => ctrl.abort(), POLL_REQUEST_TIMEOUT_MS);
    try {
      lastPollAt = Date.now();
      const res = await fetch(url("state"), {
        cache: "no-store",
        signal: ctrl.signal,
      });
      // Polled too soon (the room's minimum gap): nothing new, carry on.
      if (res.status === 429) return true;
      if (!res.ok && res.status !== 403) return false;
      const body = await readReply(res);
      // (Back on a socket meanwhile: it has the state.)
      if (!res.ok || ctrl.signal.aborted || !body || !("state" in body))
        return false;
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
    const s = getState();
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
    (getState()?.you.side
      ? ROOM_POLL_MIN_GAP_MS.player
      : ROOM_POLL_MIN_GAP_MS.spectator) + 100;

  /** Arm the next poll, or pause (no timer) when nextPollDelay says so. */
  const schedulePoll = () => {
    clearTimeout(pollTimer);
    pollTimer = undefined;
    if (mode !== "polling") return;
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
    if (closed || mode !== "polling") return;
    pollFailures = ok ? 0 : pollFailures + 1;
    setStatus(ok ? "open" : "reconnecting");
    schedulePoll();
  };

  let sending: Promise<void> = Promise.resolve();
  const post = (msg: ClientMessage) => {
    sending = sending.then(async () => {
      for (let tries = 0; tries < 2 && !closed; tries++) {
        try {
          // Queued or explicitly refused (409), never an accepted message.
          while (mode === "websocket") {
            if (socket?.readyState === WebSocket.OPEN)
              return socket.send(JSON.stringify(msg));
            await new Promise<void>((resolve) => {
              resumePost = resolve;
            });
            resumePost = undefined;
            if (closed) return;
          }
          const generation = pollGeneration;
          const res = await fetch(url("send"), {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(msg),
          });
          if (closed) return;
          // Not (or no longer) registered as a poller: join, then retry.
          if (res.status === 409 && tries === 0) {
            if (generation === pollGeneration) await fetchState();
            continue;
          }
          const body = await readReply(res);
          if (closed) return;
          // The probe has already delivered a newer socket state. Keep direct
          // errors, but never roll the board back to a late HTTP snapshot.
          if (generation !== pollGeneration) {
            if (body && "state" in body)
              for (const reply of body.messages)
                if (reply.t === "error") onMessage(reply);
            return;
          }
          if (body && "state" in body) applyPoll(body);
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
          if (!closed) setNotice({ id: Date.now(), code: "network" });
        }
        return;
      }
    });
  };

  const applyPoll = (body: RoomPollResponse) => {
    // Responses can overtake each other (poll vs. send): keep the newest.
    if (body.state.serverTime < lastServerTime) return;
    lastServerTime = body.state.serverTime;
    const previous = getState();
    for (const msg of body.messages) {
      if (msg.t === "denied") return close(msg.denied);
      if (msg.t !== "state") onMessage(msg);
    }
    onPoll(body);
    if (previous !== getState()) changedAt = Date.now();
  };

  // Back in the foreground: refresh right away; hidden: slow down/pause.
  const onVisible = () => {
    if (mode !== "polling") return;
    if (!document.hidden)
      changedAt = Math.max(changedAt, Date.now() - POLL_IDLE_AFTER_MS);
    if (polling) return;
    if (document.hidden) return schedulePoll();
    const wait = lastPollAt + minGap() - Date.now();
    if (wait <= 0) void poll();
    else {
      clearTimeout(pollTimer);
      pollTimer = setTimeout(poll, wait);
    }
  };
  document.addEventListener("visibilitychange", onVisible);

  setDenied(null);
  setTransport(mode);
  if (mode === "polling") {
    void poll();
    scheduleProbe();
  } else connect();

  return {
    close,
    send(msg: ClientMessage) {
      if (closed) return;
      if (mode === "polling") {
        if (msg.t !== "ping") post(msg);
      } else if (socket?.readyState === WebSocket.OPEN)
        socket.send(JSON.stringify(msg));
    },
  };
}
