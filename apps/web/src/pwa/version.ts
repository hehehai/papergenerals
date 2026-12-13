/**
 * Read this document's build once, even if a newer worker takes over the tab.
 * Inlining the label in the client entry would rehash its import graph on
 * every deploy, even when none of the JS changed.
 */
declare const __APP_VERSION__: string;

export const APP_VERSION: string = import.meta.env.SSR
  ? typeof __APP_VERSION__ === "string"
    ? __APP_VERSION__
    : "dev"
  : (document.documentElement.dataset.pgVersion ?? "dev");
