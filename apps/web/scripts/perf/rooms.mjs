/**
 * A two-player room for the measurements: created through the API, both
 * guests seated over WebSocket from Node, a few moves played, then guest A's
 * socket closes so the browser (as guest A) comes back into a live game.
 */
import { ORIGIN } from "./lib.mjs";

export const GUEST_A = { id: "perfguestA0001", name: "PerfA" };
export const GUEST_B = { id: "perfguestB0001", name: "PerfB" };

function connect(code, guest, origin) {
  const ws = new WebSocket(
    `${origin.replace(/^http/, "ws")}/api/rooms/${code}/ws?guest=${guest.id}&name=${guest.name}`
  );
  const conn = { ws, state: null, waiters: [] };
  ws.onmessage = (e) => {
    const m = JSON.parse(String(e.data));
    if (m.t === "state") conn.state = m.state;
    if (m.t === "moved" || m.t === "state") {
      for (const w of conn.waiters.splice(0)) w(m);
    }
  };
  conn.open = new Promise((ok, fail) => {
    ws.onopen = ok;
    ws.onerror = fail;
  });
  conn.next = () => new Promise((ok) => conn.waiters.push(ok));
  conn.send = (m) => ws.send(JSON.stringify(m));
  return conn;
}

export async function createRoom(variant = "xiangqi", origin = ORIGIN) {
  const r = await fetch(`${origin}/api/rpc/app/game/createRoom`, {
    method: "POST",
    headers: { "content-type": "application/json", origin },
    body: JSON.stringify({
      json: {
        settings: {
          variant,
          timeControl: { initialMs: 600000, incrementMs: 5000 },
          listed: false,
        },
        guestId: GUEST_A.id,
        guestName: GUEST_A.name,
      },
    }),
  });
  const body = await r.json();
  if (!body.json?.code) throw new Error(`createRoom: ${JSON.stringify(body)}`);
  return body.json.code;
}

const OPENING = {
  xiangqi: [
    [
      [7, 2],
      [4, 2],
    ],
    [
      [7, 7],
      [4, 7],
    ],
    [
      [1, 0],
      [2, 2],
    ],
    [
      [1, 9],
      [2, 7],
    ],
  ],
  chess: [
    [
      [4, 1],
      [4, 3],
    ],
    [
      [4, 6],
      [4, 4],
    ],
    [
      [6, 0],
      [5, 2],
    ],
    [
      [1, 7],
      [2, 5],
    ],
  ],
};

/**
 * A room in play with `plies` moves; guest A's socket is closed (A can come
 * back within the grace period), guest B stays connected. Returns
 * `{ code, b, close }`.
 */
export async function liveRoom(
  variant = "xiangqi",
  plies = 4,
  origin = ORIGIN
) {
  const code = await createRoom(variant, origin);
  const a = connect(code, GUEST_A, origin);
  await a.open;
  await a.next();
  const b = connect(code, GUEST_B, origin);
  await b.open;
  for (let i = 0; i < 20 && a.state?.status !== "playing"; i++) await a.next();
  if (a.state?.status !== "playing") throw new Error("room did not start");
  const seq = OPENING[variant].slice(0, plies);
  for (const [ply, [from, to]] of seq.entries()) {
    const mover = ply % 2 === 0 ? a : b; // A is red / white (hostSide r)
    const done = b.next();
    mover.send({ t: "move", from, to, ply });
    await done;
  }
  a.ws.close();
  return {
    code,
    b,
    /** B plays a move (B is black). */
    move: (from, to, ply) => b.send({ t: "move", from, to, ply }),
    close: () => b.ws.close(),
  };
}
