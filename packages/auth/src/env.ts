import { site } from "@papergenerals/common";
import { getEnvValue, isDevelopment } from "@papergenerals/common/runtime-env";

export function getAppBaseUrl() {
  const configuredUrl = getEnvValue("BETTER_AUTH_URL");
  if (configuredUrl) {
    return configuredUrl;
  }

  const corsOrigin = getEnvValue("CORS_ORIGIN");
  if (corsOrigin) {
    return corsOrigin;
  }

  if (isDevelopment()) {
    return "http://localhost:3020";
  }

  return site.url;
}
