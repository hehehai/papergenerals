import type { AnyRouter } from "@tanstack/react-router";

/** Only a fresh, foreground, top-level home visit. No query or secondary routes. */
export function isHomePerf() {
  return (
    typeof window !== "undefined" &&
    window.location.hash === "#pg-perf" &&
    window === window.top &&
    document.visibilityState === "visible" &&
    !window.location.search &&
    /^\/(?:(?:zh|ja)\/?)?$/.test(window.location.pathname)
  );
}

/** Arm once at hydration, not on an SPA visit with an unrelated time origin. */
export function armHomePerf(router: AnyRouter) {
  if (!isHomePerf()) return;
  const session = new AbortController();
  const { signal } = session;
  const stop = () => session.abort();
  const unsubscribe = router.subscribe("onBeforeNavigate", stop);
  signal.addEventListener("abort", unsubscribe, { once: true });
  document.addEventListener("visibilitychange", stop, { signal });
  window.addEventListener("pagehide", stop, { signal });
  window.addEventListener("hashchange", stop, { signal });

  const load = () => {
    if (signal.aborted || !isHomePerf()) return;
    void import("./home-perf")
      .then(({ startHomePerf }) => {
        if (!signal.aborted && isHomePerf()) startHomePerf(session);
      })
      .catch(stop); // A missing diagnostic chunk must never take down the page.
  };
  const idle = () => {
    if (window.requestIdleCallback)
      window.requestIdleCallback(load, { timeout: 2000 });
    else window.setTimeout(load, 500);
  };
  if (document.readyState === "complete") idle();
  else window.addEventListener("load", idle, { once: true, signal });
  return stop;
}
