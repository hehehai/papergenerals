import { runWithRuntimeEnv } from "@papergenerals/common/runtime-env";
import handler from "@tanstack/react-start/server-entry";
import { handleLiveGamesRequest, liveListDeps } from "./game-server/live-list";
import { handleMediaRequest } from "./game-server/media";
import { handleRoomRequest } from "./game-server/router";
import { CSP_NONCE_HEADER } from "./lib/csp-nonce";
import { logMeter, meterEnv, meterOn } from "./server/cost-meter";
import { isJunkPath, junkNotFound } from "./server/junk-paths";
import {
  routeLocale,
  withLocaleHeaders,
  withUnknownLessonStatus,
} from "./locale-routing";
import {
  handleCspReport,
  newNonce,
  withSecurityHeaders,
} from "./server/security-headers";

export { GameRoom } from "./game-server/game-room";
export { PlayerRooms } from "./game-server/player-rooms";

/** Pages and the API (TanStack Start): language first, then a CSP nonce. */
async function render(request: Request) {
  // Pages: pick the language (prefix / cookie / browser) first.
  const locale = routeLocale(request);
  if (locale.kind === "response") return { response: locale.response };
  const nonce = newNonce();
  const headers = new Headers(locale.request.headers);
  headers.set(CSP_NONCE_HEADER, nonce);
  const response = withUnknownLessonStatus(
    withLocaleHeaders(
      await handler.fetch(new Request(locale.request, { headers })),
      locale.headers
    ),
    new URL(request.url).pathname
  );
  return { response, nonce };
}

export default {
  async fetch(request: Request, workerEnv: Env, ctx?: ExecutionContext) {
    // Local cost measurement only (PG_METER=1 in .dev.vars, never in production).
    const metered = meterOn(workerEnv) ? meterEnv(workerEnv) : null;
    const env = metered?.env ?? workerEnv;
    const response = await runWithRuntimeEnv(
      env as unknown as Record<string, unknown>,
      async () => {
        const url = new URL(request.url);
        const early =
          (await handleRoomRequest(request, env)) ??
          (await handleLiveGamesRequest(request, liveListDeps(env, ctx))) ??
          (await handleMediaRequest(request, env)) ??
          (await handleCspReport(request, env));
        if (early) return withSecurityHeaders(early, url);
        // Scanners and missing built files: a plain 404, no page rendering.
        if (
          !import.meta.env.DEV &&
          !url.pathname.startsWith("/api/") &&
          isJunkPath(url.pathname)
        )
          return withSecurityHeaders(junkNotFound(), url);
        const { response, nonce } = await render(request);
        // Security headers on everything (src/server/security-headers.ts);
        // no CSP in `vite dev` (its injected inline scripts carry no nonce).
        return withSecurityHeaders(
          response,
          url,
          import.meta.env.DEV ? undefined : nonce
        );
      }
    );
    if (metered) logMeter(request, response.status, metered.tally);
    return response;
  },
};
