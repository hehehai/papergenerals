/**
 * Stand-ins for browser APIs the boards and lazy sections take for granted
 * (IntersectionObserver, ResizeObserver), for browsers and renderers that
 * lack them. Without one, `new IntersectionObserver(…)` throws inside a
 * component, the whole page becomes the router's error page — and a page
 * Google renders that way loses its text (docs/SEO.md「错误页和状态码」).
 *
 * The stand-ins are simple: everything observed counts as visible, and a
 * size is reported once when observed and again on window resize.
 * Installed once on the client (src/router.tsx); real APIs are never
 * replaced.
 */
type Callback = (entries: unknown[], observer: unknown) => void;

function entry(target: Element) {
  const rect = target.getBoundingClientRect();
  return {
    target,
    isIntersecting: true,
    intersectionRatio: 1,
    boundingClientRect: rect,
    intersectionRect: rect,
    rootBounds: null,
    time: Date.now(),
    contentRect: rect,
  };
}

class VisibleObserver {
  readonly root = null;
  readonly rootMargin = "0px";
  readonly thresholds = [0];
  private readonly targets = new Set<Element>();
  private readonly callback: Callback;
  constructor(callback: Callback) {
    this.callback = callback;
  }
  observe(target: Element) {
    this.targets.add(target);
    setTimeout(() => {
      if (this.targets.has(target)) this.callback([entry(target)], this);
    }, 0);
  }
  unobserve(target: Element) {
    this.targets.delete(target);
  }
  disconnect() {
    this.targets.clear();
  }
  takeRecords() {
    return [];
  }
}

class SizeObserver {
  private readonly targets = new Set<Element>();
  private readonly callback: Callback;
  private readonly onResize = () => {
    if (this.targets.size) this.callback([...this.targets].map(entry), this);
  };
  constructor(callback: Callback) {
    this.callback = callback;
  }
  observe(target: Element) {
    if (!this.targets.size) window.addEventListener("resize", this.onResize);
    this.targets.add(target);
    setTimeout(() => {
      if (this.targets.has(target)) this.callback([entry(target)], this);
    }, 0);
  }
  unobserve(target: Element) {
    this.targets.delete(target);
    if (!this.targets.size) window.removeEventListener("resize", this.onResize);
  }
  disconnect() {
    this.targets.clear();
    window.removeEventListener("resize", this.onResize);
  }
}

export function installBrowserFallbacks(
  w: Record<string, unknown> = globalThis as unknown as Record<string, unknown>
): string[] {
  const added: string[] = [];
  const add = (name: string, value: unknown) => {
    // Never let a stand-in break the page (a read-only property throws).
    try {
      Object.defineProperty(w, name, {
        value,
        configurable: true,
        writable: true,
      });
      if (w[name] === value) added.push(name);
    } catch {
      // left without it
    }
  };
  if (typeof w.IntersectionObserver !== "function")
    add("IntersectionObserver", VisibleObserver);
  if (typeof w.ResizeObserver !== "function")
    add("ResizeObserver", SizeObserver);
  return added;
}
