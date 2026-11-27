/**
 * Keeps an error inside one widget (a live board, the home demo, a lazy
 * piece of the page's chrome) from taking the whole page down: without it,
 * any error while it renders reaches the router's error page, which
 * replaces the page's text — and a page Google renders that way is indexed
 * without it (docs/SEO.md「错误页和状态码」). The widget shows `fallback`
 * instead (the diagram the server drew, the button it stands for, or
 * nothing).
 *
 * A chunk that failed to load (an earlier deploy) reloads the page once,
 * as the router's error page does (lib/stale-build.ts) — unless `reload` is
 * false: the widget is an extra (toasts, notices) and the page is fine
 * without it.
 */
import { Component, type ErrorInfo, type ReactNode, Suspense } from "react";
import { isChunkLoadError, reloadForStaleBuild } from "@/lib/stale-build";

export interface WidgetBoundaryProps {
  fallback: ReactNode;
  name: string;
  children: ReactNode;
  /** Reload once when its chunk is gone (default true). */
  reload?: boolean;
}

export class WidgetBoundary extends Component<
  WidgetBoundaryProps,
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (
      this.props.reload !== false &&
      isChunkLoadError(error) &&
      reloadForStaleBuild()
    )
      return;
    console.error(`${this.props.name} failed`, error, info.componentStack);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * A lazy (`React.lazy`) extra of the page: `fallback` while its chunk
 * loads and, if it fails (the chunk didn't load, it threw), for good. For
 * everything outside a page's own content — the root layout's toasts,
 * 偏好同步, PWA notices, the header's menus — so one of them failing can
 * never become the error page (tests: lazy-slots.test.ts).
 */
export function LazySlot({
  name,
  fallback = null,
  reload = false,
  children,
}: {
  name: string;
  fallback?: ReactNode;
  reload?: boolean;
  children: ReactNode;
}) {
  return (
    <WidgetBoundary fallback={fallback} name={name} reload={reload}>
      <Suspense fallback={fallback}>{children}</Suspense>
    </WidgetBoundary>
  );
}
