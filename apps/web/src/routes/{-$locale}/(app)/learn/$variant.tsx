import { DEFAULT_VARIANT, isVariant } from "@papergenerals/game";
import { createFileRoute } from "@tanstack/react-router";
import { getIntlayer } from "intlayer";
import { LessonPage } from "@/components/features/learn/lesson-view";
import { LessonIntro } from "@/components/features/seo/page-intro";
import { toLocale } from "@/lib/i18n";
import { breadcrumbSchema, courseSchema, jsonLdScript } from "@/lib/json-ld";
import { createPageMeta, metaOf } from "@/lib/seo";

/**
 * 新手教程 of one game: `/learn/xiangqi?step=horse`, `/learn/chess?step=castling`. The step in the address
 * is the one on screen (shareable, survives a refresh); without it the
 * page opens the step last visited (progress in localStorage).
 */
export const Route = createFileRoute("/{-$locale}/(app)/learn/$variant")({
  // ssr: false skips loaders on the server, so the meta dictionary is read
  // statically (both languages in this route's chunk, a few lines).
  head: ({ params }) => {
    const locale = toLocale(params.locale);
    // `/learn/<anything else>`: the 404 status is set by the Worker
    // (src/locale-routing.ts withUnknownLessonStatus); the page is the 404's.
    if (!isVariant(params.variant))
      return createPageMeta({
        locale: params.locale,
        ...metaOf(getIntlayer("not-found-page", locale)),
        noIndex: true,
      });
    const variant = params.variant;
    const c = getIntlayer("learn-page", locale);
    const page =
      variant === "chess" ? c.chess : variant === "shogi" ? c.shogi : c.xiangqi;
    const path = `/learn/${variant}`;
    return {
      ...createPageMeta({
        locale: params.locale,
        title: String(page.title),
        description: String(page.description),
        og: "learn",
        ogAlt: String(c.meta.ogAlt),
        url: path,
      }),
      scripts: [
        jsonLdScript([
          courseSchema(variant, locale, {
            name: String(page.title),
            description: String(page.description),
          }),
          breadcrumbSchema(locale, [
            { name: String(c.crumbs.home), path: "/" },
            { name: String(c.crumbs.learn), path: "/learn" },
            { name: String(page.title), path },
          ]),
        ]),
      ],
    };
  },
  validateSearch: (s: Record<string, unknown>): { step?: string } =>
    typeof s.step === "string" && /^[a-z0-9-]{1,40}$/.test(s.step)
      ? { step: s.step }
      : {},
  ssr: false,
  // What the server sends: the loader + the course outline (crawlers).
  pendingComponent: LessonIntro,
  component: LessonRoute,
});

function LessonRoute() {
  const { variant } = Route.useParams();
  const { step } = Route.useSearch();
  return (
    <LessonPage
      step={step}
      variant={isVariant(variant) ? variant : DEFAULT_VARIANT}
      known={isVariant(variant)}
    />
  );
}
