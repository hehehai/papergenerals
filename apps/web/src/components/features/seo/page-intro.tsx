/**
 * Pending components of the pages that render on the client only
 * (`ssr: false`: 人机对战, 棋子工坊, the lessons). The server sends them in
 * place of the page: the usual pencil loader fills the first screen, and
 * below it a heading and a short, true summary of the page — so the HTML
 * has real content for crawlers that don't run JavaScript (search engines,
 * AI assistants). The page replaces it as soon as its code has loaded.
 *
 * The summary is a server-only island: its HTML is built on the server
 * (page-intro-html.ts, behind `import.meta.env.SSR`) and the browser keeps
 * it as is while hydrating (`dangerouslySetInnerHTML` is not compared), so
 * it costs the browser no code, no dictionary and no request.
 */
import { useParams } from "@tanstack/react-router";
import { useLocale } from "react-intlayer";
import Loader from "@/components/shared/loader";
import { toLocale } from "@/lib/i18n";
import { type IntroKind, introHtml } from "./page-intro-html";

function IntroShell({ kind }: { kind: IntroKind }) {
  const locale = toLocale(useLocale().locale);
  return (
    <div className="w-full" data-testid="page-intro">
      <div className="flex min-h-[calc(100svh-4rem)] w-full items-center justify-center">
        <Loader />
      </div>
      <section
        className="mx-auto max-w-3xl px-4 pb-16"
        // Server: the summary. Browser: the server's HTML stays (hydration
        // doesn't compare innerHTML) until the page replaces this.
        dangerouslySetInnerHTML={{
          __html: import.meta.env.SSR ? introHtml(kind, locale) : "",
        }}
        suppressHydrationWarning
      />
    </div>
  );
}

/** /ai */
export function AiIntro() {
  return <IntroShell kind="ai" />;
}

/** /workshop */
export function WorkshopIntro() {
  return <IntroShell kind="workshop" />;
}

/** /learn/xiangqi, /learn/chess, /learn/shogi */
export function LessonIntro() {
  const { variant } = useParams({ strict: false }) as { variant?: string };
  // An unknown game (answered with 404): just the loader, no course summary.
  if (variant !== "xiangqi" && variant !== "chess" && variant !== "shogi")
    return (
      <div className="flex min-h-[calc(100svh-4rem)] w-full items-center justify-center">
        <Loader />
      </div>
    );
  return <IntroShell kind={variant} />;
}
