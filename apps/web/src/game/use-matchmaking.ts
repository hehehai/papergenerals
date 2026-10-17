import {
  MATCH_PING,
  type MatchRequest,
  type MatchServerMessage,
} from "@papergenerals/game";
import { useCallback, useEffect, useRef, useState } from "react";
import { getGuestIdentity } from "./guest";

export type MatchPhase =
  | "idle"
  | "connecting"
  | "searching"
  | "reconnecting"
  | "matched"
  | "error";

export interface QueueInfo {
  waiting: number;
  sameQueue: number;
  ratingWindow: number | null;
}

/** Give up after this many reconnect attempts in a row (≈ 45 s). */
const MAX_RECONNECTS = 8;
const PING_MS = 20_000;

interface Session {
  request: MatchRequest;
  ws: WebSocket | null;
  /** Stop: cancelled, matched, rejected or replaced. */
  done: boolean;
  attempt: number;
  retry?: ReturnType<typeof setTimeout>;
  ping?: ReturnType<typeof setInterval>;
}

/**
 * Quick matchmaking client: keeps a WebSocket to the Matchmaker while
 * searching, reconnects on network hiccups (the server keeps your place when
 * the same search comes back), and calls `onMatched` with the room code.
 */
export function useMatchmaking(onMatched: (code: string) => void) {
  const [phase, setPhase] = useState<MatchPhase>("idle");
  const [request, setRequest] = useState<MatchRequest | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [queue, setQueue] = useState<QueueInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const session = useRef<Session | null>(null);
  const onMatchedRef = useRef(onMatched);
  useEffect(() => {
    onMatchedRef.current = onMatched;
  });

  const stop = useCallback((s: Session | null) => {
    if (!s) return;
    s.done = true;
    clearTimeout(s.retry);
    clearInterval(s.ping);
    if (
      s.ws &&
      (s.ws.readyState === WebSocket.OPEN ||
        s.ws.readyState === WebSocket.CONNECTING)
    )
      s.ws.close(1000, "cancel");
  }, []);

  const connect = useCallback(function connect(s: Session) {
    if (s.done) return;
    clearTimeout(s.retry);
    const guest = getGuestIdentity();
    const proto = location.protocol === "https:" ? "wss" : "ws";
    const qs = new URLSearchParams({
      mode: s.request.mode,
      tc: s.request.tc,
      guest: guest.id,
      name: guest.name,
    });
    const ws = new WebSocket(`${proto}://${location.host}/api/match/ws?${qs}`);
    s.ws = ws;

    ws.onopen = () => {
      clearInterval(s.ping);
      s.ping = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send(MATCH_PING);
      }, PING_MS);
    };
    ws.onmessage = (ev) => {
      if (session.current !== s) return;
      let msg: MatchServerMessage;
      try {
        msg = JSON.parse(ev.data as string) as MatchServerMessage;
      } catch {
        return;
      }
      switch (msg.t) {
        case "queue":
          s.attempt = 0;
          setPhase("searching");
          setQueue({
            waiting: msg.waiting,
            sameQueue: msg.sameQueue,
            ratingWindow: msg.ratingWindow,
          });
          break;
        case "matched":
          s.done = true;
          setPhase("matched");
          onMatchedRef.current(msg.code);
          break;
        case "error":
          s.done = true;
          setError(msg.message);
          setPhase("error");
          break;
      }
    };
    ws.onclose = (ev) => {
      clearInterval(s.ping);
      if (s.done || session.current !== s) return;
      if (ev.code >= 4000 && ev.code < 5000) {
        // Rejected by the server; the error message normally arrived first.
        s.done = true;
        setError((e) => e ?? "匹配被中断了，请再试一次");
        setPhase("error");
        return;
      }
      s.attempt += 1;
      if (s.attempt > MAX_RECONNECTS) {
        s.done = true;
        setError("连不上匹配服务，请检查网络后再试");
        setPhase("error");
        return;
      }
      setPhase("reconnecting");
      s.retry = setTimeout(
        () => connect(s),
        Math.min(8_000, 500 * 2 ** s.attempt)
      );
    };
  }, []);

  const start = useCallback(
    (req: MatchRequest) => {
      stop(session.current);
      const s: Session = { request: req, ws: null, done: false, attempt: 0 };
      session.current = s;
      setRequest(req);
      setStartedAt(Date.now());
      setQueue(null);
      setError(null);
      setPhase("connecting");
      connect(s);
    },
    [connect, stop]
  );

  const cancel = useCallback(() => {
    stop(session.current);
    session.current = null;
    setPhase("idle");
    setQueue(null);
    setStartedAt(null);
  }, [stop]);

  const clearError = useCallback(() => {
    setError(null);
    setPhase((p) => (p === "error" ? "idle" : p));
  }, []);

  // Back online: retry right away instead of waiting for the backoff.
  useEffect(() => {
    const online = () => {
      const s = session.current;
      if (s && !s.done && s.ws?.readyState === WebSocket.CLOSED) connect(s);
    };
    window.addEventListener("online", online);
    return () => window.removeEventListener("online", online);
  }, [connect]);

  // Leaving the page leaves the queue.
  useEffect(
    () => () => {
      stop(session.current);
      session.current = null;
    },
    [stop]
  );

  return {
    phase,
    /** Searching, (re)connecting or just matched: show the waiting overlay. */
    active:
      phase === "connecting" ||
      phase === "searching" ||
      phase === "reconnecting" ||
      phase === "matched",
    request,
    startedAt,
    queue,
    error,
    start,
    cancel,
    clearError,
  };
}
