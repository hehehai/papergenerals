/**
 * Keeps an error inside one widget (a live board, the home demo) from
 * taking the whole page down: without it, any error while it renders
 * reaches the router's error page, which replaces the page's text — and a
 * page Google renders that way is indexed without it (docs/SEO.md
 * 「错误页和状态码」). The widget shows `fallback` instead (the diagram the
 * server drew, or nothing).
 *
 * A chunk that failed to load (an earlier deploy) reloads the page once,
 * as the router's error page does (lib/stale-build.ts).
 */
import { Component, type ErrorInfo, type ReactNode } from "react";
import { isChunkLoadError, reloadForStaleBuild } from "@/lib/stale-build";

export class WidgetBoundary extends Component<
  { fallback: ReactNode; name: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    if (isChunkLoadError(error) && reloadForStaleBuild()) return;
    console.error(`${this.props.name} failed`, error, info.componentStack);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
