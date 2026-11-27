/**
 * A client-side error must never cost a page its <head> or its text
 * (docs/SEO.md「错误页和状态码」, thread #68): Google renders pages with
 * JavaScript, sometimes without some of their chunks; when the root route
 * failed, the error page replaced the whole document — no canonical, no
 * title, the same few words on every page — and Google filed pages as
 * duplicates of each other.
 */
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

const src = (path: string) =>
  readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

/** The body of `function name(...) { ... }` (up to the next top-level function). */
function functionBody(code: string, name: string): string {
  const start = code.indexOf(`function ${name}(`);
  expect(start, `function ${name}`).toBeGreaterThanOrEqual(0);
  const next = code.indexOf("\nfunction ", start + 1);
  return code.slice(start, next === -1 ? undefined : next);
}

describe("the document survives a root-level error", () => {
  const root = src("routes/__root.tsx");

  it("draws <html>/<head> in the root shell, outside the error boundary", () => {
    expect(root).toMatch(/shellComponent:\s*RootShell/);
    const shell = functionBody(root, "RootShell");
    expect(shell).toMatch(/<html\b/);
    expect(shell).toMatch(/<HeadContent\s*\/>/);
    expect(shell).toMatch(/<Scripts\s*\/>/);
  });

  it("keeps the root component (inside the boundary) free of the document", () => {
    const doc = functionBody(root, "RootDocument");
    expect(doc).not.toMatch(/<html\b|<head\b|<body\b|<HeadContent|<Scripts/);
    expect(doc).toMatch(/<Outlet\s*\/>/);
  });
});

/**
 * Lazy extras outside a page's own content: each one in a LazySlot (an
 * error boundary + Suspense), never in a bare Suspense — a chunk that
 * doesn't load must leave its fallback, not the error page.
 */
describe("lazy extras of the layout can't take the page down", () => {
  const files = [
    "routes/__root.tsx",
    "components/features/common/prefs-sync.tsx",
    "components/features/pwa/pwa-layer.tsx",
    "components/features/pwa/lazy.tsx",
    "components/features/app/layout/site-header.tsx",
  ];
  for (const file of files)
    it(file, () => {
      const code = src(file);
      expect(code).not.toMatch(/<Suspense\b/);
      const lazies = [...code.matchAll(/const (\w+) = lazy\(/g)].map(
        (m) => m[1]
      );
      expect(lazies.length).toBeGreaterThan(0);
      for (const name of lazies) {
        // every place it is drawn sits inside a <LazySlot …> … </LazySlot>
        for (const use of code.matchAll(new RegExp(`<${name}\\b`, "g"))) {
          const before = code.slice(0, use.index);
          const opened = before.lastIndexOf("<LazySlot");
          const closed = before.lastIndexOf("</LazySlot>");
          expect(opened, `${name} in ${file}`).toBeGreaterThan(closed);
        }
      }
    });

  it("the root's other extras (confirm box, PWA, prefs sync) are in LazySlots too", () => {
    const doc = functionBody(src("routes/__root.tsx"), "RootDocument");
    for (const name of [
      "PageConfirmHost",
      "PwaLayer",
      "PrefsSync",
      "Toaster",
    ]) {
      const at = doc.indexOf(`<${name}`);
      expect(at, name).toBeGreaterThan(0);
      const before = doc.slice(0, at);
      expect(before.lastIndexOf("<LazySlot"), name).toBeGreaterThan(
        before.lastIndexOf("</LazySlot>")
      );
    }
  });
});

describe("WidgetBoundary", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.doUnmock("@/lib/stale-build");
    vi.resetModules();
  });

  async function load(reload: boolean) {
    const reloadForStaleBuild = vi.fn(() => reload);
    vi.doMock("@/lib/stale-build", async (orig) => ({
      ...(await orig<typeof import("@/lib/stale-build")>()),
      reloadForStaleBuild,
    }));
    const mod = await import("@/components/shared/widget-boundary");
    return { ...mod, reloadForStaleBuild };
  }

  const chunkError = new TypeError(
    "Failed to fetch dynamically imported module: https://papergenerals.com/assets/sonner-D-Ta9Kbu.js"
  );

  it("shows its fallback after an error instead of its children", async () => {
    const { WidgetBoundary } = await load(false);
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fallback = createElement("p", null, "diagram");
    const b = new WidgetBoundary({
      fallback,
      name: "t",
      children: createElement("p", null, "live"),
    });
    expect(WidgetBoundary.getDerivedStateFromError()).toEqual({ failed: true });
    b.state = { failed: true };
    expect(b.render()).toBe(fallback);
  });

  it("reloads once for a missing chunk by default", async () => {
    const { WidgetBoundary, reloadForStaleBuild } = await load(true);
    const b = new WidgetBoundary({ fallback: null, name: "t", children: null });
    b.componentDidCatch(chunkError, { componentStack: "" });
    expect(reloadForStaleBuild).toHaveBeenCalledOnce();
  });

  it("never reloads with reload={false} (an extra: toasts, notices, menus)", async () => {
    const { WidgetBoundary, reloadForStaleBuild } = await load(true);
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const b = new WidgetBoundary({
      fallback: null,
      name: "toaster",
      reload: false,
      children: null,
    });
    b.componentDidCatch(chunkError, { componentStack: "" });
    expect(reloadForStaleBuild).not.toHaveBeenCalled();
    expect(err).toHaveBeenCalled();
  });

  it("LazySlot: boundary (no reload) around Suspense, both with the fallback", async () => {
    const { LazySlot, WidgetBoundary } = await load(true);
    const fallback = createElement("button", null, "menu");
    const child = createElement("i");
    const el = LazySlot({ name: "menu", fallback, children: child });
    expect(el.type).toBe(WidgetBoundary);
    expect(el.props.reload).toBe(false);
    expect(el.props.fallback).toBe(fallback);
    const suspense = el.props.children;
    expect(suspense.props.fallback).toBe(fallback);
    expect(suspense.props.children).toBe(child);
  });
});
