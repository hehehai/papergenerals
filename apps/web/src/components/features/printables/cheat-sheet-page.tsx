/**
 * /printables/chess-cheat-sheet 一页纸速查表: the landing page of the
 * cheat-sheet PDFs — a big preview of each game's sheet in the reader's
 * language, A4 / Letter downloads, the other language's files, then what's
 * on them, how to use them, printing and sharing. Server-rendered; Article
 * + BreadcrumbList (ArticleLayout). Files: scripts/printables.mjs.
 */
import { useIntlayer, useLocale } from "react-intlayer";
import { madeFile, pdfPath, previewPath } from "@/content/printables";
import { toLocale } from "@/lib/i18n";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "../content/article-layout";
import { Paragraphs, Rich } from "../content/rich-text";
import { META, PROSE } from "../content/typography";
import { PREVIEW_ZOOM, PrintableDownloads } from "./printables-page";

const PATH = "/printables/chess-cheat-sheet";
const GAMES = ["chess", "xiangqi"] as const;

export function CheatSheetPage() {
  const c = useIntlayer("cheat-sheet-page");
  const p = useIntlayer("printables-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const other = locale === "zh" ? "en" : "zh";
  const toc = [
    ...GAMES.map((g) => ({ id: g, label: c[g].heading.value })),
    ...c.sections.map((s) => ({ id: String(s.id), label: s.heading.value })),
  ];
  return (
    <ArticleLayout
      about={[gameThing("chess"), gameThing("xiangqi")]}
      byline="plain"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: c.crumb.value, path: "/printables" },
      ]}
      description={c.meta.description.value}
      figures={[]}
      images={GAMES.map((g) => previewPath(`${g}-cheat-sheet-${locale}`))}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      {GAMES.map((g) => {
        const id = `${g}-cheat-sheet-${locale}`;
        const made = madeFile(id);
        const name = p.items[`${g}-cheat-sheet`].name.value;
        return (
          <ArticleSection heading={c[g].heading} id={g} key={g}>
            {made && (
              <img
                alt={c.previewAlt({ name }).value}
                className="mx-auto mt-6 block h-auto w-full rounded-sm bg-[#e9e4da] shadow-[0_2px_6px_rgb(80_60_30/0.18)]"
                decoding="async"
                height={made.preview.height}
                loading={g === "chess" ? "eager" : "lazy"}
                src={previewPath(id)}
                style={{
                  maxWidth: Math.round(made.preview.width * PREVIEW_ZOOM),
                }}
                width={made.preview.width}
              />
            )}
            <p className={`mt-4 ${PROSE}`}>
              <Rich text={c[g].text.value} />
            </p>
            <PrintableDownloads id={id} />
            {madeFile(`${g}-cheat-sheet-${other}`) && (
              <p className={`mt-2 ${META}`}>
                {(["a4", "letter"] as const).map((paper, i) => (
                  <span key={paper}>
                    {i > 0 && " · "}
                    <a
                      className="dd-focus underline decoration-dashed underline-offset-4 hover:text-crayon-red"
                      download
                      href={pdfPath(`${g}-cheat-sheet-${other}`, paper)}
                      hrefLang={other}
                      type="application/pdf"
                    >
                      {p.otherLanguage} ({paper === "a4" ? "A4" : "Letter"})
                    </a>
                  </span>
                ))}
              </p>
            )}
          </ArticleSection>
        );
      })}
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
