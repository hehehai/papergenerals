/**
 * /printables 打印资料: every printable with its preview, what's in it and
 * A4 / Letter download links (sizes from printables.json), then printing
 * tips. CollectionPage + ItemList structured data. Server-rendered; the
 * files are made by scripts/printables.mjs (docs/内容页开发.md §9).
 */
import { useIntlayer, useLocale } from "react-intlayer";
import { JsonLd } from "@/components/shared/json-ld";
import {
  madeFile,
  PAPERS,
  type Printable,
  PRINTABLES,
  pdfPath,
  previewPath,
} from "@/content/printables";
import { plainText } from "@/content/markup";
import { toLocale } from "@/lib/i18n";
import { collectionPageSchema } from "@/lib/json-ld";
import { SEO_PAGES } from "@/lib/seo-pages";
import { ArticleLayout, ArticleSection } from "../content/article-layout";
import { Paragraphs, Rich } from "../content/rich-text";
import { H3, META, PROSE } from "../content/typography";

/** The printables shown in a language: certificates and cheat sheets in that language only. */
export function printablesFor(locale: "zh" | "en" | "ja") {
  const effective = locale === "zh" ? "zh" : "en";
  return PRINTABLES.filter((p) => !p.lang || p.lang === effective);
}

/** A printable's words: certificates share theirs across languages. */
export const wordsKey = (p: Printable) => (p.lang ? p.id.slice(0, -3) : p.id);

/**
 * Previews are drawn at 2 × their size (printables.json): shown a little
 * larger than that size in the wider reading column, still sharp.
 */
export const PREVIEW_ZOOM = 1.15;

const KIND_ORDER = [
  "play",
  "reference",
  "coloring",
  "template",
  "certificate",
] as const;

/** A4 / Letter links of one printable (also used by other pages). */
export function PrintableDownloads({ id }: { id: string }) {
  const c = useIntlayer("printables-page");
  const made = madeFile(id);
  if (!made) return null;
  return (
    <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 font-cute text-[1.0625rem] md:text-[1.125rem]">
      <span className="text-pencil">{c.download}</span>
      {PAPERS.map((paper) => (
        <a
          className="dd-focus inline-flex items-baseline gap-1.5 rounded-sm border-[1.5px] border-crayon-blue border-dashed px-3 py-1 text-crayon-blue hover:bg-[#eef3ff]"
          download
          href={pdfPath(id, paper)}
          key={paper}
          type="application/pdf"
        >
          {paper === "a4" ? c.a4 : c.letter}
          <span className={META}>
            {c.size({ kb: String(Math.round(made.bytes[paper] / 1024)) })}
          </span>
        </a>
      ))}
      <span className={META}>
        {made.pages === 1 ? c.onePage : c.pages({ n: String(made.pages) })}
      </span>
    </p>
  );
}

export function PrintablesPage() {
  const c = useIntlayer("printables-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const shown = printablesFor(locale);
  const words = (p: Printable) => c.items[wordsKey(p) as keyof typeof c.items];
  const groups = KIND_ORDER.map((kind) => ({
    kind,
    items: shown.filter((p) => p.kind === kind),
  }));
  const toc = [
    ...groups.map((g) => ({ id: g.kind, label: c.kinds[g.kind].value })),
    ...c.sections.map((s) => ({ id: String(s.id), label: s.heading.value })),
  ];
  const page = SEO_PAGES.find((p) => p.path === "/printables");
  return (
    <ArticleLayout
      byline="plain"
      crumbs={[{ name: ui.crumbs.home.value, path: "/" }]}
      description={c.meta.description.value}
      figures={[]}
      kind="collection"
      lead={<Rich text={c.lead.value} />}
      path="/printables"
      title={c.title.value}
      toc={toc}
    >
      <JsonLd
        data={collectionPageSchema(locale, "/printables", {
          name: c.title.value,
          description: c.meta.description.value,
          modified: page?.lastmod ?? "",
          items: shown.map((p) => ({
            name: words(p).name.value,
            description: plainText(words(p).text.value),
            file: pdfPath(p.id, "a4"),
            image: previewPath(p.id),
            language: p.lang,
          })),
        })}
      />
      {groups.map((g) => (
        <ArticleSection heading={c.kinds[g.kind]} id={g.kind} key={g.kind}>
          {g.kind === "reference" && (
            <p className={`mt-4 ${PROSE}`}>
              <Rich text={c.moreAbout.value} />
            </p>
          )}
          {g.items.map((p) => (
            <PrintableCard item={p} key={p.id} />
          ))}
        </ArticleSection>
      ))}
      {c.sections.map((s) => (
        <ArticleSection
          heading={s.heading}
          id={String(s.id)}
          key={String(s.id)}
        >
          <Paragraphs items={s.paragraphs} />
        </ArticleSection>
      ))}
    </ArticleLayout>
  );
}

function PrintableCard({ item }: { item: Printable }) {
  const c = useIntlayer("printables-page");
  const made = madeFile(item.id);
  const w = c.items[wordsKey(item) as keyof typeof c.items];
  // the certificate in the other language
  const other = item.lang
    ? `${wordsKey(item)}-${item.lang === "zh" ? "en" : "zh"}`
    : null;
  return (
    <div
      className="mt-6 rounded-sm border-[1.5px] border-[rgb(47_43_58/0.22)] border-dashed px-4 py-4 sm:px-6 sm:py-5"
      id={wordsKey(item)}
    >
      <h3 className={H3}>{w.name}</h3>
      {made && (
        <img
          alt={c.preview({ name: w.name.value }).value}
          className="mx-auto mt-4 block h-auto w-full rounded-sm bg-[#e9e4da] shadow-[0_2px_6px_rgb(80_60_30/0.18)]"
          decoding="async"
          height={made.preview.height}
          loading="lazy"
          src={previewPath(item.id)}
          style={{ maxWidth: Math.round(made.preview.width * PREVIEW_ZOOM) }}
          width={made.preview.width}
        />
      )}
      <p className={`mt-3 ${PROSE}`}>
        <Rich text={w.text.value} />
      </p>
      <PrintableDownloads id={item.id} />
      {other && madeFile(other) && (
        <p className={`mt-2 ${META}`}>
          <a
            className="dd-focus underline decoration-dashed underline-offset-4 hover:text-crayon-red"
            download
            href={pdfPath(other, "a4")}
            hrefLang={item.lang === "zh" ? "en" : "zh"}
            type="application/pdf"
          >
            {c.otherLanguage} (A4)
          </a>
          {" · "}
          <a
            className="dd-focus underline decoration-dashed underline-offset-4 hover:text-crayon-red"
            download
            href={pdfPath(other, "letter")}
            hrefLang={item.lang === "zh" ? "en" : "zh"}
            type="application/pdf"
          >
            {c.otherLanguage} (Letter)
          </a>
        </p>
      )}
    </div>
  );
}
