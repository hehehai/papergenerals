import {
  type AvatarConfig,
  avatarFromSeed,
  guestAvatarSeed,
  parseAvatar,
} from "@papergenerals/game";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { orpc } from "@/lib/orpc";
import { getGuestIdentity } from "../guest";

export interface MyAvatar {
  /** What everyone sees; null only before the guest id is known (SSR). */
  avatar: AvatarConfig | null;
  /** A saved avatar (signed in and chosen / assigned at sign-up). */
  saved: boolean;
  signedIn: boolean;
}

/**
 * My 手绘组合头像: the saved one (fresh profile, else the session), else the
 * fixed one of my user id, or of my guest id when signed out — the same one
 * rooms show to the opponent.
 */
export function useMyAvatar(): MyAvatar {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const { data: profile } = useQuery({
    ...orpc.app.user.getProfile.queryOptions(),
    enabled: !!user?.id,
  });
  const [guestId, setGuestId] = useState<string | null>(null);
  useEffect(() => {
    if (!user) setGuestId(getGuestIdentity().id);
  }, [user]);
  const savedRaw = profile?.avatar ?? parseAvatar(user?.avatar);
  const key = JSON.stringify(savedRaw);
  const userId = user?.id;
  return useMemo(() => {
    const saved = key === "null" ? null : (JSON.parse(key) as AvatarConfig);
    if (userId)
      return {
        avatar: saved ?? avatarFromSeed(userId),
        saved: !!saved,
        signedIn: true,
      };
    return {
      avatar: guestId ? avatarFromSeed(guestAvatarSeed(guestId)) : null,
      saved: false,
      signedIn: false,
    };
  }, [key, userId, guestId]);
}
