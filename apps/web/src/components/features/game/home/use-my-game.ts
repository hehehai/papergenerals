/**
 * The home page's question to the server (G1 phase 2): my game in progress
 * and an unseen result (`game.mine`). Asked once per visit — never polled;
 * guests only after sitting in a room game on this device (my-game-hint).
 */
import type { MyGames } from "@papergenerals/game";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getGuestIdentity } from "@/game/guest";
import { forgetRoomGame, mayHaveRoomGame } from "@/game/my-game-hint";
import { client } from "@/lib/orpc";

export interface MyGamesSeen extends MyGames {
  /** Server time − device time when it answered (countdowns). */
  offset: number;
}

/** The guest id to send (none for accounts: the session says who). */
export const myGuestId = (signedIn: boolean) =>
  signedIn ? undefined : getGuestIdentity().id;

export function useMyGame(signedIn: boolean): MyGamesSeen | null {
  // Decided after hydration (localStorage): the server renders without it.
  const [ask, setAsk] = useState(false);
  useEffect(() => setAsk(signedIn || mayHaveRoomGame()), [signedIn]);
  const query = useQuery({
    queryKey: ["app", "game", "mine", signedIn],
    queryFn: async (): Promise<MyGamesSeen> => {
      const res = await client.app.game.mine({ guestId: myGuestId(signedIn) });
      return {
        ...res,
        offset: (res.playing?.serverTime ?? Date.now()) - Date.now(),
      };
    },
    enabled: ask,
    staleTime: 0,
    refetchOnWindowFocus: false,
    retry: 1,
  });
  const data = query.data ?? null;
  useEffect(() => {
    if (!signedIn && data && !data.playing && !data.last) forgetRoomGame();
  }, [data, signedIn]);
  return data;
}
