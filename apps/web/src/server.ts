import { runWithRuntimeEnv } from "@papergenerals/common/runtime-env";
import handler from "@tanstack/react-start/server-entry";
import { handleMatchRequest, handleRoomRequest } from "./game-server/router";

export { GameRoom } from "./game-server/game-room";
export { Matchmaker } from "./game-server/matchmaker";

export default {
  async fetch(request: Request, env: Env) {
    return runWithRuntimeEnv(
      env as unknown as Record<string, unknown>,
      async () => {
        const game =
          (await handleRoomRequest(request, env)) ??
          (await handleMatchRequest(request, env));
        return game ?? handler.fetch(request);
      }
    );
  },
};
