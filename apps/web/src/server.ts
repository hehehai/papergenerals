import { runWithRuntimeEnv } from "@papergenerals/common/runtime-env";
import handler from "@tanstack/react-start/server-entry";
import { handleMediaRequest } from "./game-server/media";
import { handleRoomRequest } from "./game-server/router";

export { GameRoom } from "./game-server/game-room";

export default {
  async fetch(request: Request, env: Env) {
    return runWithRuntimeEnv(
      env as unknown as Record<string, unknown>,
      async () => {
        const room = await handleRoomRequest(request, env);
        if (room) return room;
        const media = await handleMediaRequest(request, env);
        return media ?? handler.fetch(request);
      }
    );
  },
};
