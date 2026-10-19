import { isVariant, type Variant } from "@papergenerals/game";
import { createFileRoute } from "@tanstack/react-router";
import { getIntlayer } from "intlayer";
import { LessonPage } from "@/components/features/learn/lesson-view";
import { toLocale } from "@/lib/i18n";
import { createPageMeta } from "@/lib/seo";

/**
 * 新手教程 of one game: `/learn/xiangqi?step=horse`, `/learn/chess?step=castling`. The step in the address
 * is the one on screen (shareable, survives a refresh); without it the
 * page opens the step last visited (progress in localStorage).
 */
export const Route = createFileRoute("/{-$locale}/(app)/learn/$variant")({
  // ssr: false skips loaders on the server, so the meta dictionary is read
  // statically (both languages in this route's chunk, a few lines).
  head: ({ params }) => {
    const c = getIntlayer("learn-page", toLocale(params.locale));
    const page = params.variant === "chess" ? c.chess : c.xiangqi;
    return createPageMeta({
      locale: params.locale,
      title: String(page.title),
      description: String(page.description),
      url: `/learn/${params.variant}`,
    });
  },
  validateSearch: (s: Record<string, unknown>): { step?: string } =>
    typeof s.step === "string" && /^[a-z0-9-]{1,40}$/.test(s.step)
      ? { step: s.step }
      : {},
  ssr: false,
  component: LessonRoute,
});

function LessonRoute() {
  const { variant } = Route.useParams();
  const { step } = Route.useSearch();
  return (
    <LessonPage
      step={step}
      variant={(isVariant(variant) ? variant : "xiangqi") as Variant}
      known={isVariant(variant)}
    />
  );
}
