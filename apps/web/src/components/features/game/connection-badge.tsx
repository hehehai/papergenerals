import type { RoomTransport } from "@/game/use-room";

/**
 * Subtle 「兼容模式」 tag shown while a room runs over HTTP polling because the
 * network blocks WebSockets. Renders nothing on the normal transport.
 */
export function ConnectionModeBadge({
  transport,
}: {
  transport: RoomTransport;
}) {
  if (transport !== "polling") return null;
  return (
    <span
      className="pg-hand ml-2 inline-block shrink-0 rounded-md bg-white/70 px-2 py-0.5 text-sm text-[var(--pg-muted)]"
      title="这个网络连不上实时通道（WebSocket），已自动改用普通请求同步棋局。对局不受影响，只是会慢一两秒。"
      data-testid="compat-mode"
    >
      兼容模式
    </span>
  );
}
