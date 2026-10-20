/**
 * zod v4 compiles object parsers with `new Function` when it can, and finds
 * out by trying one: under our CSP (no 'unsafe-eval') that probe is
 * reported as a violation on every page that parses with zod. Its
 * "jitless" mode skips both (parsing is just as correct; the speed-up only
 * matters for big batches). Set through the global zod reads its config
 * from, so this module doesn't import zod (pages that don't use it don't
 * load it, docs/架构.md §3). Imported first by router.tsx.
 */
const g = globalThis as { __zod_globalConfig?: { jitless?: boolean } };
g.__zod_globalConfig ??= {};
g.__zod_globalConfig.jitless = true;

export {};
