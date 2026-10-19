import { useIntlayer } from "react-intlayer";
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
  const { compat: c } = useIntlayer("board");
  if (transport !== "polling") return null;
  return (
    <span
      className="pg-hand ml-2 inline-block shrink-0 rounded-md bg-white/70 px-2 py-0.5 text-sm text-[var(--pg-muted)]"
      title={c.title.value}
      data-testid="compat-mode"
    >
      {c.label}
    </span>
  );
}
