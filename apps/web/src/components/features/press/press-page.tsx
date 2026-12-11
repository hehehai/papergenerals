/**
 * /press 媒体素材 (docs/SEO.md §15): what people need to write about or link
 * to Paper Generals — facts, descriptions to copy, the logo, share images,
 * screenshots, a zip of it all, the maker, how to link, the puzzle widget.
 * The files are in public/press/ (made by scripts/press-kit.mjs, which also
 * writes press-kit.json: their sizes).
 */
import { site } from "@papergenerals/common";
import { useIntlayer, useLocale } from "react-intlayer";
import { toLocale } from "@/lib/i18n";
import { ArticleLayout, ArticleSection } from "../content/article-layout";
import { LINK_CLASS, Paragraphs, Rich } from "../content/rich-text";
import { CAPTION, H4, META, PROSE, PROSE_SM } from "../content/typography";
import { CopyBlock, EmbedCode } from "../puzzles/embed-code";
import kit from "./press-kit.json";

const SITE = "https://papergenerals.com";
const DIR = "/press";

/** File size for people: 23 KB, 4.1 MB. */
export const fileSize = (bytes: number) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

const sizeOf = (file: string) =>
  (kit.files as Record<string, number>)[file] ?? 0;

/** The screenshots, in the order shown (press-kit.mjs SHOTS). */
const DESKTOP_SHOTS = [
  "home-en",
  "play-3d",
  "play-2d",
  "learn",
  "puzzles",
  "workshop",
  "printables",
  "home-zh",
] as const;
const PHONE_SHOTS = ["m-home", "m-play", "m-puzzles"] as const;
type ShotName = (typeof DESKTOP_SHOTS)[number] | (typeof PHONE_SHOTS)[number];

const BUTTON =
  "dd-focus inline-flex items-center gap-2 rounded-md border-[1.5px] border-crayon-red bg-[#fff1b8] px-4 py-2.5 font-cute text-[1.15rem] text-ink transition-colors hover:bg-[#ffe58a]";

export function PressPage() {
  const c = useIntlayer("press-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const toc = (
    [
      "facts",
      "about",
      "logos",
      "shots",
      "maker",
      "link",
      "embed",
      "use",
    ] as const
  ).map((id) => ({ id, label: c.toc[id].value }));
  const home =
    locale === "zh"
      ? `${SITE}/zh`
      : locale === "ja"
        ? `${SITE}/ja`
        : SITE;
  const siteName =
    locale === "zh" ? site.nameZh : locale === "ja" ? site.nameJa : site.name;

  const shot = (name: ShotName, phone: boolean) => (
    <figure className="flex flex-col" key={name}>
      <a
        className="dd-focus block overflow-hidden rounded-sm border-[1.5px] border-[rgb(47_43_58/0.25)] bg-white shadow-[0_2px_6px_rgb(80_60_30/0.15)]"
        href={`${DIR}/screenshots/${name}.jpg`}
      >
        <img
          alt={c.shots.items[name].value}
          className="block h-auto w-full"
          decoding="async"
          height={phone ? 1386 : 400}
          loading="lazy"
          src={`${DIR}/screenshots/${name}.webp`}
          width={640}
        />
      </a>
      <figcaption className={`mt-2 ${CAPTION}`}>
        {c.shots.items[name]}{" "}
        <span className="whitespace-nowrap text-pencil">
          · JPG {fileSize(sizeOf(`screenshots/${name}.jpg`))}
        </span>
      </figcaption>
    </figure>
  );

  const download = (file: string, label: string) => (
    <a className={LINK_CLASS} download href={`${DIR}/${file}`} key={file}>
      {label} <span className="text-pencil">({fileSize(sizeOf(file))})</span>
    </a>
  );

  return (
    <ArticleLayout
      byline="plain"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: c.crumbAbout.value, path: "/about" },
      ]}
      description={c.meta.description.value}
      figures={[]}
      images={[
        `${DIR}/og-${locale === "zh" ? "zh" : "en"}.jpg`,
        ...DESKTOP_SHOTS.map((n) => `${DIR}/screenshots/${n}.jpg`),
      ]}
      kind="page"
      lead={
        <>
          <Rich text={c.lead.value} />
          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
            <a
              className={BUTTON}
              data-testid="press-zip"
              download
              href={`${DIR}/paper-generals-press-kit.zip`}
            >
              <span aria-hidden="true" className="i-hugeicons-download-04" />
              {c.zip.label}
            </a>
            <span className={META}>
              {c.zip.note({ size: fileSize(kit.zip) })}
            </span>
          </p>
        </>
      }
      path="/press"
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.toc.facts} id="facts">
        <dl
          className={`mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-[11rem_1fr] ${PROSE_SM}`}
        >
          {c.facts.map((f) => (
            <div className="contents" key={f.label.value}>
              <dt className="font-semibold text-ink">{f.label}</dt>
              <dd className="mb-2 break-words text-ink-soft sm:mb-0">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </ArticleSection>

      <ArticleSection heading={c.toc.about} id="about">
        <p className={`mt-4 ${PROSE}`}>{c.about.intro}</p>
        {/* Chinese/Japanese pages: show localized descriptions first. */}
        {(locale === "zh"
          ? (["zhShort", "zhLong", "en50", "en150", "en300"] as const)
          : locale === "ja"
            ? (["jaShort", "jaLong", "en50", "en150", "en300"] as const)
            : (["en50", "en150", "en300"] as const)
        ).map((k) => (
          <CopyBlock
            key={k}
            label={c.about[k].value}
            prose
            testId={`press-text-${k}`}
            text={c.texts[k].value}
          />
        ))}
        {locale === "en" && (
          <p className={`mt-4 ${PROSE_SM}`}>
            {c.zhElsewhere}{" "}
            <a className={LINK_CLASS} href="/zh/press#about" hrefLang="zh">
              {c.zhElsewhereLink}
            </a>
          </p>
        )}
      </ArticleSection>

      <ArticleSection heading={c.toc.logos} id="logos">
        <p className={`mt-4 ${PROSE}`}>{c.logos.intro}</p>
        <div className="content-wide mt-6 grid gap-6 sm:grid-cols-3">
          <figure>
            <div className="flex aspect-[3/2] items-center justify-center rounded-sm border-[1.5px] border-[rgb(47_43_58/0.25)] border-dashed bg-white/70 p-4">
              <img
                alt={c.logos.mark.value}
                className="h-28 w-28"
                height={112}
                src={`${DIR}/logo/paper-generals-logo.svg`}
                width={112}
              />
            </div>
            <figcaption className={`mt-2 ${PROSE_SM}`}>
              <p className={H4}>{c.logos.mark}</p>
              <p className="flex flex-wrap gap-x-3">
                {download("logo/paper-generals-logo.svg", "SVG")}
                {download("logo/paper-generals-logo-512.png", "PNG 512")}
                {download("logo/paper-generals-logo-1024.png", "PNG 1024")}
              </p>
            </figcaption>
          </figure>
          {(["en", "zh"] as const).map((l) => (
            <figure key={l}>
              <div className="grid aspect-[3/2] grid-rows-2 overflow-hidden rounded-sm border-[1.5px] border-[rgb(47_43_58/0.25)] border-dashed">
                <div className="flex items-center justify-center bg-white/70 p-3">
                  <img
                    alt={
                      (l === "en" ? c.logos.wordmarkEn : c.logos.wordmarkZh)
                        .value
                    }
                    className="h-auto max-h-full w-full max-w-[14rem]"
                    height={384}
                    loading="lazy"
                    src={`${DIR}/logo/paper-generals-wordmark-${l}.png`}
                    width={l === "en" ? 1656 : 1448}
                  />
                </div>
                <div className="flex items-center justify-center bg-[#2f2b3a] p-3">
                  <img
                    alt={c.logos.light.value}
                    className="h-auto max-h-full w-full max-w-[14rem]"
                    height={384}
                    loading="lazy"
                    src={`${DIR}/logo/paper-generals-wordmark-${l}-light.png`}
                    width={l === "en" ? 1656 : 1448}
                  />
                </div>
              </div>
              <figcaption className={`mt-2 ${PROSE_SM}`}>
                <p className={H4}>
                  {l === "en" ? c.logos.wordmarkEn : c.logos.wordmarkZh}
                </p>
                <p className="flex flex-wrap gap-x-3">
                  {download(`logo/paper-generals-wordmark-${l}.png`, "PNG")}
                  {download(
                    `logo/paper-generals-wordmark-${l}-light.png`,
                    c.logos.lightPng.value
                  )}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className={`mt-8 ${H4}`}>{c.logos.og}</p>
        <div className="content-wide mt-3 grid gap-6 sm:grid-cols-2">
          {(["en", "zh"] as const).map((l) => (
            <figure key={l}>
              <a
                className="dd-focus block overflow-hidden rounded-sm border-[1.5px] border-[rgb(47_43_58/0.25)]"
                href={`${DIR}/og-${l}.jpg`}
              >
                <img
                  alt={c.meta.ogAlt.value}
                  className="block h-auto w-full"
                  height={630}
                  loading="lazy"
                  src={`${DIR}/og-${l}.jpg`}
                  width={1200}
                />
              </a>
              <figcaption className={`mt-2 ${CAPTION}`}>
                {l === "en" ? c.logos.ogEn : c.logos.ogZh} · JPG{" "}
                {fileSize(sizeOf(`og-${l}.jpg`))}
              </figcaption>
            </figure>
          ))}
        </div>
      </ArticleSection>

      <ArticleSection heading={c.toc.shots} id="shots">
        <p className={`mt-4 ${PROSE}`}>{c.shots.intro}</p>
        <p className={`mt-6 ${H4}`}>{c.shots.desktop}</p>
        <div className="content-wide mt-3 grid gap-6 sm:grid-cols-2">
          {DESKTOP_SHOTS.map((n) => shot(n, false))}
        </div>
        <p className={`mt-8 ${H4}`}>{c.shots.mobile}</p>
        <div className="content-wide mt-3 grid grid-cols-2 gap-6 sm:grid-cols-3">
          {PHONE_SHOTS.map((n) => shot(n, true))}
        </div>
      </ArticleSection>

      <ArticleSection heading={c.toc.maker} id="maker">
        <p className={`mt-4 ${PROSE}`}>{c.maker.text}</p>
        <ul className={`mt-4 flex flex-col gap-1.5 ${PROSE}`}>
          <li>
            {c.maker.email}
            {ui.colon}
            <a className={LINK_CLASS} href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </li>
          {site.authorLinks.map((link) => (
            <li key={link.url}>
              {link.name}
              {ui.colon}
              <a
                className={LINK_CLASS}
                href={link.url}
                rel="me noopener noreferrer"
                target="_blank"
              >
                {link.handle}
              </a>
            </li>
          ))}
        </ul>
      </ArticleSection>

      <ArticleSection heading={c.toc.link} id="link">
        <p className={`mt-4 ${PROSE}`}>
          <Rich text={c.link.intro.value} />
        </p>
        <p className={`mt-4 ${PROSE}`}>
          {c.link.textLabel}
          {ui.colon}
          <strong className="font-semibold text-ink">{siteName}</strong> →{" "}
          <span className="break-all">{home}</span>
        </p>
        {locale === "ja" && (
          <CopyBlock
            label={c.link.htmlJa.value}
            testId="press-link-ja"
            text={`<a href="${SITE}/ja">${site.nameJa}</a>`}
          />
        )}
        <CopyBlock
          label={c.link.htmlEn.value}
          testId="press-link-en"
          text={`<a href="${SITE}">Paper Generals</a>`}
        />
        <CopyBlock
          label={c.link.htmlZh.value}
          testId="press-link-zh"
          text={`<a href="${SITE}/zh">${site.nameZh}</a>`}
        />
        <CopyBlock
          label={c.link.htmlLong.value}
          testId="press-link-long"
          text={`<a href="${home}">${siteName}</a> – ${c.link.tagline.value}`}
        />
      </ArticleSection>

      <ArticleSection heading={c.toc.embed} id="embed">
        <p className={`mt-4 ${PROSE}`}>
          <Rich text={c.embed.intro.value} />
        </p>
        <EmbedCode />
      </ArticleSection>

      <ArticleSection heading={c.toc.use} id="use">
        <Paragraphs items={c.use} />
      </ArticleSection>
    </ArticleLayout>
  );
}
