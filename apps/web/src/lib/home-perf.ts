/**
 * Local-only snapshot for a scripted foreground visit (scripts/perf/README.md).
 * Never persist, send or spread raw entries: they can contain URLs and nodes.
 */
import { getIntlayer } from "intlayer";
import { APP_VERSION } from "@/pwa/version";
import type { AppLocale } from "./i18n";

function ms(value?: number) {
  return value !== undefined && Number.isFinite(value) && value >= 0
    ? Math.round(value)
    : null;
}

/** The first complete submitted board, not a placeholder or a later variant. */
export function boardTiming(
  visible?: PerformanceEntry,
  ready?: PerformanceMark
) {
  const boardVisibleMs = ms(visible?.startTime);
  const { variant, kind, quality } = ready?.detail ?? {};
  const valid =
    visible &&
    ready &&
    ready.startTime >= visible.startTime &&
    (variant === "chess" || variant === "xiangqi" || variant === "shogi") &&
    ((kind === "2d" && quality === "2d") ||
      (kind === "3d" &&
        (quality === "high" || quality === "mid" || quality === "low")));
  return {
    boardVisibleMs,
    boardReadyMs: valid ? ms(ready.startTime) : null,
    variant: valid ? variant : null,
    kind: valid ? kind : null,
    quality: valid ? quality : null,
  };
}

interface Shift extends PerformanceEntry {
  hadRecentInput: boolean;
  value: number;
}

/** Largest CLS session window: gaps <1s, total span <5s. */
export function clsWindow() {
  let start = 0,
    last = 0,
    sum = 0,
    max = 0;
  return ({ startTime: time, value, hadRecentInput }: Shift) => {
    if (!hadRecentInput) {
      if (!sum || time - last >= 1000 || time - start >= 5000) {
        start = time;
        sum = 0;
      }
      last = time;
      sum += value;
      max = Math.max(max, sum);
    }
    return max;
  };
}

/**
 * Buffered Event Timing before registration may have a higher threshold.
 * Longest observed interaction event, NOT p98 INP. The independent trusted
 * input → rAF proxy works on Safari too, but does not include presentation.
 */
function observe(panel: HTMLElement, signal: AbortSignal) {
  let lcpMs: number | null = null;
  let cls: number | null = null;
  let interactionMaxMs: number | null = null;
  let rafMaxMs: number | null = null;
  const shift = clsWindow();
  const observers: PerformanceObserver[] = [];
  const read = (entries: PerformanceEntry[]) => {
    for (const entry of entries) {
      if (entry.entryType === "largest-contentful-paint")
        lcpMs = ms(entry.startTime);
      if (entry.entryType === "layout-shift") cls = shift(entry as Shift);
      if (entry.entryType === "event") {
        const event = entry as PerformanceEventTiming;
        if (event.interactionId > 0 && !panel.contains(event.target)) {
          interactionMaxMs = Math.max(interactionMaxMs ?? 0, event.duration);
        }
      }
    }
  };
  for (const type of ["largest-contentful-paint", "layout-shift", "event"]) {
    if (!window.PerformanceObserver?.supportedEntryTypes?.includes(type))
      continue;
    try {
      const observer = new PerformanceObserver((list) =>
        read(list.getEntries())
      );
      observer.observe({
        type,
        buffered: true,
        ...(type === "event" && { durationThreshold: 16 }),
      });
      observers.push(observer);
      if (type === "layout-shift") cls = 0;
    } catch {
      // Support and buffered delivery differ across engines. Leave unavailable metrics null.
    }
  }
  signal.addEventListener("abort", () => {
    for (const observer of observers) observer.disconnect();
  });

  const input = (event: Event) => {
    if (!event.isTrusted || panel.contains(event.target as Node)) return;
    const time = event.timeStamp;
    if (time <= 0 || time > performance.now()) return;
    requestAnimationFrame(() => {
      if (!signal.aborted)
        rafMaxMs = Math.max(rafMaxMs ?? 0, performance.now() - time);
    });
  };
  for (const type of ["pointerup", "keydown"]) {
    document.addEventListener(type, input, {
      capture: true,
      passive: true,
      signal,
    });
  }

  return () => {
    for (const observer of observers) read(observer.takeRecords());
    const nav = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    const mark = (name: string) =>
      performance.getEntriesByName(`pg:home-board-${name}`, "mark")[0] as
        | PerformanceMark
        | undefined;
    return {
      ttfbMs: ms(nav?.responseStart),
      fcpMs: ms(
        performance.getEntriesByName("first-contentful-paint", "paint")[0]
          ?.startTime
      ),
      lcpMs,
      cls: cls === null ? null : Number(cls.toFixed(4)),
      ...boardTiming(mark("visible"), mark("ready")),
      interactionMaxMs: ms(interactionMaxMs ?? undefined),
      rafMaxMs: ms(rafMaxMs ?? undefined),
    };
  };
}

/** Below the footer; no live rendering, overlays or automated clipboard access. */
export function startHomePerf(session: AbortController) {
  if (
    performance
      .getEntriesByType("visibility-state")
      .some((e) => e.name === "hidden")
  ) {
    session.abort();
    return;
  }
  const locale: AppLocale = location.pathname.startsWith("/zh")
    ? "zh"
    : location.pathname.startsWith("/ja")
      ? "ja"
      : "en";
  const words = getIntlayer("home-perf", locale);
  const panel = document.createElement("section");
  panel.id = "pg-perf-panel";
  panel.style.cssText =
    "padding:1rem 1rem max(1rem, env(safe-area-inset-bottom));text-align:center;font:16px system-ui";
  const button = (text: string) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = text;
    b.style.cssText = "cursor:pointer;padding:12px;text-decoration:underline";
    panel.appendChild(b);
    return b;
  };
  const measuring = new AbortController();
  session.signal.addEventListener("abort", () => {
    measuring.abort();
    panel.remove();
  });
  const snapshot = observe(panel, measuring.signal);
  const action = button(`PG Perf · ${words.finish}`);
  button(words.close).onclick = () => session.abort();
  action.onclick = () => {
    const report = {
      schema: 1,
      build:
        /^([0-9a-f]{7,12})(?: · \d{4}-\d{2}-\d{2})?$/.exec(APP_VERSION)?.[1] ??
        null,
      locale,
      ...snapshot(),
    };
    measuring.abort();
    const result = document.createElement("textarea");
    result.readOnly = true;
    result.rows = 18;
    result.style.cssText =
      "display:block;margin:auto;width:min(100%,32rem);font:16px monospace";
    result.setAttribute("aria-label", "PG Perf JSON");
    result.value = JSON.stringify(report, null, 2);
    panel.insertBefore(
      document.createTextNode(
        "null = N/A · interactionMaxMs ≠ INP · rafMaxMs ≈ input → rAF"
      ),
      action
    );
    panel.insertBefore(result, action);
    action.textContent = `${words.copy} JSON`;
    action.onclick = async () => {
      try {
        await navigator.clipboard.writeText(result.value);
        action.textContent = words.copied;
      } catch {
        result.focus();
        result.select();
        action.textContent = words.manual;
      }
    };
    result.scrollIntoView({ block: "nearest" });
  };
  document.body.appendChild(panel);
}
