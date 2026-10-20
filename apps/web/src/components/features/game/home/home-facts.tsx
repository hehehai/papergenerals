/**
 * 「纸上谈兵是什么？」 at the bottom of the home page: four plain facts for
 * people (and search / AI crawlers) who don't know the site yet, with
 * links to the FAQ and about page. Also renders the VideoGame structured
 * data built from the same dictionary (`home-page`).
 */
import { useIntlayer, useLocale } from "react-intlayer";
import { Star } from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { JsonLd } from "@/components/shared/json-ld";
import { toLocale } from "@/lib/i18n";
import { videoGameSchema } from "@/lib/json-ld";

const STARS = ["red", "blue", "green", "yellow"] as const;

export function HomeFacts() {
  const { facts: c, game, meta } = useIntlayer("home-page");
  // (the words in handwriting fonts: in the home dictionary's font subset)
  const { facts: hand } = useIntlayer("home");
  const locale = toLocale(useLocale().locale);
  return (
    <section
      aria-labelledby="home-facts-title"
      className="min-w-0 lg:col-span-full"
      data-testid="home-facts"
    >
      <JsonLd
        data={videoGameSchema(locale, {
          description: meta.description.value,
          genre: game.genre.value,
          features: game.features.map((f) => f.value),
          audience: game.audience.value,
        })}
      />
      <h2
        className="font-hand text-[1.875rem] leading-tight sm:text-[2.25rem]"
        id="home-facts-title"
      >
        {hand.title}
      </h2>
      <p className="mt-1 max-w-3xl font-read text-[1rem] text-ink-soft leading-relaxed">
        {c.intro}
      </p>
      <ul className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2 xl:grid-cols-4">
        {c.items.map((item, i) => (
          <li className="flex gap-3" key={item.title.value}>
            <Star
              aria-hidden
              className="mt-1 w-7 shrink-0"
              color={STARS[i % STARS.length]}
            />
            <div className="min-w-0">
              <h3 className="font-read font-semibold text-[1.05rem] text-ink leading-snug">
                {item.title}
              </h3>
              <p className="mt-1 font-read text-[0.95rem] text-pencil leading-relaxed">
                {item.text}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 font-hand text-[1.35rem]">
        <LocalizedLink
          className="dd-focus text-crayon-blue underline decoration-dashed underline-offset-4"
          to="/faq"
        >
          {hand.faq}
        </LocalizedLink>
        <LocalizedLink
          className="dd-focus text-ink-soft underline decoration-dashed underline-offset-4 hover:text-ink"
          to="/about"
        >
          {hand.about}
        </LocalizedLink>
      </p>
    </section>
  );
}
