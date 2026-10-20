import type { PieceSetDesigns } from "@papergenerals/game";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { orpc } from "@/lib/orpc";
import { DESIGNS_CHANGED_EVENT, loadLocalDesigns } from "./local-designs";

/**
 * The player's active custom piece set: the account's saved set for signed-in
 * players (falls back to this device's set), localStorage for guests.
 * Returns null while loading.
 */
export function useMyDesigns(): PieceSetDesigns | null {
  const [local, setLocal] = useState<PieceSetDesigns | null>(null);
  const { data: session, isPending } = authClient.useSession();
  const signedIn = !!session?.user;
  const remote = useQuery({
    ...orpc.app.game.pieceSet.get.queryOptions(),
    enabled: signedIn,
  });

  useEffect(() => {
    const load = () => setLocal(loadLocalDesigns());
    load();
    window.addEventListener(DESIGNS_CHANGED_EVENT, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(DESIGNS_CHANGED_EVENT, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  // Offline the account's set can't load (the query waits, "paused"): this
  // device's set meanwhile.
  if (
    isPending ||
    (signedIn && remote.isPending && remote.fetchStatus !== "paused")
  )
    return null;
  if (signedIn && remote.data) return remote.data.designs;
  return local;
}
