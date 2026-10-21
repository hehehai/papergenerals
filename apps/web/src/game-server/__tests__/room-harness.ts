/**
 * A fake Durable Object runtime for GameRoom tests: in-memory storage,
 * hibernatable WebSockets (tags, attachments), WebSocketPair, the 101
 * Response, and a PLAYER_ROOMS namespace backed by real PlayerRooms
 * objects. Clients are plain objects that collect what the room sends.
 */
import type { Identity } from "../identity";
import { encodeIdentity, IDENTITY_HEADER, IP_HEADER } from "../identity";
import { avatarFromSeed, type ServerMessage } from "@papergenerals/game";

const OPEN = 1;
const CLOSING = 2;
const CLOSED = 3;

export class FakeSocket {
  readyState = OPEN;
  sent: string[] = [];
  tags: string[] = [];
  closeCode: number | null = null;
  /** The other end of the pair (a Response's webSocket → the room's socket). */
  peer: FakeSocket | null = null;
  private attachment: unknown = null;

  accept() {}
  send(text: string) {
    if (this.readyState !== OPEN) throw new Error("socket closed");
    this.sent.push(text);
  }
  close(code?: number) {
    this.closeCode = code ?? 1000;
    this.readyState = CLOSING;
  }
  serializeAttachment(value: unknown) {
    this.attachment = structuredClone(value);
  }
  deserializeAttachment() {
    return structuredClone(this.attachment);
  }
  /** Messages the room sent here (parsed). */
  messages(): ServerMessage[] {
    return this.sent
      .filter((t) => t.startsWith("{"))
      .map((t) => JSON.parse(t) as ServerMessage);
  }
  last<T extends ServerMessage["t"]>(t: T) {
    return this.messages()
      .filter((m): m is Extract<ServerMessage, { t: T }> => m.t === t)
      .at(-1);
  }
}

class FakePair {
  0 = new FakeSocket();
  1 = new FakeSocket();
  constructor() {
    this[0].peer = this[1];
    this[1].peer = this[0];
  }
}

class FakeStorage {
  map = new Map<string, unknown>();
  alarm: number | null = null;
  async get<T>(key: string) {
    const v = this.map.get(key);
    return (v === undefined ? undefined : structuredClone(v)) as T | undefined;
  }
  async put(key: string, value: unknown) {
    this.map.set(key, structuredClone(value));
  }
  async delete(key: string) {
    return this.map.delete(key);
  }
  async deleteAll() {
    this.map.clear();
    // Like the runtime at our compatibility date (≥ 2026-02-24).
    this.alarm = null;
  }
  async setAlarm(at: number) {
    this.alarm = at;
  }
  async getAlarm() {
    return this.alarm;
  }
  async deleteAlarm() {
    this.alarm = null;
  }
}

export class FakeCtx {
  storage = new FakeStorage();
  sockets: FakeSocket[] = [];
  ready: Promise<unknown> = Promise.resolve();
  blockConcurrencyWhile(fn: () => Promise<unknown>) {
    this.ready = fn();
    return this.ready;
  }
  setWebSocketAutoResponse() {}
  getWebSocketAutoResponseTimestamp() {
    return null;
  }
  acceptWebSocket(ws: FakeSocket, tags: string[]) {
    ws.tags = tags;
    this.sockets.push(ws);
  }
  getWebSockets(tag?: string) {
    return this.sockets.filter(
      (s) => s.readyState !== CLOSED && (!tag || s.tags.includes(tag))
    );
  }
}

/** Install the globals the room code expects (once per test file). */
export function installRuntime() {
  const g = globalThis as Record<string, unknown>;
  g.WebSocketPair = FakePair;
  g.WebSocketRequestResponsePair = class {};
  const Base = globalThis.Response;
  class TestResponse extends Base {
    declare webSocket: WebSocket | null;
    private upgraded: boolean;
    constructor(
      body?: BodyInit | null,
      init?: ResponseInit & { webSocket?: FakeSocket }
    ) {
      const upgraded = init?.status === 101;
      super(body, upgraded ? { ...init, status: 200 } : init);
      this.upgraded = upgraded;
      this.webSocket = (init?.webSocket ?? null) as unknown as WebSocket | null;
    }
    override get status() {
      return this.upgraded ? 101 : super.status;
    }
  }
  g.Response = TestResponse;
}

export const who = (id: string, guest = true): Identity => ({
  id: guest ? `guest:${id}` : id,
  // (Names are public; upper case keeps them apart from the ids in tests.)
  name: id.toUpperCase(),
  image: null,
  avatar: avatarFromSeed(id),
  guest,
});

export function roomRequest(
  code: string,
  identity: Identity,
  {
    action = "ws",
    watch = false,
    ip = "1.1.1.1",
    device = "",
    body,
  }: {
    action?: "ws" | "state" | "send" | "leave" | "resign";
    watch?: boolean;
    ip?: string;
    /** The browser token (router.ts sets it from `?guest=`). */
    device?: string;
    body?: unknown;
  } = {}
) {
  const headers = new Headers({
    [IDENTITY_HEADER]: encodeIdentity(identity),
    [IP_HEADER]: ip,
    "x-pg-room": code,
    "x-pg-device": device,
  });
  if (action === "ws") headers.set("Upgrade", "websocket");
  return new Request(
    `http://room.test/api/rooms/${code}/${action}${watch ? "?watch=1" : ""}`,
    {
      method:
        action === "send" || action === "leave" || action === "resign"
          ? "POST"
          : "GET",
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    }
  );
}

export { CLOSED, CLOSING, OPEN };
