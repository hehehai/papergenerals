/**
 * /games 名局: every famous game as a card (a key position, the title, the
 * game and year, how long it is, one line about it), in two groups —
 * 初学可看 / 稍难 — then how to watch one and read the moves. A
 * CollectionPage + ItemList of the games' articles. Server-rendered.
 */
import { useIntlayer, useLocale } from "react-intlayer";
import {
  LocalizedLink,
  type LocalizedTo,
} from "@/components/i18n/localized-link";
import { JsonLd } from "@/components/shared/json-ld";
import { FAMOUS_GAMES, gamePath } from "@/content/games";
import { gamePlies } from "@/content/games/labels";
import type { FamousGame } from "@/content/games/types";
import { plainText } from "@/content/markup";
import { figureSrc } from "@/content/types";
import { toLocale } from "@/lib/i18n";
import { articleListSchema } from "@/lib/json-ld";
import { SEO_PAGES } from "@/lib/seo-pages";
import { ArticleLayout, ArticleSection } from "./article-layout";
import { FigureImage, figureVariant } from "./content-figure";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";

type Text = { value: string };
type Item = { title: Text; year: Text; line: Text };

const LEVELS = ["beginner", "harder"] as const;

export function GamesPage() {
  const c = useIntlayer("games-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const items = c.items as unknown as Record<string, Item>;
  const page = SEO_PAGES.find((p) => p.path === "/games");
  const toc = [
    ...LEVELS.map((l) => ({ id: l, label: c.groups[l].heading.value })),
    ...c.sections.map((s) => ({ id: String(s.id), label: s.heading.value })),
  ];
  return (
    <ArticleLayout
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={FAMOUS_GAMES.map((g) => g.cover)}
      kind="collection"
      lead={
        <>
          <p className="font-hand text-[1.6rem] text-pencil leading-snug">
            {c.subtitle}
          </p>
          <p className="mt-3">
            <Rich text={c.lead.value} />
          </p>
        </>
      }
      path="/games"
      title={c.title.value}
      toc={toc}
    >
      <JsonLd
        data={articleListSchema(locale, "/games", {
          name: c.title.value,
          description: c.meta.description.value,
          modified: page?.lastmod ?? "",
          items: FAMOUS_GAMES.map((g) => ({
            name: items[g.slug]!.title.value,
            description: plainText(items[g.slug]!.line.value),
            path: gamePath(g),
            image: figureSrc(g.cover, figureVariant(g.cover), locale),
          })),
        })}
      />
      {LEVELS.map((level) => (
        <ArticleSection
          heading={c.groups[level].heading}
          id={level}
          key={level}
        >
          <p className="mt-3 font-read text-[1.05rem] text-ink-soft leading-loose">
            {c.groups[level].intro}
          </p>
          <ul className="mt-2 grid gap-5 sm:grid-cols-2">
            {FAMOUS_GAMES.filter((g) => g.level === level).map((g) => (
              <GameCard game={g} item={items[g.slug]!} key={g.slug} />
            ))}
          </ul>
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

function GameCard({ game, item }: { game: FamousGame; item: Item }) {
  const c = useIntlayer("games-page");
  const moves = Math.ceil(gamePlies(game) / 2);
  return (
    <li
      className="mt-4 flex flex-col rounded-sm border-[1.5px] border-[rgb(47_43_58/0.22)] border-dashed px-4 py-4"
      id={game.slug}
    >
      <LocalizedLink
        className="dd-focus block overflow-hidden rounded-sm shadow-[0_2px_6px_rgb(80_60_30/0.18)]"
        tabIndex={-1}
        to={gamePath(game) as LocalizedTo}
      >
        <FigureImage
          alt={c.coverAlt({ title: item.title.value }).value}
          id={game.cover}
        />
      </LocalizedLink>
      <h3 className="mt-3 font-cute text-[1.3rem] text-ink">
        <LocalizedLink
          className={LINK_CLASS}
          to={gamePath(game) as LocalizedTo}
        >
          {item.title.value}
        </LocalizedLink>
      </h3>
      <p className="mt-1 font-read text-pencil text-sm">
        {c.variants[game.variant as "chess" | "xiangqi"]} · {item.year.value} ·{" "}
        {c.moves({ n: String(moves) })}
      </p>
      <p className="mt-2 font-read text-[1.02rem] text-ink-soft leading-relaxed">
        {item.line.value}
      </p>
    </li>
  );
}
