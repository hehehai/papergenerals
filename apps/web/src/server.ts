import { runWithRuntimeEnv } from "@papergenerals/common/runtime-env";
import handler from "@tanstack/react-start/server-entry";
import { handleMediaRequest } from "./game-server/media";
import { handleRoomRequest } from "./game-server/router";
import { routeLocale, withLocaleHeaders } from "./locale-routing";

export { GameRoom } from "./game-server/game-room";
export { PlayerRooms } from "./game-server/player-rooms";

export default {
  async fetch(request: Request, env: Env) {
    return runWithRuntimeEnv(
      env as unknown as Record<string, unknown>,
      async () => {
        const response =
          (await handleRoomRequest(request, env)) ??
          (await handleMediaRequest(request, env));
        if (response) return response;
        // Pages: pick the language (prefix / cookie / browser) first.
        const locale = routeLocale(request);
        if (locale.kind === "response") return locale.response;
        return withLocaleHeaders(
          await handler.fetch(locale.request),
          locale.headers
        );
      }
    );
  },
};
