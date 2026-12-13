/**
 * The frame of a content page (rules, checkmates, famous games:
 * docs/内容页开发.md): breadcrumbs, the title, a lead, who wrote it and
 * when it last changed, an optional table of contents, then the sections.
 * Server-rendered in full; the Article and BreadcrumbList structured data
 * are rendered with it (same words as the page).
 */
import { site } from "@papergenerals/common";
import { type ReactNode, useEffect } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { Underline } from "@/components/doodle";
import {
  LocalizedLink,
  type LocalizedTo,
} from "@/components/i18n/localized-link";
import { JsonLd } from "@/components/shared/json-ld";
import { LastUpdated } from "@/components/shared/last-updated";
import { figureSrc } from "@/content/types";
import { absoluteUrl, toLocale } from "@/lib/i18n";
import { articleSchema, breadcrumbSchema } from "@/lib/json-ld";
import { SEO_PAGES } from "@/lib/seo-pages";
import { warmArticle } from "@/pwa/register";
import { figureVariant } from "./content-figure";
import { LINK_CLASS, Rich } from "./rich-text";
import { H3, LEAD, META, PROSE_SM } from "./typography";

export type Byline =
  | "rules"
  | "stockfish"
  | "pikafish"
  | "pikafishOnly"
  | "engines"
  | "tablebase"
  | "puzzles"
  | "research"
  | "history"
  | "historyStockfish"
  | "playersXiangqi"
  | "plain";

export interface Crumb {
  name: string;
  path: LocalizedTo;
}

type Text = { value: string };

/** Header shared by the learning articles. Further ancestors follow Home → Learn. */
export function learnArticle(
  ui: { crumbs: { home: Text; learn: Text } },
  words: { meta: { description: Text }; title: Text; lead: Text },
  ...parents: Crumb[]
) {
  const crumbs: Crumb[] = [
    { name: ui.crumbs.home.value, path: "/" },
    { name: ui.crumbs.learn.value, path: "/learn" },
    ...parents,
  ];
  return {
    crumbs,
    description: words.meta.description.value,
    title: words.title.value,
    lead: <Rich text={words.lead.value} />,
  };
}

export function ArticleLayout({
  path,
  crumbs,
  title,
  description,
  lead,
  figures,
  images = [],
  about,
  toc,
  kind = "article",
  byline = "rules",
  titleClassName = "",
  children,
}: {
  /** The page's path without the language (`/rules/xiangqi`). */
  path: string;
  /** The pages above this one (home first). */
  crumbs: Crumb[];
  title: string;
  /** The meta description (structured data). */
  description: string;
  lead: ReactNode;
  /** Diagram ids shown on the page (structured data `image`). */
  figures: string[];
  /** Other pictures on the page (site paths: previews, screenshots). */
  images?: string[];
  about?: Record<string, unknown>[];
  /** Sections to list at the top: anchor id → heading. */
  toc?: { id: string; label: string }[];
  /**
   * "article" carries the Article structured data; "collection" (the
   * printables) and "page" (每日一题) only the breadcrumbs — the page adds
   * its CollectionPage / LearningResource.
   */
  kind?: "article" | "collection" | "page";
  /**
   * How the chess on the page was checked (content-ui `bylines`): "rules"
   * legality only; "stockfish" / "pikafish" / "engines" good and bad moves
   * too; "tablebase" move counts; "puzzles" every puzzle; "research" the
   * studies cited (against their abstracts) and the puzzles; "plain" the
   * author only (pages without positions). Only what was really done.
   */
  byline?: Byline;
  /** Extra classes of the H1 (line breaking of a long title). */
  titleClassName?: string;
  children: ReactNode;
}) {
  const c = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const page = SEO_PAGES.find((p) => p.path === path);
  useEffect(() => {
    if (page?.article) warmArticle();
  }, [page, locale]);
  const pictures = [
    ...figures.map((id) => figureSrc(id, figureVariant(id), locale)),
    ...images,
  ].map((src) => absoluteUrl(src, "en"));
  return (
    <article className="relative px-4 pt-8 pb-20 sm:px-8">
      <JsonLd
        data={[
          ...(kind === "article"
            ? [
                articleSchema(locale, path, {
                  headline: title,
                  description,
                  images: pictures,
                  published: page?.article?.published ?? page?.lastmod ?? "",
                  modified: page?.lastmod ?? "",
                  about,
                  sections: toc?.map((t) => t.label),
                }),
              ]
            : []),
          breadcrumbSchema(locale, [...crumbs, { name: title, path }]),
        ]}
      />
      <div className="relative content-column">
        <nav
          aria-label="Breadcrumb"
          className="font-read text-[0.95rem] md:text-base"
        >
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-pencil">
            {crumbs.map((crumb) => (
              <li className="flex items-center gap-2" key={crumb.path}>
                <LocalizedLink
                  className="dd-focus underline decoration-dashed underline-offset-4 hover:text-crayon-red"
                  to={crumb.path}
                >
                  {crumb.name}
                </LocalizedLink>
                <span aria-hidden="true">›</span>
              </li>
            ))}
            <li aria-current="page" className="text-ink-soft">
              {title}
            </li>
          </ol>
        </nav>
        <h1
          className={`mt-4 font-brush text-[clamp(2.6rem,10vw,4.5rem)] leading-[1.1] ${titleClassName}`}
        >
          <Underline color="#e0572e" seed={`article-${path}`}>
            {title}
          </Underline>
        </h1>
        <div className={`mt-5 ${LEAD}`}>{lead}</div>
        <div
          className={`mt-4 flex flex-col gap-y-1 lg:flex-row lg:flex-wrap lg:items-center lg:gap-x-3 ${META}`}
        >
          <span>
            {(byline === "plain" ? c.bylinePlain : c.bylines[byline])({
              name: (
                <LocalizedLink
                  className={LINK_CLASS}
                  hash="maker"
                  rel="author"
                  to="/about"
                >
                  {site.maker.name}
                </LocalizedLink>
              ),
            })}
          </span>
          {/* Narrow screens: byline and date on their own lines, no dot
              (a wrapped line must not start with "·"). */}
          <span aria-hidden="true" className="hidden lg:inline">
            ·
          </span>
          <LastUpdated path={path} />
        </div>
        {toc && toc.length > 0 && (
          <nav
            aria-labelledby="article-toc"
            className="mt-8 rounded-sm border-[1.5px] border-[rgb(47_43_58/0.25)] border-dashed px-5 py-4"
          >
            <p className={H3} id="article-toc">
              {c.toc}
            </p>
            <ol
              className={`mt-2 grid list-decimal gap-x-8 gap-y-1.5 pl-6 sm:grid-cols-2 ${PROSE_SM}`}
            >
              {toc.map((t) => (
                <li key={t.id}>
                  <a
                    className="dd-focus hover:text-crayon-red"
                    href={`#${t.id}`}
                  >
                    {t.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}
        {children}
      </div>
    </article>
  );
}

/** A section of an article: an anchored `h2` and its content. */
export function ArticleSection({
  id,
  heading,
  children,
}: {
  id: string;
  heading: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="mt-14 scroll-mt-20"
      id={id}
    >
      <h2
        className="font-brush text-[clamp(2rem,7vw,2.85rem)] text-ink leading-tight"
        id={`${id}-title`}
      >
        {heading}
      </h2>
      {children}
    </section>
  );
}

/** A boxed note (「纸上谈兵怎么判」, key facts). */
export function NoteBox({
  title,
  children,
  tone = "yellow",
}: {
  title: ReactNode;
  children: ReactNode;
  tone?: "yellow" | "blue";
}) {
  return (
    <aside
      className={`mt-8 rounded-sm border-[1.5px] border-dashed px-5 py-4 sm:px-6 sm:py-5 ${
        tone === "yellow"
          ? "border-[#d9a520] bg-[#fff6d6]"
          : "border-[#7c93c9] bg-[#eef3ff]"
      }`}
    >
      <p className="font-cute text-[1.3rem] text-ink md:text-[1.45rem]">
        {title}
      </p>
      <div className={PROSE_SM}>{children}</div>
    </aside>
  );
}
