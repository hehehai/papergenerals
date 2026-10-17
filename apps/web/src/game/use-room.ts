import {
  type ChatLine,
  type ClientMessage,
  type MoveRecord,
  normalizePieceSet,
  type PieceSetDesigns,
  type RoomState,
  type ServerMessage,
  type Side,
} from "@papergenerals/game";
import { useCallback, useEffect, useRef, useState } from "react";
import { getGuestIdentity } from "./guest";

export type ConnectionStatus =
  | "connecting"
  | "open"
  | "reconnecting"
  | "closed";

export type RoomEvent =
  | { type: "moved"; move: MoveRecord; ply: number }
  | { type: "resync" }
  | { type: "ended" };

interface Options {
  /** Designs to publish once seated (custom piece set). */
  myDesigns: PieceSetDesigns | null;
}

/** WebSocket connection to a game room (Durable Object). */
export function useRoom(code: string, { myDesigns }: Options) {
  const [state, setState] = useState<RoomState | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(
    null
  );
  const [clockOffset, setClockOffset] = useState(0);
  const wsRef = useRef<WebSocket | null>(null);
  const listeners = useRef(new Set<(e: RoomEvent) => void>());
  const designsRef = useRef(myDesigns);
  designsRef.current = myDesigns;
  const publishedFor = useRef<string | null>(null);

  const emit = (e: RoomEvent) => {
    for (const fn of listeners.current) fn(e);
  };

  const send = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
  }, []);

  useEffect(() => {
    let closed = false;
    let attempt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let ping: ReturnType<typeof setInterval> | undefined;

    const connect = () => {
      const guest = getGuestIdentity();
      const proto = location.protocol === "https:" ? "wss" : "ws";
      const qs = new URLSearchParams({ guest: guest.id, name: guest.name });
      const ws = new WebSocket(
        `${proto}://${location.host}/api/rooms/${code}/ws?${qs}`
      );
      wsRef.current = ws;
      setStatus(attempt ? "reconnecting" : "connecting");

      ws.onopen = () => {
        attempt = 0;
        setStatus("open");
        clearInterval(ping);
        ping = setInterval(() => send({ t: "ping", at: Date.now() }), 20_000);
      };
      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data as string) as ServerMessage;
        handle(msg);
      };
      ws.onclose = () => {
        clearInterval(ping);
        if (closed) return;
        setStatus("reconnecting");
        attempt++;
        timer = setTimeout(connect, Math.min(8000, 500 * 2 ** attempt));
      };
    };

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
          // Publish my custom pieces once per seat/round.
          const side = msg.state.you.side;
          const key = side ? `${side}:${msg.state.round}` : null;
          if (
            key &&
            publishedFor.current !== key &&
            msg.state.settings.allowCustomPieces &&
            designsRef.current !== null
          ) {
            publishedFor.current = key;
            send({ t: "designs", designs: designsRef.current });
          }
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
                ratingChange: msg.ratingChange,
              }
          );
          emit({ type: "ended" });
          break;
        case "chat":
          setChat((c) => [...c, msg.line].slice(-50));
          break;
        case "draw_offer":
          setState((s) => s && { ...s, drawOffer: msg.from });
          break;
        case "draw_declined":
          setState((s) => s && { ...s, drawOffer: null });
          setNotice({ id: Date.now(), text: "对方拒绝了和棋" });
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
              s && { ...s, players: msg.players, spectators: msg.spectators }
          );
          break;
        case "error":
          if (msg.code !== "stale")
            setNotice({ id: Date.now(), text: msg.message });
          break;
        case "pong":
          setClockOffset(msg.serverTime - Date.now());
          break;
      }
    };

    connect();
    return () => {
      closed = true;
      clearTimeout(timer);
      clearInterval(ping);
      wsRef.current?.close();
      setStatus("closed");
    };
  }, [code, send]);

  // Re-publish when the player edits their set mid-session.
  useEffect(() => {
    if (
      myDesigns !== null &&
      state?.you.side &&
      state.settings.allowCustomPieces &&
      status === "open"
    )
      send({ t: "designs", designs: myDesigns });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myDesigns]);

  const subscribe = useCallback((fn: (e: RoomEvent) => void) => {
    listeners.current.add(fn);
    return () => {
      listeners.current.delete(fn);
    };
  }, []);

  /** Optimistically applies nothing: moves are animated when the server confirms. */
  const move = useCallback(
    (from: [number, number], to: [number, number], ply: number) =>
      send({ t: "move", from, to, ply }),
    [send]
  );

  return { state, status, chat, notice, clockOffset, send, move, subscribe };
}

export function remainingMs(
  state: RoomState,
  side: Side,
  clockOffset: number,
  now = Date.now()
) {
  const c = state.clocks;
  if (!c) return null;
  const turn: Side = state.moves.length % 2 === 0 ? "r" : "b";
  if (c.since === null || side !== turn || state.status !== "playing")
    return c[side];
  return Math.max(0, c[side] - (now + clockOffset - c.since));
}
