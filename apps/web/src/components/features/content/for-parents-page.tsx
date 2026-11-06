/**
 * /for-parents 家长指南: starting out, helping, screen time, and how safe
 * the site is today (rooms, chat, uploads — every line as the code does it,
 * with a real screenshot of the room options), then what parents can do.
 * Server-rendered (docs/内容页开发.md).
 */
import { useIntlayer, useLocale } from "react-intlayer";
import { toLocale } from "@/lib/i18n";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { Paragraphs, Rich } from "./rich-text";

/** The room options screenshot (docs/screenshots/guides, 2× pixels). */
export const ROOM_SHOT = { width: 400, height: 560 };
export const roomShotSrc = (locale: "zh" | "en") =>
  `/images/guides/create-room-${locale}.webp`;

export function ForParentsPage() {
  const c = useIntlayer("for-parents-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const toc = [
    ...c.sections.map((s) => ({ id: String(s.id), label: s.heading.value })),
    { id: "safety", label: c.safety.heading.value },
    { id: "what-you-can-do", label: c.parentsCan.heading.value },
    { id: "contact", label: c.contact.heading.value },
  ];
  return (
    <ArticleLayout
      byline="plain"
      about={[gameThing("chess"), gameThing("xiangqi")]}
      crumbs={[{ name: ui.crumbs.home.value, path: "/" }]}
      description={c.meta.description.value}
      figures={[]}
      images={[roomShotSrc(locale)]}
      lead={<Rich text={c.lead.value} />}
      path="/for-parents"
      title={c.title.value}
      toc={toc}
    >
      {c.sections.map((s) => (
        <ArticleSection
          heading={s.heading}
          id={String(s.id)}
          key={String(s.id)}
        >
          <Paragraphs items={s.paragraphs} />
        </ArticleSection>
      ))}
      <ArticleSection heading={c.safety.heading} id="safety">
        <Paragraphs items={[c.safety.intro]} />
        <dl className="mt-4 space-y-4">
          {c.safety.items.map((item, i) => (
            <div
              className="rounded-sm border-[1.5px] border-[rgb(47_43_58/0.2)] border-dashed px-4 py-3"
              key={i}
            >
              <dt className="font-cute text-[1.15rem] text-ink">
                {item.title}
              </dt>
              <dd className="mt-1 font-read text-[1.02rem] text-ink-soft leading-loose">
                <Rich text={item.text.value} />
              </dd>
            </div>
          ))}
        </dl>
        <figure className="mx-auto mt-8" style={{ maxWidth: ROOM_SHOT.width }}>
          <div className="overflow-hidden rounded-sm shadow-[0_2px_6px_rgb(80_60_30/0.18)]">
            <img
              alt={c.shot.alt.value}
              className="block h-auto w-full"
              decoding="async"
              height={ROOM_SHOT.height}
              loading="lazy"
              src={roomShotSrc(locale)}
              width={ROOM_SHOT.width}
            />
          </div>
          <figcaption className="mt-2 text-center font-hand text-[1.2rem] text-pencil leading-snug">
            {c.shot.caption}
          </figcaption>
        </figure>
      </ArticleSection>
      <ArticleSection heading={c.parentsCan.heading} id="what-you-can-do">
        <NoteBox title={c.parentsCan.boxTitle}>
          <ul className="mt-1 list-disc space-y-1.5 pl-5">
            {c.parentsCan.items.map((item, i) => (
              <li key={i}>
                <Rich text={item.value} />
              </li>
            ))}
          </ul>
        </NoteBox>
      </ArticleSection>
      <ArticleSection heading={c.contact.heading} id="contact">
        <Paragraphs items={c.contact.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}
