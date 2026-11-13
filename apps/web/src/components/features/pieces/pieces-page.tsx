/**
 * /pieces 开放的森林套装 (docs/套装与贴纸开发.md §开放的森林套装): the Forest
 * Friends pieces as free SVG files (CC BY 4.0), how to give credit and what
 * the license doesn't cover. The files are in public/pieces/ (made by
 * tools/piece-export/forest-pack.mjs, which also writes pieces.json: their
 * sizes); the build zips them (plugins/press-zip.ts).
 */
import type { SetPieceType } from "@papergenerals/game";
import { useIntlayer, useLocale } from "react-intlayer";
import { usePieceSetText } from "@/game/sets/set-text";
import { JsonLd } from "@/components/shared/json-ld";
import { toLocale } from "@/lib/i18n";
import { licensedImagesSchema } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection } from "../content/article-layout";
import { Paragraphs, Rich } from "../content/rich-text";
import { CAPTION, H4, META, PROSE } from "../content/typography";
import { fileSize } from "../press/press-page";
import { CopyBlock } from "../puzzles/embed-code";
import pack from "./pieces.json";

const DIR = "/pieces";
export const PIECES_ZIP = `${DIR}/paper-generals-forest-pieces.zip`;
const LICENSE_URL = "https://creativecommons.org/licenses/by/4.0/";
const OVERVIEW = `${DIR}/previews/overview-1200x630.png`;

const CHESS = ["w", "b"].flatMap((c) =>
  ["K", "Q", "R", "B", "N", "P"].map((t) => `${c}${t}`)
);
const XQ = ["red", "black"].flatMap((s) =>
  [
    "king",
    "advisor",
    "elephant",
    "horse",
    "chariot",
    "cannon",
    "pawn",
    "covered",
  ].map((t) => `${s}_${t}`)
);
/** The piece type of a file name (wK, red_horse…); null: the Jieqi token. */
const XQ_TYPE: Record<string, SetPieceType> = {
  king: "K",
  advisor: "A",
  elephant: "B",
  horse: "N",
  chariot: "R",
  cannon: "C",
  pawn: "P",
};
const typeOf = (file: string): SetPieceType | null =>
  file.includes("_")
    ? (XQ_TYPE[file.split("_")[1]!] ?? null)
    : (file[1] as SetPieceType);
const GROUPS = [
  { key: "chess", dir: "chess/forest", files: CHESS, preview: "chess-forest" },
  {
    key: "chessBw",
    dir: "chess/forest-bw",
    files: CHESS,
    preview: "chess-forest-bw",
  },
  {
    key: "xiangqi",
    dir: "xiangqi/forest",
    files: XQ,
    preview: "xiangqi-forest",
  },
  {
    key: "xiangqiHanzi",
    dir: "xiangqi/forest-hanzi",
    files: XQ,
    preview: "xiangqi-forest-hanzi",
  },
] as const;

const BUTTON =
  "dd-focus inline-flex items-center gap-2 rounded-md border-[1.5px] border-crayon-red bg-[#fff1b8] px-4 py-2.5 font-cute text-[1.15rem] text-ink transition-colors hover:bg-[#ffe58a]";

export function PiecesPage() {
  const c = useIntlayer("pieces-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const names = usePieceSetText();
  const alt = (file: string) => {
    const t = typeOf(file);
    const name = t ? names.character("forest", t) : c.covered.value;
    return c.pieceAlt({ name, file: `${file}.svg` }).value;
  };
  const toc = [
    { id: "pieces", label: c.toc.pieces.value },
    { id: "files", label: c.toc.files.value },
    { id: "credit", label: c.toc.credit.value },
    { id: "not-covered", label: c.toc.notCovered.value },
  ];
  const zip = (
    <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
      <a className={BUTTON} data-testid="pieces-zip" download href={PIECES_ZIP}>
        <span aria-hidden="true" className="i-hugeicons-download-04" />
        {c.zip.label}
      </a>
      <span className={META}>
        {c.zip.note({ count: pack.count, size: fileSize(pack.zip) })}
      </span>
    </p>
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
      images={[OVERVIEW]}
      kind="page"
      lead={
        <>
          <Rich text={c.lead.value} />
          {zip}
          <a
            className="dd-focus mt-6 block overflow-hidden rounded-sm border-[1.5px] border-[rgb(47_43_58/0.25)]"
            href={OVERVIEW}
          >
            <img
              alt={c.overviewAlt.value}
              className="block h-auto w-full"
              data-testid="pieces-overview"
              decoding="async"
              height={630}
              src={OVERVIEW}
              width={1200}
            />
          </a>
        </>
      }
      titleClassName="[overflow-wrap:anywhere] [text-wrap:balance] [word-break:keep-all]"
      path="/pieces"
      title={c.title.value}
      toc={toc}
    >
      <JsonLd
        data={licensedImagesSchema(locale, "/pieces", {
          license: LICENSE_URL,
          credit: c.credit.short.value,
          // only the picture shown on the page (Google wants it there)
          images: [{ file: OVERVIEW, caption: c.overviewAlt.value }],
        })}
      />
      <ArticleSection heading={c.toc.pieces} id="pieces">
        <p className={`mt-4 ${PROSE}`}>{c.piecesIntro}</p>
        {GROUPS.map((g) => (
          <figure className="mt-6" data-pieces={g.dir} key={g.dir}>
            <figcaption className={H4}>{c.groups[g.key]}</figcaption>
            <ul
              className={`mt-2 grid gap-1.5 ${g.files.length === 12 ? "grid-cols-6" : "grid-cols-8"}`}
            >
              {g.files.map((f) => (
                <li key={f}>
                  <a
                    className="dd-focus block rounded-sm bg-[#f2e3c6] p-0.5 transition-transform hover:-rotate-3"
                    href={`${DIR}/${g.dir}/${f}.svg`}
                    title={`${f}.svg`}
                  >
                    <img
                      alt={alt(f)}
                      className="block aspect-square h-auto w-full"
                      decoding="async"
                      height={45}
                      loading="lazy"
                      src={`${DIR}/${g.dir}/${f}.svg`}
                      width={45}
                    />
                  </a>
                </li>
              ))}
            </ul>
            <p className={`mt-1.5 ${CAPTION}`}>
              <a
                className="dd-focus underline decoration-dashed underline-offset-4"
                href={`${DIR}/previews/${g.preview}.png`}
              >
                PNG
              </a>{" "}
              <span className="text-pencil">
                ({fileSize(pack.files[`previews/${g.preview}.png`] ?? 0)})
              </span>
            </p>
          </figure>
        ))}
      </ArticleSection>

      <ArticleSection heading={c.toc.files} id="files">
        <Paragraphs items={c.files} />
        {zip}
      </ArticleSection>

      <ArticleSection heading={c.toc.credit} id="credit">
        <p className={`mt-4 ${PROSE}`}>
          <Rich text={c.credit.intro.value} />
        </p>
        <p className={`mt-4 ${PROSE}`}>{c.credit.where}</p>
        <CopyBlock
          label={c.credit.textLabel.value}
          prose
          testId="pieces-credit-text"
          text={c.credit.text.value}
        />
        <CopyBlock
          label={c.credit.htmlLabel.value}
          testId="pieces-credit-html"
          text={c.credit.html.value}
        />
        <p className={`mt-4 ${PROSE}`}>{c.credit.changed}</p>
      </ArticleSection>

      <ArticleSection heading={c.toc.notCovered} id="not-covered">
        <Paragraphs items={c.notCovered} />
        <Paragraphs items={[c.pressLink]} />
      </ArticleSection>
    </ArticleLayout>
  );
}
