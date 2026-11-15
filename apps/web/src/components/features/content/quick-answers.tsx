/**
 * 「快问快答 / Quick answers」 (threads/45, docs/内容页开发.md §3a): a few
 * questions people ask, each an `h3` answered in one or two sentences
 * right below it, placed before a page's 「接下来」. Visible text only — no
 * FAQPage markup (Google no longer shows FAQ results; docs/SEO.md §3).
 * Answers use only facts the page (or the site's rules) already states.
 */
import { useIntlayer } from "react-intlayer";
import { ArticleSection } from "./article-layout";
import { Rich } from "./rich-text";
import { H3, PROSE } from "./typography";

/** The section's anchor (table of contents, links). */
export const QUICK_ANSWERS_ID = "quick-answers";

export interface QuickAnswer {
  q: { value: string } | string;
  a: { value: string } | string;
}

const text = (v: { value: string } | string) =>
  typeof v === "string" ? v : v.value;

export function QuickAnswers({ items }: { items: readonly QuickAnswer[] }) {
  const ui = useIntlayer("content-ui");
  return (
    <ArticleSection heading={ui.quickAnswers} id={QUICK_ANSWERS_ID}>
      {items.map((item) => (
        <div className="mt-6" key={text(item.q)}>
          <h3 className={H3}>{text(item.q)}</h3>
          <p className={`mt-2 ${PROSE}`}>
            <Rich text={text(item.a)} />
          </p>
        </div>
      ))}
    </ArticleSection>
  );
}
