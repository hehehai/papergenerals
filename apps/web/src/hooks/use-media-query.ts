import { useEffect, useState } from "react";

/**
 * `matchMedia` as state. Returns `fallback` on the server and during the first
 * client render (no hydration mismatch), then the real value.
 */
export function useMediaQuery(query: string, fallback = false) {
  const [matches, setMatches] = useState(fallback);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}
