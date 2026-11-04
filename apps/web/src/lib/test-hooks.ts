/**
 * Browser checks and performance scripts reach into the board through small
 * `window.__pg*` hooks. They are always on in dev; a production build turns
 * them on only when the page was opened with `window.__PG_TEST__ = true` set
 * before its scripts ran (Playwright's addInitScript, see scripts/perf).
 *
 * The hooks: `__pg` (人机 / room: click, state, scene, engine),
 * `__pgLesson` (lessons: scene, …), `__pgHomeDemo` (the home page's demo
 * board), `__pgPreview` (the workshop's 3D preview), `__pgPwa` (the update
 * prompt's state, the build version), `__pgQuality` (画质 and the board kind),
 * `__pgIslands` (the content pages' boards by diagram id: click, state).
 */
function testHooks(): boolean {
  if (import.meta.env.DEV) return true;
  return (
    typeof window !== "undefined" &&
    (window as unknown as { __PG_TEST__?: boolean }).__PG_TEST__ === true
  );
}

export type TestHookName =
  | "__pg"
  | "__pgLesson"
  | "__pgHomeDemo"
  | "__pgPreview"
  | "__pgPwa"
  | "__pgQuality"
  | "__pgIslands";

/** Put `value` on `window[name]` when test hooks are on. */
export function exposeTestHook(name: TestHookName, value: unknown): void {
  if (!testHooks()) return;
  (window as unknown as Record<string, unknown>)[name] = value;
}
