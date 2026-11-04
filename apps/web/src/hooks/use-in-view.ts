import { type RefObject, useEffect, useState } from "react";

/**
 * Whether the element is within `margin` of the viewport now (`now`), and
 * whether it ever was (`seen`). Both false on the server; true right away
 * where there is no IntersectionObserver. For parts that should only live
 * while the reader is near them (a WebGL board on a long page).
 */
export function useInView(
  ref: RefObject<Element | null>,
  margin = "300px"
): { now: boolean; seen: boolean } {
  const [state, setState] = useState({ now: false, seen: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setState({ now: true, seen: true });
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const now = entries.some((e) => e.isIntersecting);
        setState((s) =>
          s.now === now && (s.seen || !now) ? s : { now, seen: s.seen || now }
        );
      },
      { rootMargin: margin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return state;
}
