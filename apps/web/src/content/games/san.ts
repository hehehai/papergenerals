/**
 * The moves of a PGN as written (SAN tokens), without the rules: the page
 * shows them as they are; tests prove they are what chess.js writes
 * (src/content/__tests__/content.test.ts), so pages need no chess.js.
 */
export function sanTokens(pgn: string): string[] {
  const body = pgn
    .replace(/^\s*\[[^\]]*\]\s*$/gm, "")
    .replace(/\{[^}]*\}/g, " ")
    .replace(/\([^)]*\)/g, " ");
  return body
    .split(/\s+/)
    .map((t) => t.replace(/^\d+\.(\.\.)?/, ""))
    .filter(
      (t) => t && !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(t) && !/^\$\d+$/.test(t)
    );
}
