import {
  type ErrorComponentProps,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Cloud, DoodleButton, Grass, StickyNote } from "@/components/doodle";
import { PieceCharacter } from "@/components/features/game/common/piece-character";
import Loader from "@/components/shared/loader";
import { isChunkLoadError, reloadForStaleBuild } from "@/lib/stale-build";

/**
 * The words are here, not in a dictionary: dictionaries load on demand
 * (intlayer importMode "dynamic"), and this page must render even when the
 * page's own files failed to load (it is in the main bundle).
 */
const WORDS = {
  en: {
    title: "Oops, the page tripped over",
    body: "This page didn’t load properly. Try again — your games and settings are safe.",
    note: "Ouch!",
    retry: "Try again",
    home: "Back to home",
    piece: "A dizzy soldier",
  },
  zh: {
    title: "哎呀，这一页没摆好", // i18n-keep: must render without its dictionary (see above)
    body: "这个页面没能加载出来。再试一次吧——你的棋局和设置都还在。", // i18n-keep: same
    note: "不好！", // i18n-keep: same
    retry: "再试一次", // i18n-keep: same
    home: "回首页", // i18n-keep: same
    piece: "迷糊的小兵", // i18n-keep: same
  },
} as const;

const zhPath = (p: string) =>
  p === "/zh" || p.startsWith("/zh/") || p.startsWith("/panel");

/**
 * The router's error page (`defaultErrorComponent`, src/router.tsx): instead
 * of TanStack's English «Something went wrong!», which Google once indexed
 * as the home page's text. No robots meta here: when it showed in the
 * browser (an error while Google rendered a good page) it made that page
 * noindex. A server-side failure answers 500 + X-Robots-Tag: noindex
 * (src/server.ts), which is enough. A page from an earlier build whose
 * chunks are gone reloads once instead (src/lib/stale-build.ts). See
 * docs/SEO.md「错误页和状态码」.
 */
export function ErrorPage({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const w = WORDS[zhPath(pathname) ? "zh" : "en"];
  const stale = isChunkLoadError(error);
  // A stale build reloads (once): show the loader meanwhile, not the error.
  const [reloading, setReloading] = useState(stale);

  useEffect(() => {
    if (stale && !reloadForStaleBuild()) setReloading(false);
  }, [stale]);

  useEffect(() => {
    if (!stale) console.error(error);
  }, [error, stale]);

  if (reloading) return <Loader />;

  const retry = () => {
    if (stale) {
      window.location.reload();
      return;
    }
    reset();
    void router.invalidate();
  };

  return (
    <div
      className="relative flex min-h-[70svh] w-full flex-col items-center justify-center overflow-hidden px-4 py-16 text-center"
      role="alert"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Cloud className="absolute top-10 left-[8%] w-24 sm:w-32" />
        <Cloud className="absolute top-24 right-[10%] hidden w-20 sm:block" />
      </div>

      <div className="relative mx-auto flex w-fit items-end">
        <PieceCharacter
          className="rotate-12"
          label={w.piece}
          side="b"
          size={140}
          type="P"
        />
        <StickyNote
          aria-hidden="true"
          className="absolute -right-20 bottom-8 px-3 py-1 text-lg"
          rotate={-6}
          tape={false}
          tone="yellow"
        >
          {w.note}
        </StickyNote>
      </div>
      <div aria-hidden="true" className="-mt-3 flex justify-center gap-1">
        <Grass className="w-10" />
        <Grass className="w-8" />
      </div>

      <h1 className="mt-6 text-balance font-brush text-4xl sm:text-5xl">
        {w.title}
      </h1>
      <p className="mt-3 max-w-md text-pretty font-hand text-2xl text-pencil">
        {w.body}
      </p>
      {import.meta.env.DEV && error instanceof Error && (
        <pre className="mt-4 max-w-full overflow-auto text-left text-red-700 text-xs">
          {error.stack ?? error.message}
        </pre>
      )}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <DoodleButton onClick={retry} size="lg" tone="red">
          {w.retry}
        </DoodleButton>
        {/* A full load: the router itself may be what failed. */}
        <DoodleButton
          render={
            <a aria-label={w.home} href={zhPath(pathname) ? "/zh" : "/"} />
          }
          size="lg"
        >
          {w.home}
        </DoodleButton>
      </div>
    </div>
  );
}
