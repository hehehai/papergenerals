import { useEffect, useState } from "react";

/**
 * False on the server and during start-up; true once the page has loaded
 * and the browser is idle (or after `timeout` ms of waiting for idle). For
 * things nobody needs in the first seconds — e.g. mounting lazy dialogs, so
 * their chunks don't compete with the page's own scripts, fonts and 3D board.
 */
export function useAfterLoad(timeout = 2000): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let idle = 0;
    let timer = 0;
    const go = () => {
      if (typeof window.requestIdleCallback === "function")
        idle = window.requestIdleCallback(() => setReady(true), { timeout });
      else timer = setTimeout(() => setReady(true), 200) as unknown as number;
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      if (idle) window.cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, [timeout]);
  return ready;
}
