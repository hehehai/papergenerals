import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";
import { ROOM_PING, ROOM_PONG } from "@papergenerals/game";
import { MemoryStorage } from "../../test/memory-storage";
import { connectRoom } from "../room-connection";
import { rememberedPolling, rememberPolling } from "../room-transport";

vi.mock("../guest", () => ({
  getGuestIdentity: () => ({ id: "me", name: "A B" }),
}));

const sockets: Socket[] = [];
class Socket {
  static OPEN = 1;
  readyState = 0;
  send = vi.fn();
  close = vi.fn();
  onopen?: () => void;
  onmessage?: (event: { data: string }) => void;
  onclose?: (event: { code: number }) => void;
  constructor(readonly url: string) {
    sockets.push(this);
  }
}

const poll = (serverTime = 1) =>
  Response.json({ state: { serverTime }, chat: [], messages: [] });
const request = vi.fn(async () => poll());
const events = {
  getState: () => null,
  setStatus: vi.fn(),
  setTransport: vi.fn(),
  setDenied: vi.fn(),
  setNotice: vi.fn(),
  onPoll: vi.fn(),
  onMessage: vi.fn(),
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("WebSocket", Socket);
  vi.stubGlobal("location", new URL("https://game.test/"));
  vi.stubGlobal("localStorage", new MemoryStorage());
  vi.stubGlobal("document", new EventTarget());
  vi.stubGlobal("fetch", request);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  sockets.length = 0;
});

it("falls back after three failed sockets and upgrades only after a real probe message", async () => {
  const room = connectRoom("ABCD", true, events);
  expect(sockets[0].url).toBe(
    "wss://game.test/api/rooms/ABCD/ws?guest=me&name=A+B&watch=1"
  );
  for (const delay of [1000, 2000, 0]) {
    sockets.at(-1)!.onclose!({ code: 1006 });
    await vi.advanceTimersByTimeAsync(delay);
  }
  expect(rememberedPolling()).toBe(true);
  expect(events.onPoll).toHaveBeenCalledOnce();
  await vi.advanceTimersByTimeAsync(15_000);
  const probe = sockets[3];
  probe.readyState = Socket.OPEN;
  probe.onmessage!({ data: ROOM_PONG });
  expect(events.setTransport).toHaveBeenLastCalledWith("polling");
  const first = { t: "welcome_back" };
  probe.onmessage!({ data: JSON.stringify(first) });
  expect(events.onMessage).toHaveBeenCalledWith(first);
  expect(events.setTransport).toHaveBeenLastCalledWith("websocket");
  expect(rememberedPolling()).toBe(false);
  request.mockClear();
  await vi.advanceTimersByTimeAsync(30_000);
  expect(request).not.toHaveBeenCalled();
  expect(probe.send).toHaveBeenCalledWith(ROOM_PING);
  room.close();
  expect(vi.getTimerCount()).toBe(0);
});

it("rejoins once on 409, drops stale responses and stops on denial", async () => {
  rememberPolling();
  request
    .mockResolvedValueOnce(poll(1))
    .mockResolvedValueOnce(new Response(null, { status: 409 }))
    .mockResolvedValueOnce(poll(3))
    .mockResolvedValueOnce(poll(2))
    .mockResolvedValueOnce(
      Response.json({ denied: { code: "kicked" } }, { status: 403 })
    );
  const room = connectRoom("ABCD", false, events);
  room.send({ t: "ping" });
  room.send({ t: "sit" });
  await vi.advanceTimersByTimeAsync(0);
  expect(request).toHaveBeenCalledTimes(4);
  expect(
    events.onPoll.mock.calls.map(([body]) => body.state.serverTime)
  ).toEqual([1, 3]);
  await vi.advanceTimersByTimeAsync(60_000);
  expect(events.setDenied).toHaveBeenLastCalledWith({ code: "kicked" });
  expect(events.setStatus).toHaveBeenLastCalledWith("closed");
  expect(request).toHaveBeenCalledTimes(5);
  expect(sockets).toHaveLength(0);
  expect(vi.getTimerCount()).toBe(0);
});

it.each([200, 409])(
  "keeps the probe's new state across a late POST (%i) and forwards only unsent actions",
  async (status) => {
    rememberPolling();
    const room = connectRoom("ABCD", false, events);
    await vi.advanceTimersByTimeAsync(15_000);
    let finish!: (response: Response) => void;
    request.mockClear().mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        })
    );
    room.send({ t: "sit" });
    room.send({ t: "rematch" });
    await vi.advanceTimersByTimeAsync(0);
    events.onPoll.mockClear();
    const probe = sockets[0];
    probe.readyState = Socket.OPEN;
    probe.onmessage!({
      data: JSON.stringify({ t: "state", state: { serverTime: 3 } }),
    });
    finish(status === 200 ? poll(2) : new Response(null, { status }));
    await vi.advanceTimersByTimeAsync(0);
    expect(request).toHaveBeenCalledOnce();
    expect(events.onPoll).not.toHaveBeenCalled();
    expect(probe.send.mock.calls.map(([text]) => JSON.parse(text).t)).toEqual(
      status === 200 ? ["rematch"] : ["sit", "rematch"]
    );
    room.close();
  }
);

it("waits for a reconnect before forwarding the queued second action", async () => {
  rememberPolling();
  const room = connectRoom("ABCD", false, events);
  await vi.advanceTimersByTimeAsync(15_000);
  let finish!: (response: Response) => void;
  request.mockClear().mockImplementationOnce(
    () =>
      new Promise<Response>((resolve) => {
        finish = resolve;
      })
  );
  room.send({ t: "sit" });
  room.send({ t: "rematch" });
  await vi.advanceTimersByTimeAsync(0);
  const probe = sockets[0];
  probe.readyState = Socket.OPEN;
  probe.onmessage!({
    data: JSON.stringify({ t: "state", state: { serverTime: 3 } }),
  });
  probe.readyState = 3;
  probe.onclose!({ code: 1006 });
  finish(poll(2));
  await vi.advanceTimersByTimeAsync(1000);
  expect(request).toHaveBeenCalledOnce();
  const next = sockets[1];
  next.readyState = Socket.OPEN;
  next.onopen!();
  await vi.advanceTimersByTimeAsync(0);
  expect(next.send).toHaveBeenCalledExactlyOnceWith(
    JSON.stringify({ t: "rematch" })
  );
  room.close();
});
