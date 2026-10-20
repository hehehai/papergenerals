/**
 * 「安装到桌面 / 添加到主屏幕」: whether this browser can install the site
 * and how.
 *
 *   prompt       Chrome / Edge / Android: the browser's install dialog
 *                (`beforeinstallprompt`, caught by a tiny inline script in
 *                the page head before the app loads — see INSTALL_CAPTURE)
 *   ios          Safari on iPhone / iPad: no dialog; we show 「分享 → 添加到主屏幕」
 *   installed    already running as the installed app
 *   unsupported  anything else (Firefox desktop, Safari on a Mac…): hidden
 */

export type InstallMode = "prompt" | "ios" | "installed" | "unsupported";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    /** Set by INSTALL_CAPTURE when Chrome offers installing. */
    __pgInstall?: InstallPromptEvent | null;
  }
}

/**
 * Inline in <head>: keeps Chrome's install offer (it comes once per page
 * load, often before the app has hydrated) and hides the browser's own
 * mini-infobar — our buttons offer it instead.
 */
export const INSTALL_CAPTURE =
  "addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__pgInstall=e;dispatchEvent(new Event('pg-install'))});addEventListener('appinstalled',function(){window.__pgInstall=null;dispatchEvent(new Event('pg-install'))})";

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia?.("(display-mode: standalone)").matches ||
    window.matchMedia?.("(display-mode: window-controls-overlay)").matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

/** iPhone / iPad (iPadOS reports a Mac with a touch screen). */
export function isIos(ua: string, platform: string, touchPoints: number) {
  return (
    /iP(hone|ad|od)/.test(ua) || (platform === "MacIntel" && touchPoints > 1)
  );
}

let installedNow = false;

export function installMode(): InstallMode {
  if (typeof window === "undefined") return "unsupported";
  if (installedNow || isStandalone()) return "installed";
  if (window.__pgInstall) return "prompt";
  if (isIos(navigator.userAgent, navigator.platform, navigator.maxTouchPoints))
    return "ios";
  return "unsupported";
}

export function subscribeInstall(listener: () => void): () => void {
  const onInstalled = () => {
    installedNow = true;
    listener();
  };
  window.addEventListener("pg-install", listener);
  window.addEventListener("appinstalled", onInstalled);
  const standalone = window.matchMedia?.("(display-mode: standalone)");
  standalone?.addEventListener?.("change", listener);
  return () => {
    window.removeEventListener("pg-install", listener);
    window.removeEventListener("appinstalled", onInstalled);
    standalone?.removeEventListener?.("change", listener);
  };
}

/** Show Chrome's install dialog. */
export async function promptInstall(): Promise<
  "accepted" | "dismissed" | "unavailable"
> {
  const event = window.__pgInstall;
  if (!event) return "unavailable";
  // The event can be used once.
  window.__pgInstall = null;
  window.dispatchEvent(new Event("pg-install"));
  try {
    await event.prompt();
    const { outcome } = await event.userChoice;
    if (outcome === "accepted") installedNow = true;
    return outcome;
  } catch {
    return "unavailable";
  }
}
