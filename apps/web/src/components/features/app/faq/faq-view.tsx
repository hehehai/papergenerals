/**
 * /faq 常见问题: question groups on notebook cards. The same questions and
 * answers are the page's FAQPage structured data (and /llms-full.txt), so
 * everything marked up is visible here.
 */
import { useIntlayer, useLocale } from "react-intlayer";
import {
  DoodleButton,
  DoodleCard,
  Grass,
  StickyNote,
  Sun,
  Underline,
  Whale,
} from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { EmailText } from "@/components/shared/email-text";
import { JsonLd } from "@/components/shared/json-ld";
import { toLocale } from "@/lib/i18n";
import { breadcrumbSchema, faqSchema } from "@/lib/json-ld";

/** Pages an answer can point to. */
type MoreLink =
  | "/"
  | "/about"
  | "/ai"
  | "/learn"
  | "/workshop"
  | "/feedback"
  | "/xiangqi-vs-chess"
  | "/rules/xiangqi"
  | "/for-parents"
  | "/printables";

const TONES = ["white", "paper", "white", "paper"] as const;

export function FaqView() {
  const c = useIntlayer("faq-page");
  const locale = toLocale(useLocale().locale);
  const items = c.groups.flatMap((g) =>
    g.items.map((item) => ({
      question: item.question.value,
      answer: item.answer.value,
    }))
  );
  return (
    <div className="relative overflow-hidden px-4 pt-10 pb-20 sm:px-8">
      <JsonLd
        data={[
          faqSchema(locale, "/faq", items),
          breadcrumbSchema(locale, [
            { name: c.home.value, path: "/" },
            { name: c.title.value, path: "/faq" },
          ]),
        ]}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Sun
          animate="spin"
          className="absolute top-3 right-3 w-16 sm:right-10 sm:w-24"
        />
      </div>
      <div className="relative mx-auto max-w-3xl">
        <h1 className="font-brush text-[clamp(2.75rem,11vw,4.25rem)] leading-none">
          <Underline color="#e0572e" seed="faq-title">
            {c.title}
          </Underline>
        </h1>
        <p className="mt-4 font-hand text-2xl text-ink-soft">{c.subtitle}</p>

        {c.groups.map((group, gi) => (
          <section
            aria-labelledby={`faq-group-${gi}`}
            className="mt-12"
            key={group.title.value}
          >
            <h2 className="font-hand text-4xl" id={`faq-group-${gi}`}>
              {group.title}
            </h2>
            <DoodleCard
              className="mt-4 px-5 py-2 sm:px-8"
              rotate={gi % 2 ? 0.4 : -0.4}
              seed={`faq-${gi}`}
              tape={gi === 0}
              tone={TONES[gi % TONES.length]}
            >
              <div className="divide-y-[1.5px] divide-dashed divide-[rgb(47_43_58/0.22)]">
                {group.items.map((item) => (
                  <div className="py-5" key={item.question.value}>
                    <h3 className="font-cute text-[1.35rem] text-ink leading-snug">
                      {item.question}
                    </h3>
                    <p className="mt-2 font-read text-[1rem] text-ink-soft leading-loose">
                      <EmailText text={item.answer} />
                      {"more" in item && item.more && (
                        <>
                          {" "}
                          <LocalizedLink
                            className="dd-focus whitespace-nowrap font-hand text-[1.2rem] text-crayon-blue underline decoration-dashed underline-offset-4"
                            to={String(item.more) as MoreLink}
                          >
                            {c.moreLink}
                          </LocalizedLink>
                        </>
                      )}
                    </p>
                  </div>
                ))}
              </div>
            </DoodleCard>
          </section>
        ))}

        <div className="mt-14 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
          <StickyNote className="max-w-md text-xl" rotate={-2} tone="yellow">
            <span className="block font-cute text-2xl">{c.noteTitle}</span>
            {c.note}
          </StickyNote>
          <DoodleButton render={<LocalizedLink to="/feedback" />} tone="blue">
            {c.feedback}
          </DoodleButton>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-4 bottom-2 flex items-end gap-2 sm:right-12"
      >
        <Grass className="w-10" />
        <Whale animate="bob" className="w-28 sm:w-36" />
      </div>
    </div>
  );
}
