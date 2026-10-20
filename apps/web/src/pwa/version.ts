/**
 * This build's version, injected at build time (vite.config.ts → define,
 * from plugins/version.ts): `<git short hash> · <commit date>`, "dev" in
 * development. Shown on the about page.
 */
declare const __APP_VERSION__: string;

export const APP_VERSION: string =
  typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "dev";
