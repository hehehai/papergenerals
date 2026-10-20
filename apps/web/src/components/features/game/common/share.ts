import { useEffect, useState } from "react";

/**
 * Absolute link of a room (the game routes render on the client only) — the
 * invite link. Deliberately without a language prefix: the friend who opens
 * it gets their own language (cookie / browser), see src/locale-routing.ts.
 * `watch`: the 观战链接 (`?watch=1`, never takes a seat).
 */
export function useRoomLink(code: string, watch = false) {
  const path = `/r/${code}${watch ? "?watch=1" : ""}`;
  return typeof location === "undefined" ? path : `${location.origin}${path}`;
}

export function isWeChat() {
  return (
    typeof navigator !== "undefined" &&
    /MicroMessenger/i.test(navigator.userAgent)
  );
}

export const canWebShare = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers / insecure contexts: fall back to a hidden textarea.
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/**
 * System share sheet when available, otherwise copy 「text url」.
 * Returns what happened (null = the user cancelled the share sheet).
 */
export async function shareOrCopy({
  title,
  text,
  url,
}: {
  title: string;
  text: string;
  url: string;
}): Promise<"shared" | "copied" | "failed" | null> {
  if (canWebShare()) {
    try {
      await navigator.share({ title, text, url });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError")
        return null;
    }
  }
  return (await copyText(`${text} ${url}`)) ? "copied" : "failed";
}

/** 「已复制 ✓」 flag that resets itself. */
export function useFlag(ms = 1600) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => setOn(false), ms);
    return () => clearTimeout(t);
  }, [on, ms]);
  return [on, () => setOn(true)] as const;
}
