import type { AppErrorCode, AppErrorData } from "@papergenerals/common";
import { ORPCError } from "@orpc/server";

type Status = ConstructorParameters<typeof ORPCError>[0];

/**
 * A user-facing error: `data.code` is what the web app translates (see
 * @papergenerals/common errors.ts); `message` is the Chinese fallback.
 */
export function appError(
  status: Status,
  code: AppErrorCode,
  message: string,
  extra: Omit<AppErrorData, "code"> = {}
) {
  return new ORPCError(status, {
    message,
    data: { code, ...extra } satisfies AppErrorData,
  });
}
