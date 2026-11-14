/**
 * /chess-terms 国际象棋术语中英对照: an A–Z glossary — letter links, then
 * one section per letter, each term with its own anchor (#zugzwang), its
 * English word and Chinese name, a short explanation and for some a small
 * diagram. Server-rendered; Article + BreadcrumbList (ArticleLayout) and a
 * DefinedTermSet of all the terms (same words as the page).
 */
import { useIntlayer, useLocale } from "react-intlayer";
import { JsonLd } from "@/components/shared/json-ld";
import { TERM_FIGURES } from "@/content/chess-terms";
import { plainText } from "@/content/markup";
import { toLocale } from "@/lib/i18n";
import { definedTermSetSchema, gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "./article-layout";
import { FigureImage } from "./content-figure";
import { Paragraphs, Rich } from "./rich-text";
import { H3, META, PROSE } from "./typography";

const PATH = "/chess-terms";
/** Full-width brackets around a note after a Chinese name. */
const OPEN = "\uff08";
const CLOSE = "\uff09";
const NOTE = /\uff08.*\uff09$/;

export function ChessTermsPage() {
  const c = useIntlayer("chess-terms-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const items = c.items.map((i) => ({
    id: String(i.id),
    word: String(i.word),
    cn: String(i.cn),
    text: i.text.value,
  }));
  /** No fixed Chinese name (the entry starts with a full-width bracket): the English word leads. */
  const noName = (cn: string) => cn.startsWith(OPEN);
  const letters = [...new Set(items.map((i) => i.word[0]!.toUpperCase()))];
  const [howTo, next] = c.sections;
  const toc = [
    { id: howTo!.id, label: howTo!.heading.value },
    { id: "a-z", label: c.lettersLabel.value },
    { id: next!.id, label: next!.heading.value },
  ].map((t) => ({ id: String(t.id), label: t.label }));
  const alts = c.alts as unknown as Record<string, { value: string }>;
  return (
    <ArticleLayout
      about={[gameThing("chess")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={[...new Set(Object.values(TERM_FIGURES))]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <JsonLd
        data={definedTermSetSchema(locale, PATH, {
          name: c.title.value,
          description: c.meta.description.value,
          terms: items.map((i) => ({
            id: i.id,
            name:
              locale === "zh" && !noName(i.cn)
                ? `${i.cn.replace(NOTE, "")}${OPEN}${i.word}${CLOSE}`
                : i.word,
            alternateName:
              locale === "zh" || noName(i.cn)
                ? undefined
                : i.cn.replace(NOTE, ""),
            description: plainText(i.text),
          })),
        })}
      />
      <ArticleSection heading={howTo!.heading} id={String(howTo!.id)}>
        <Paragraphs items={howTo!.paragraphs} />
      </ArticleSection>
      <nav
        aria-label={c.lettersLabel.value}
        className="mt-10 scroll-mt-20 rounded-sm border-[1.5px] border-[rgb(47_43_58/0.25)] border-dashed px-4 py-3"
        id="a-z"
      >
        <p className={`${META}`}>{c.lettersLabel}</p>
        <ul className="mt-1 flex flex-wrap gap-x-1 gap-y-1 font-cute text-[1.3rem] md:text-[1.45rem]">
          {letters.map((l) => (
            <li key={l}>
              <a
                className="dd-focus inline-flex h-10 min-w-10 items-center justify-center rounded-sm px-1.5 text-crayon-blue hover:bg-[#eef3ff]"
                href={`#letter-${l.toLowerCase()}`}
              >
                {l}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {letters.map((l) => (
        <ArticleSection heading={l} id={`letter-${l.toLowerCase()}`} key={l}>
          {items
            .filter((i) => i.word[0]!.toUpperCase() === l)
            .map((i) => {
              const figure = TERM_FIGURES[i.id];
              return (
                <div
                  className="mt-6 scroll-mt-20 border-[rgb(47_43_58/0.18)] border-b border-dashed pb-6 last:border-b-0 sm:flex sm:items-start sm:gap-6"
                  id={i.id}
                  key={i.id}
                >
                  <div className="min-w-0 flex-1">
                    <h3 className={H3}>
                      {locale === "zh" && noName(i.cn) ? (
                        <>
                          {i.word}
                          <span className="ml-2 font-read text-[0.8em] text-pencil">
                            {i.cn}
                          </span>
                        </>
                      ) : locale === "zh" ? (
                        <>
                          {i.cn}
                          <span className="ml-2 font-read text-[0.8em] text-pencil">
                            {i.word}
                          </span>
                        </>
                      ) : (
                        <>
                          {i.word}
                          <span className="ml-2 font-read text-[0.8em] text-pencil">
                            {i.cn}
                          </span>
                        </>
                      )}
                    </h3>
                    <p className={`mt-2 ${PROSE}`}>
                      <Rich text={i.text} />
                    </p>
                  </div>
                  {figure && (
                    <figure className="mx-auto mt-4 w-full max-w-[18rem] shrink-0 sm:mt-1 sm:w-[16rem]">
                      <div className="overflow-hidden rounded-sm shadow-[0_2px_6px_rgb(80_60_30/0.18)]">
                        <FigureImage
                          alt={alts[i.id]?.value ?? i.word}
                          id={figure}
                        />
                      </div>
                    </figure>
                  )}
                </div>
              );
            })}
        </ArticleSection>
      ))}
      <ArticleSection heading={next!.heading} id={String(next!.id)}>
        <Paragraphs items={next!.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
