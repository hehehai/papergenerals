import { type ComponentType, lazy, type LazyExoticComponent } from "react";

/**
 * `React.lazy` with a `preload()` (docs/性能.md §10): parts of a server-rendered
 * page whose code is not needed for the first screen.
 *
 * - First load: the part is not in the page's modulepreload list. During
 *   hydration React keeps the server's HTML of the part until its chunk has
 *   loaded (the chunk is requested when hydration reaches it), then hydrates
 *   it; a click on it meanwhile is replayed afterwards.
 * - Client-side navigation: call `preload()` from the route's loader (it also
 *   runs on hover, `defaultPreload: "intent"`) so the chunk loads with the
 *   page's own. Once loaded, the component renders synchronously (the
 *   factory returns an already-resolved thenable), so the Suspense fallback
 *   never flashes.
 * - Server: `preload()` in the loader makes the first render synchronous too
 *   (no fallback in the streamed shell).
 */
export function lazyWithPreload<P extends object>(
  load: () => Promise<ComponentType<P>>
): LazyExoticComponent<ComponentType<P>> & { preload: () => Promise<void> } {
  let loaded: ComponentType<P> | undefined;
  let pending: Promise<ComponentType<P>> | undefined;
  const get = () => {
    pending ??= load().then(
      (c) => (loaded = c),
      (error: unknown) => {
        // (offline / a new deploy: the next render or preload tries again)
        pending = undefined;
        throw error;
      }
    );
    return pending;
  };
  const Component = lazy(() => {
    const ready = loaded;
    if (ready)
      // A thenable that calls back right away: React.lazy reads the result
      // in the same render instead of suspending for a microtask.
      return {
        // oxlint-disable-next-line unicorn/no-thenable
        then: (resolve: (m: { default: ComponentType<P> }) => void) =>
          resolve({ default: ready }),
      } as unknown as Promise<{ default: ComponentType<P> }>;
    return get().then((c) => ({ default: c }));
  });
  return Object.assign(Component, {
    preload: () =>
      get().then(
        () => undefined,
        () => undefined
      ),
  });
}
