#!/usr/bin/env node
/**
 * SEO check of a running build (docs/SEO.md). Fetches every page the way a
 * crawler that doesn't run JavaScript does and checks:
 *
 * - public pages (src/lib/seo-pages.ts) × en / zh (English without a prefix,
 *   Chinese under /zh): status 200, <html lang>,
 *   title / description (present, unique, length; an English description
 *   over 160 characters fails: Google cuts it), canonical, hreflang
 *   en / zh / x-default (= English), robots, Open Graph + Twitter card (the image
 *   exists, is a 1200×630 JPEG), one <h1>, no skipped heading levels,
 *   server-rendered text, <img alt>, JSON-LD (parses, schema.org types
 *   with their required fields, the types each page should carry, FAQ
 *   answers visible on the page);
 * - content pages (SEO_PAGES `article`: rules, checkmates, famous games,
 *   guides): Article (author Person, dateModified = lastmod) +
 *   BreadcrumbList, at least 1200 Chinese / 5000 English characters of
 *   text, pictures that exist (WebP, width and height: diagrams, printable
 *   previews, screenshots), links to a lesson and to /ai, and the whole
 *   move list of a famous game (`data-ply` = `article.plies`);
 * - collection pages (SEO_PAGES `collection`): CollectionPage + ItemList +
 *   BreadcrumbList, pictures with width and height; /printables links a
 *   PDF, /games links every famous game in SEO_PAGES (and its ItemList
 *   lists them all); on every page, each linked PDF answers 200
 *   application/pdf with a Cache-Control;
 * - pages that must stay out of search (rooms, sign-in, offline, 404 —
 *   also content pages that don't exist, /games/chess/nope):
 *   noindex, no canonical;
 * - language redirects: old /en/... addresses 301 to the address without
 *   the prefix, a Chinese browser is sent to /zh/... (302), a crawler
 *   without Accept-Language gets the English page;
 * - /sitemap.xml = the public pages in both languages, lastmod, alternates;
 * - every route file is either public (seo-pages.ts) or noindex;
 * - the 每日一题 widget (/embed/puzzle, /zh/embed/puzzle) may be framed (no
 *   X-Frame-Options, `frame-ancestors *`), is noindex, sets no cookie, isn't
 *   redirected by language and has a followed credit link to /puzzles;
 *   other pages still can't be framed;
 * - /robots.txt allows every public page and the old /en/... addresses
 *   (so their 301 can be followed), disallows the noindex ones, points to
 *   the sitemap;
 * - /<IndexNow key>.txt holds the key; bingbot gets / and /zh;
 * - /llms.txt, /llms-full.txt: served as text, link every public page.
 *
 * Usage:  node scripts/seo-check.mjs [--base http://localhost:3044] [--json]
 * (production build + `vite preview`; read-only, so it can also be pointed
 * at https://papergenerals.com). Exit code 1 when something fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const webDir = path.join(here, "..");
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const BASE = arg("--base", "http://localhost:3044").replace(/\/$/, "");
const JSON_OUT = args.includes("--json");

// The registry of public pages (TypeScript without imports: Node strips the types).
const { SEO_PAGES, NOINDEX_PREFIXES, pageLocales } = await import(
  path.join(webDir, "src/lib/seo-pages.ts")
);
const SITE = "https://papergenerals.com";
const LOCALES = ["en", "zh", "ja"];
/** The default language: no prefix, and the hreflang x-default. */
const DEFAULT_LOCALE = "en";
const HTML_LANG = { zh: "zh-CN", en: "en", ja: "ja" };
const OG_LOCALE = { zh: "zh_CN", en: "en_US", ja: "ja_JP" };
const ACCEPT = {
  en: "en-US,en;q=0.9",
  zh: "zh-CN,zh;q=0.9",
  ja: "ja-JP,ja;q=0.9",
};
const localized = (p, locale) =>
  locale === DEFAULT_LOCALE ? p : p === "/" ? `/${locale}` : `/${locale}${p}`;
const absolute = (p, locale) => SITE + localized(p, locale);
/** A site URL fetched from the build under test. */
const local = (url) =>
  url.startsWith(SITE) ? BASE + url.slice(SITE.length) : url;

/** Structured data each page must carry (besides Organization / WebSite). */
const EXPECTED_LD = {
  "/": ["Organization", "WebSite", "VideoGame"],
  "/faq": ["FAQPage", "BreadcrumbList"],
  "/learn": ["ItemList"],
  "/learn/xiangqi": ["Course", "BreadcrumbList"],
  "/learn/chess": ["Course", "BreadcrumbList"],
  "/learn/shogi": ["Course", "BreadcrumbList"],
  "/printables": ["CollectionPage", "ItemList", "BreadcrumbList"],
  "/games": ["CollectionPage", "ItemList", "BreadcrumbList"],
  "/puzzles": ["LearningResource", "BreadcrumbList"],
  // the open piece set's previews, with their license (Google Images)
  "/pieces": ["ImageObject", "BreadcrumbList"],
  // the A–Z glossary: every term a DefinedTerm with its own anchor
  "/chess-terms": ["Article", "DefinedTermSet", "BreadcrumbList"],
};
/** Pages that must answer noindex (examples of each kind). */
const NOINDEX_PAGES = [
  "/r/7K3P",
  "/zh/r/7K3P",
  "/signin?mode=email",
  "/zh/signin?mode=email",
  "/signup",
  "/zh/signup",
  "/forget-password",
  "/404",
  "/zh/404",
  "/learn/nope",
  "/zh/learn/nope",
  // content pages that don't exist (yet): the site 404
  "/rules/go",
  "/zh/rules/go",
  "/checkmates/go",
  "/checkmates/chess/nope",
  "/games/chess/nope",
  "/zh/games/chess/nope",
  "/games/xiangqi/nope",
  "/zh/games/xiangqi/nope",
  "/games/go/opera-game",
  "/no-such-page",
  "/zh/no-such-page",
  // hidden for now (site.billingEnabled): the site 404
  "/prices",
  "/zh/prices",
  // the iframe widgets (lib/embed.ts)
  "/embed/puzzle?variant=chess",
  "/zh/embed/puzzle?variant=xiangqi",
];

const failures = [];
const warnings = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);
const warn = (where, what) => warnings.push(`${where}: ${what}`);

// ------------------------------------------------------------- HTML parsing
const VOID = new Set(
  "area base br col embed hr img input link meta source track wbr".split(" ")
);
const SKIP_TEXT = new Set(["script", "style", "svg", "noscript", "template"]);
const decode = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&amp;/g, "&");

function attrsOf(raw) {
  const out = {};
  for (const m of raw.matchAll(
    /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g
  ))
    out[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? "");
  return out;
}

/** A small HTML reader: enough for server-rendered React markup. */
function parse(html) {
  const doc = {
    lang: null,
    dir: null,
    titles: [],
    metas: [],
    links: [],
    ld: [],
    headings: [],
    imgs: [],
    hrefs: [],
    /** Elements marked `data-ply` (a famous game's move list). */
    plies: 0,
    text: "",
  };
  const stack = [];
  let skip = 0;
  let inHead = false;
  let heading = null;
  let title = null;
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[0].startsWith("<!--")) continue;
    if (m[5] !== undefined) {
      const text = decode(m[5]);
      if (title !== null) title += text;
      if (!skip && !inHead) {
        doc.text += ` ${text}`;
        if (heading) heading.text += text;
      }
      continue;
    }
    const closing = m[1] === "/";
    const tag = m[2].toLowerCase();
    if (!closing) {
      const a = attrsOf(m[3]);
      if (tag === "html") {
        doc.lang = a.lang ?? null;
        doc.dir = a.dir ?? null;
      }
      if (tag === "head") inHead = true;
      if (tag === "meta") doc.metas.push(a);
      if (tag === "link") doc.links.push(a);
      if (tag === "img" && !skip) doc.imgs.push(a);
      if (tag === "a" && a.href && !skip) doc.hrefs.push(a.href);
      if (a["data-ply"] !== undefined && !skip) doc.plies++;
      if (tag === "title" && inHead) title = "";
      if (tag === "script" || tag === "style") {
        // raw text up to the closing tag
        const end = html.indexOf(`</${tag}`, re.lastIndex);
        const body = html.slice(re.lastIndex, end < 0 ? html.length : end);
        if (tag === "script" && a.type === "application/ld+json")
          doc.ld.push(body);
        re.lastIndex = end < 0 ? html.length : end;
        continue;
      }
      if (/^h[1-6]$/.test(tag) && !skip && !inHead && !a.hidden)
        heading = { level: Number(tag[1]), text: "" };
      const selfClosing = m[4] === "/" || VOID.has(tag);
      if (!selfClosing) {
        const hidden = "hidden" in a || /\bsr-only\b/.test(a.class ?? "");
        const skips = SKIP_TEXT.has(tag) || (hidden && tag !== "html");
        stack.push({ tag, skips });
        if (skips) skip++;
      }
    } else {
      if (tag === "head") inHead = false;
      if (tag === "title" && title !== null) {
        doc.titles.push(title.trim());
        title = null;
      }
      if (heading && tag === `h${heading.level}`) {
        heading.text = heading.text.replace(/\s+/g, " ").trim();
        doc.headings.push(heading);
        heading = null;
      }
      // pop to the matching open tag
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag !== tag) continue;
        for (const el of stack.splice(i)) if (el.skips) skip--;
        break;
      }
    }
  }
  doc.text = doc.text.replace(/\s+/g, " ").trim();
  return doc;
}

const metaOf = (doc, key) =>
  doc.metas.filter((m) => m.name === key || m.property === key).at(-1)?.content;

// ------------------------------------------------------------- schema.org vocabulary
/**
 * The schema.org vocabulary (downloaded once, cached in node_modules/.cache):
 * every type and property used must exist, and each property must belong
 * to the node's type or one of its parents. Offline: skipped with a warning.
 */
async function loadVocabulary() {
  const cache = path.join(
    webDir,
    "node_modules/.cache/pg-seo/schemaorg.jsonld"
  );
  if (!fs.existsSync(cache)) {
    try {
      const res = await fetch(
        "https://schema.org/version/latest/schemaorg-current-https.jsonld"
      );
      if (!res.ok) throw new Error(String(res.status));
      fs.mkdirSync(path.dirname(cache), { recursive: true });
      fs.writeFileSync(cache, await res.text());
    } catch (e) {
      warn(
        "schema.org",
        `vocabulary not available (${e.message}): types / properties not checked`
      );
      return null;
    }
  }
  const graph = JSON.parse(fs.readFileSync(cache, "utf8"))["@graph"];
  const list = (v) =>
    v ? (Array.isArray(v) ? v : [v]).map((x) => x["@id"]) : [];
  const classes = new Map();
  const props = new Map();
  for (const n of graph) {
    const types = [n["@type"]].flat();
    if (types.includes("rdfs:Class"))
      classes.set(n["@id"], list(n["rdfs:subClassOf"]));
    if (types.includes("rdf:Property"))
      props.set(n["@id"], list(n["schema:domainIncludes"]));
  }
  // enumeration members (https://schema.org/InStock) are typed by their enumeration
  const ancestors = (id, seen = new Set()) => {
    if (seen.has(id)) return seen;
    seen.add(id);
    for (const parent of classes.get(id) ?? []) ancestors(parent, seen);
    return seen;
  };
  return { classes, props, ancestors };
}
const vocabulary = await loadVocabulary();

function checkVocabulary(where, node, trail) {
  if (!vocabulary || !node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) checkVocabulary(where, item, trail);
    return;
  }
  const type = node["@type"];
  const types = type ? [type].flat() : [];
  for (const t of types)
    if (!vocabulary.classes.has(`schema:${t}`))
      fail(where, `${trail}: unknown schema.org type ${t}`);
  const allowed = new Set(
    types.flatMap((t) => [...vocabulary.ancestors(`schema:${t}`)])
  );
  for (const [key, value] of Object.entries(node)) {
    if (key.startsWith("@")) continue;
    const domains = vocabulary.props.get(`schema:${key}`);
    if (!domains) fail(where, `${trail}: unknown schema.org property ${key}`);
    else if (types.length && !domains.some((d) => allowed.has(d)))
      fail(where, `${trail}: ${key} is not a property of ${types.join(" / ")}`);
    if (value && typeof value === "object")
      checkVocabulary(where, value, `${trail}.${key}`);
  }
}

// ------------------------------------------------------------- JSON-LD rules
const REQUIRED = {
  Organization: ["name", "url", "logo", "founder"],
  WebSite: ["name", "url", "inLanguage"],
  VideoGame: [
    "name",
    "url",
    "description",
    "image",
    "genre",
    "gamePlatform",
    "applicationCategory",
    "operatingSystem",
    "offers",
    "inLanguage",
  ],
  Course: ["name", "description", "provider", "url", "inLanguage"],
  FAQPage: ["mainEntity"],
  BreadcrumbList: ["itemListElement"],
  ItemList: ["itemListElement"],
  CollectionPage: ["name", "description", "url", "inLanguage", "mainEntity"],
  LearningResource: ["name", "description", "url", "inLanguage"],
  ImageObject: [
    "contentUrl",
    "license",
    "acquireLicensePage",
    "creditText",
    "creator",
  ],
  DefinedTermSet: ["name", "url", "inLanguage", "hasDefinedTerm"],
  Article: [
    "headline",
    "description",
    "image",
    "author",
    "publisher",
    "datePublished",
    "dateModified",
    "inLanguage",
    "mainEntityOfPage",
  ],
};

function checkLd(where, items, doc, page) {
  const types = [];
  for (const raw of items) {
    let data;
    try {
      data = JSON.parse(raw);
    } catch (e) {
      fail(where, `JSON-LD doesn't parse: ${e.message}`);
      continue;
    }
    for (const node of Array.isArray(data) ? data : [data]) {
      if (node["@context"] !== "https://schema.org")
        fail(where, `JSON-LD without @context schema.org (${node["@type"]})`);
      const type = node["@type"];
      types.push(type);
      checkVocabulary(where, node, type);
      const required = REQUIRED[type];
      if (!required) {
        warn(where, `JSON-LD type not checked: ${type}`);
        continue;
      }
      for (const field of required)
        if (
          node[field] === undefined ||
          node[field] === "" ||
          (Array.isArray(node[field]) && !node[field].length)
        )
          fail(where, `${type} without ${field}`);
      for (const [key, value] of Object.entries(node))
        if (
          typeof value === "string" &&
          /^(url|item|logo)$/.test(key) &&
          !value.startsWith("https://")
        )
          fail(where, `${type}.${key} is not an absolute https URL: ${value}`);
      if (type === "Organization") {
        const f = node.founder;
        if (f && (f["@type"] !== "Person" || !f.name || !f.sameAs?.length))
          fail(
            where,
            "Organization.founder should be a Person with name, sameAs"
          );
      }
      for (const k of ["datePublished", "dateModified"])
        if (node[k] && !/T\d\d:\d\d(:\d\d)?(Z|[+-]\d\d:\d\d)$/.test(node[k]))
          fail(where, `${type}.${k} without a time zone: ${node[k]}`);
      if (type === "Article") {
        const a = node.author;
        if (!a || a["@type"] !== "Person" || !a.name || !a.sameAs?.length)
          fail(where, "Article.author should be a Person with name, sameAs");
        const lastmod = SEO_PAGES.find((p) => p.path === page)?.lastmod;
        // a date-time with a time zone, on the lastmod day (lib/json-ld.ts)
        if (node.dateModified !== `${lastmod}T00:00:00+08:00`)
          fail(
            where,
            `Article.dateModified ${node.dateModified} ≠ lastmod ${lastmod}`
          );
        for (const img of node.image ?? [])
          if (!String(img).startsWith(`${SITE}/`))
            fail(where, `Article.image not absolute: ${img}`);
      }
      if (type === "Course") {
        const p = node.provider;
        if (p && (!p["@type"] || !p.name || !p.url))
          fail(where, "Course.provider should be inline (@type, name, url)");
      }
      if (type === "VideoGame" || type === "Course") {
        const offer = node.offers;
        if (offer && (offer.price !== "0" || !offer.priceCurrency))
          fail(where, `${type}.offers should be a free Offer (price "0")`);
      }
      if (type === "FAQPage") {
        const visible = doc.text.replace(/\s+/g, "");
        for (const q of node.mainEntity ?? []) {
          if (q["@type"] !== "Question" || !q.name || !q.acceptedAnswer?.text)
            fail(where, "FAQPage question without name / acceptedAnswer.text");
          else if (
            !visible.includes(q.name.replace(/\s+/g, "")) ||
            !visible.includes(q.acceptedAnswer.text.replace(/\s+/g, ""))
          )
            fail(where, `FAQ not visible on the page: ${q.name}`);
        }
      }
      if (type === "BreadcrumbList" || type === "ItemList")
        (node.itemListElement ?? []).forEach((li, i) => {
          if (li["@type"] !== "ListItem" || li.position !== i + 1)
            fail(
              where,
              `${type} item ${i + 1}: ListItem with position ${i + 1}`
            );
          if (type === "BreadcrumbList" && !String(li.item).startsWith(SITE))
            fail(where, `BreadcrumbList item ${i + 1} not a site URL`);
          // a typed item (courses, PDFs) or, for a list of pages that
          // have their own markup (/games), only its url
          if (
            type === "ItemList" &&
            !li.item?.["@type"] &&
            !String(li.url).startsWith(`${SITE}/`)
          )
            fail(where, `ItemList item ${i + 1}: no typed item or page url`);
        });
    }
  }
  for (const t of EXPECTED_LD[page] ?? [])
    if (!types.includes(t)) fail(where, `missing JSON-LD ${t}`);
  return types;
}

// ------------------------------------------------------------- content pages
/**
 * Content pages (SEO_PAGES `article`, docs/内容页开发.md): Article and
 * breadcrumbs, a long server-rendered text, diagrams that exist (WebP, with
 * width and height), a link to a lesson and to /ai, and — famous games —
 * the whole move list in the HTML.
 */
const checkedDiagrams = new Set();
/** Pictures of content pages: diagrams, printable previews, screenshots. */
const PICTURE = /^\/images\/(content|printables|guides)\//;
async function checkPictures(where, doc) {
  const pictures = doc.imgs.filter((i) => PICTURE.test(i.src ?? ""));
  if (!pictures.length)
    fail(where, "no picture (<img src=/images/content|printables|guides/…>)");
  for (const img of pictures) {
    if (!img.width || !img.height)
      fail(where, `picture without width / height: ${img.src}`);
    if (checkedDiagrams.has(img.src)) continue;
    checkedDiagrams.add(img.src);
    const { res } = await get(BASE + img.src);
    if (res.status !== 200 || res.headers.get("content-type") !== "image/webp")
      fail(
        where,
        `picture ${img.src}: ${res.status} ${res.headers.get("content-type")}`
      );
  }
}

async function checkArticle(where, page, locale, doc, ld) {
  for (const t of ["Article", "BreadcrumbList"])
    if (!ld.includes(t)) fail(where, `missing JSON-LD ${t}`);
  const length = [...doc.text].length;
  if (length < (locale === "zh" ? 1200 : locale === "ja" ? 1800 : 5000))
    fail(where, `article text only ${length} characters`);
  await checkPictures(where, doc);
  const paths = doc.hrefs.map((h) => {
    const p = h.replace(SITE, "").split(/[?#]/)[0];
    return p.replace(/^\/(?:zh|ja)(?=\/|$)/, "") || "/";
  });
  if (
    !paths.some(
      (p) =>
        p === "/learn/xiangqi" || p === "/learn/chess" || p === "/learn/shogi"
    )
  )
    fail(
      where,
      "no link to a lesson (/learn/xiangqi, /learn/chess or /learn/shogi)"
    );
  if (!paths.includes("/ai")) fail(where, "no link to /ai");
  if (page.article.plies !== undefined && doc.plies !== page.article.plies)
    fail(
      where,
      `move list has ${doc.plies} plies (want ${page.article.plies})`
    );
}

/**
 * Collection pages (SEO_PAGES `collection`: /printables): the list of files
 * in the structured data, a text worth reading, previews with sizes.
 */
async function checkCollection(where, page, locale, doc, ld) {
  for (const t of ["CollectionPage", "ItemList", "BreadcrumbList"])
    if (!ld.includes(t)) fail(where, `missing JSON-LD ${t}`);
  const length = [...doc.text].length;
  if (length < (locale === "zh" ? 800 : locale === "ja" ? 1100 : 3000))
    fail(where, `collection text only ${length} characters`);
  await checkPictures(where, doc);
  if (page.collection.of === "files") {
    if (!doc.hrefs.some((h) => h.startsWith("/printables/")))
      fail(where, "no PDF linked");
    return;
  }
  // /games: a link to every famous game, and all of them in the ItemList
  const games = SEO_PAGES.filter((p) => p.path.startsWith("/games/"));
  const linked = new Set(
    doc.hrefs.map((h) =>
      h
        .replace(SITE, "")
        .split(/[?#]/)[0]
        .replace(/^\/(?:zh|ja)(?=\/)/, "")
    )
  );
  for (const g of games)
    if (!linked.has(g.path)) fail(where, `no link to ${g.path}`);
  const listed = doc.ld
    .flatMap((raw) => {
      try {
        const data = JSON.parse(raw);
        return Array.isArray(data) ? data : [data];
      } catch {
        return [];
      }
    })
    .filter((n) => n["@type"] === "ItemList")
    .flatMap((n) => n.itemListElement ?? []);
  if (listed.length !== games.length)
    fail(where, `ItemList has ${listed.length} games (want ${games.length})`);
}

/** Every PDF a page links: 200, application/pdf, cached. */
const checkedFiles = new Map();
async function checkFiles(where, doc) {
  // (PDFs on other sites, like the official rules, are theirs)
  const own = doc.hrefs.filter(
    (h) => h.endsWith(".pdf") && !/^https?:/.test(h)
  );
  for (const href of new Set(own)) {
    if (!href.startsWith("/printables/")) {
      fail(where, `PDF outside /printables/: ${href}`);
      continue;
    }
    if (!checkedFiles.has(href))
      checkedFiles.set(
        href,
        fetch(BASE + href, { method: "HEAD", redirect: "manual" }).then(
          (res) => {
            const type = res.headers.get("content-type") ?? "";
            const cache = res.headers.get("cache-control") ?? "";
            if (res.status !== 200 || !type.startsWith("application/pdf"))
              return `PDF ${href}: ${res.status} ${type}`;
            if (!/max-age=\d+/.test(cache))
              return `PDF ${href}: no Cache-Control max-age (${cache})`;
            return null;
          }
        )
      );
    const problem = await checkedFiles.get(href);
    if (problem) fail(where, problem);
  }
}

// ------------------------------------------------------------- fetching
async function get(url, init) {
  const res = await fetch(url, { redirect: "manual", ...init });
  return {
    res,
    body: res.headers.get("content-type")?.startsWith("image/")
      ? Buffer.from(await res.arrayBuffer())
      : await res.text(),
  };
}

/** Width × height of a JPEG (SOF marker). */
function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) return null;
    const marker = buf[i + 1];
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xc3)
      return {
        height: buf.readUInt16BE(i + 5),
        width: buf.readUInt16BE(i + 7),
      };
    i += 2 + len;
  }
  return null;
}

const checkedImages = new Map();
async function checkImage(where, url) {
  if (!checkedImages.has(url))
    checkedImages.set(
      url,
      get(local(url)).then(({ res, body }) => {
        if (res.status !== 200) return `share image ${url}: ${res.status}`;
        const size = Buffer.isBuffer(body) ? jpegSize(body) : null;
        if (!size || size.width !== 1200 || size.height !== 630)
          return `share image ${url} is not a 1200×630 JPEG`;
        if (body.length > 300_000)
          return `share image ${url} is ${Math.round(body.length / 1000)} KB (WhatsApp / WeChat previews want < 300 KB)`;
        return null;
      })
    );
  const problem = await checkedImages.get(url);
  if (problem) fail(where, problem);
}

// ------------------------------------------------------------- public pages
const rows = [];
const titles = new Map();
const descriptions = new Map();
for (const page of SEO_PAGES)
  for (const locale of pageLocales(page)) {
    const pageLangs = pageLocales(page);
    const url = localized(page.path, locale);
    const where = url;
    const { res, body } = await get(BASE + url, {
      headers: { "accept-language": ACCEPT[locale] },
    });
    if (res.status !== 200) {
      fail(where, `status ${res.status} ${res.headers.get("location") ?? ""}`);
      continue;
    }
    const doc = parse(body);
    const title = doc.titles[0];
    const description = metaOf(doc, "description");
    const canonical = doc.links.find((l) => l.rel === "canonical")?.href;
    const expected = absolute(page.path, locale);
    if (doc.lang !== HTML_LANG[locale])
      fail(where, `<html lang="${doc.lang}">`);
    if (!title) fail(where, "no <title>");
    else {
      const len = [...title].length;
      // With the brand suffix: Google shows about 60 characters / 30 CJK chars
      // (docs/SEO.md §2); a little over is fine, more gets rewritten.
      if (locale === "zh" || locale === "ja" ? len > 32 : len > 65)
        warn(where, `title is long (${len}): ${title}`);
      if (titles.has(title)) fail(where, `same title as ${titles.get(title)}`);
      titles.set(title, where);
    }
    if (!description) fail(where, "no meta description");
    else {
      const len = [...description].length;
      // Google cuts descriptions at about 155–160 characters (docs/SEO.md §2).
      if ((locale === "en" || locale === "ja") && len > 160)
        fail(where, `description is ${len} characters (max 160)`);
      else if (
        locale === "zh"
          ? len < 30 || len > 80
          : locale === "ja"
            ? len < 40 || len > 110
            : len < 70
      )
        warn(where, `description length ${len}`);
      if (descriptions.has(description))
        fail(where, `same description as ${descriptions.get(description)}`);
      descriptions.set(description, where);
    }
    if (canonical !== expected)
      fail(where, `canonical ${canonical} ≠ ${expected}`);
    const alternates = Object.fromEntries(
      doc.links
        .filter((l) => l.rel === "alternate" && l.hreflang)
        .map((l) => [l.hreflang, l.href])
    );
    for (const l of pageLangs)
      if (alternates[l] !== absolute(page.path, l))
        fail(where, `hreflang ${l} = ${alternates[l]}`);
    if (!page.ja && alternates.ja)
      fail(where, `unexpected hreflang ja on non-JA page: ${alternates.ja}`);
    if (alternates["x-default"] !== absolute(page.path, DEFAULT_LOCALE))
      fail(where, `hreflang x-default = ${alternates["x-default"]}`);
    const robots = metaOf(doc, "robots") ?? "";
    if (/noindex/.test(robots)) fail(where, `robots "${robots}"`);
    // Open Graph / Twitter
    for (const key of [
      "og:title",
      "og:description",
      "og:image",
      "og:image:alt",
      "og:type",
      "og:site_name",
      "twitter:card",
      "twitter:title",
      "twitter:description",
      "twitter:image",
    ])
      if (!metaOf(doc, key)) fail(where, `no ${key}`);
    if (metaOf(doc, "og:url") !== expected) fail(where, `og:url ≠ canonical`);
    if (metaOf(doc, "og:locale") !== OG_LOCALE[locale])
      fail(where, `og:locale ${metaOf(doc, "og:locale")}`);
    if (metaOf(doc, "twitter:card") !== "summary_large_image")
      fail(where, "twitter:card is not summary_large_image");
    const image = metaOf(doc, "og:image");
    if (image) {
      if (!image.startsWith(`${SITE}/`))
        fail(where, `og:image not absolute: ${image}`);
      else await checkImage(where, image);
      if (metaOf(doc, "twitter:image") !== image)
        fail(where, "twitter:image ≠ og:image");
    }
    // content
    const h1 = doc.headings.filter((h) => h.level === 1);
    if (h1.length !== 1) fail(where, `${h1.length} <h1> (want 1)`);
    else if (!h1[0].text) fail(where, "empty <h1>");
    let previous = 0;
    for (const h of doc.headings) {
      if (previous && h.level > previous + 1)
        warn(
          where,
          `heading skips a level: h${previous} → h${h.level} "${h.text}"`
        );
      previous = h.level;
    }
    const textLength = [...doc.text].length;
    // (Chinese says the same in about half the characters; Japanese between zh & en)
    const minText = locale === "zh" ? 180 : locale === "ja" ? 240 : 350;
    if (textLength < minText)
      fail(where, `only ${textLength} characters of server-rendered text`);
    for (const img of doc.imgs)
      if (img.alt === undefined)
        fail(where, `<img> without alt: ${img.src?.slice(0, 60)}`);
    const ld = checkLd(where, doc.ld, doc, page.path);
    if (page.article) await checkArticle(where, page, locale, doc, ld);
    if (page.collection) await checkCollection(where, page, locale, doc, ld);
    // /ai is ssr:false: its server summary links to the content pages.
    if (page.path === "/ai") {
      const paths = doc.hrefs.map(
        (h) =>
          h
            .replace(SITE, "")
            .split(/[?#]/)[0]
            .replace(/^\/(?:zh|ja)(?=\/|$)/, "") || "/"
      );
      for (const p of [
        "/rules/xiangqi",
        "/rules/chess",
        "/checkmates/xiangqi",
        "/puzzles",
        "/games",
      ])
        if (!paths.includes(p)) fail(where, `no link to ${p}`);
    }
    await checkFiles(where, doc);
    rows.push({
      page: url,
      title,
      h1: h1[0]?.text,
      text: textLength,
      jsonLd: ld.join(", "),
      og: image?.replace(`${SITE}/images/og/`, ""),
    });
  }

// ------------------------------------------------------------- language redirects
{
  const expect = async (where, url, headers, status, location) => {
    const { res } = await get(BASE + url, { headers });
    const got = res.headers.get("location");
    if (res.status !== status || (location !== undefined && got !== location))
      fail(
        where,
        `${url} → ${res.status} ${got ?? ""} (expected ${status} ${location ?? ""})`
      );
  };
  for (const page of SEO_PAGES) {
    const old = page.path === "/" ? "/en" : `/en${page.path}`;
    // old English address (shared links, the old index) → the new one, for good
    await expect(
      "redirects",
      old,
      { "accept-language": ACCEPT.zh },
      301,
      page.path
    );
    // a Chinese browser opening an English address → the Chinese page
    await expect(
      "redirects",
      page.path,
      { "accept-language": ACCEPT.zh },
      302,
      localized(page.path, "zh")
    );
    // a crawler (no Accept-Language) → the English page as is
    await expect("redirects", page.path, {}, 200);
  }
  // one address per page: a trailing slash is a permanent redirect (not 307)
  await expect("redirects", "/learn/", {}, 301, "/learn");
  await expect("redirects", "/zh/", {}, 301, "/zh");
  await expect("redirects", "/ja/", {}, 301, "/ja");
  // capitals: public pages 301 to lowercase (room codes keep theirs)
  await expect("redirects", "/Rules/Chess", {}, 301, "/rules/chess");
  await expect("redirects", "/ZH/learn", {}, 301, "/zh/learn");
  await expect("redirects", "/JA/about", {}, 301, "/ja/about");
  await expect("redirects", "/en/r/7K3P?watch=1", {}, 301, "/r/7K3P?watch=1");
  await expect(
    "redirects",
    "/r/7K3P?watch=1",
    { "accept-language": ACCEPT.zh },
    302,
    "/zh/r/7K3P?watch=1"
  );
  // Japanese redirects & anti-loop guards:
  // 1) ja-JP on a JA-supported page → 302 /ja/...
  await expect(
    "redirects",
    "/about",
    { "accept-language": ACCEPT.ja },
    302,
    "/ja/about"
  );
  // 2) ja-JP or ja cookie on an untranslated EN article → 200 (no redirect loop!)
  await expect(
    "redirects",
    "/players/paul-morphy",
    { "accept-language": ACCEPT.ja },
    200
  );
  await expect(
    "redirects",
    "/players/paul-morphy",
    { cookie: "INTLAYER_LOCALE=ja" },
    200
  );
  // 3) direct /ja/<untranslated> → 302 back to English without overwriting cookie
  await expect(
    "redirects",
    "/ja/players/paul-morphy",
    { cookie: "INTLAYER_LOCALE=ja" },
    302,
    "/players/paul-morphy"
  );
  // the language picked in the header wins over the browser's
  await expect(
    "redirects",
    "/learn",
    { "accept-language": ACCEPT.zh, cookie: "INTLAYER_LOCALE=en" },
    200
  );
  await expect(
    "redirects",
    "/learn",
    { "accept-language": ACCEPT.en, cookie: "INTLAYER_LOCALE=zh" },
    302,
    "/zh/learn"
  );
}

// ------------------------------------------------------------- noindex pages
for (const url of NOINDEX_PAGES) {
  const { res, body } = await get(BASE + url);
  if (res.status >= 300 && res.status < 400) continue; // redirected (to sign-in…)
  const doc = parse(body);
  const robots = metaOf(doc, "robots") ?? "";
  if (!/noindex/.test(robots))
    fail(url, `not noindex (robots "${robots}", status ${res.status})`);
  if (doc.links.some((l) => l.rel === "canonical"))
    fail(url, "noindex page with a canonical");
}
// ------------------------------------------------------------- embeds
// The 每日一题 widget (lib/embed.ts): any site may frame it, nothing else may;
// today's puzzle in the HTML; a followed credit link to /puzzles; no cookie;
// no language redirect.
for (const [url, locale, variant] of [
  ["/embed/puzzle?variant=chess", "en", "chess"],
  ["/embed/puzzle?variant=xiangqi", "en", "xiangqi"],
  ["/zh/embed/puzzle?variant=xiangqi", "zh", "xiangqi"],
  ["/zh/embed/puzzle", "zh", "chess"],
  ["/ja/embed/puzzle?variant=chess", "ja", "chess"],
]) {
  // a browser of the other language: still no redirect
  const { res, body } = await get(BASE + url, {
    headers: { "accept-language": ACCEPT[locale === "en" ? "zh" : "en"] },
  });
  if (res.status !== 200) {
    fail(url, `status ${res.status}`);
    continue;
  }
  const h = res.headers;
  if (h.get("x-frame-options")) fail(url, "X-Frame-Options on an embed");
  if (!/frame-ancestors \*/.test(h.get("content-security-policy") ?? ""))
    fail(url, `CSP ${h.get("content-security-policy")}`);
  if (!/noindex/.test(h.get("x-robots-tag") ?? ""))
    fail(url, "no X-Robots-Tag: noindex");
  if (h.get("set-cookie")) fail(url, `sets a cookie: ${h.get("set-cookie")}`);
  const doc = parse(body);
  if (doc.dir !== "ltr") fail(url, `wrong <html dir="${doc.dir}">`);
  if (doc.lang !== HTML_LANG[locale])
    fail(url, `wrong <html lang="${doc.lang}">`);
  if (!new RegExp(`data-island="embed-${variant}"`).test(body))
    fail(url, `no ${variant} board`);
  const credit = body.match(/<a [^>]*data-testid="embed-credit"[^>]*>/)?.[0];
  if (!credit) fail(url, "no credit link");
  else {
    const href = credit.match(/href="([^"]+)"/)?.[1];
    if (href !== localized("/puzzles", locale))
      fail(url, `credit links to ${href}`);
    if (!/target="_blank"/.test(credit)) fail(url, "credit not in a new tab");
    if (/nofollow/.test(credit)) fail(url, "credit link is nofollow");
  }
  // the site header / footer are not in the widget
  if (/<footer[^>]*>[\s\S]*?\/privacy/.test(body))
    fail(url, "site footer in the widget");
}
// The code to copy (/puzzles, /press): the iframe, then a plain-text credit
// line whose link says only the brand (lib/embed.ts embedCode).
for (const [url, locale] of [
  ["/puzzles", "en"],
  ["/zh/puzzles", "zh"],
  ["/press", "en"],
  ["/zh/press", "zh"],
]) {
  const { body } = await get(BASE + url, {
    headers: { "accept-language": ACCEPT[locale] },
  });
  const text = body
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"');
  const want =
    locale === "zh"
      ? '</iframe>\n<p>每日一题来自<a href="https://papergenerals.com/zh/puzzles">纸上谈兵</a></p>'
      : '</iframe>\n<p>Daily puzzle by <a href="https://papergenerals.com/puzzles">Paper Generals</a></p>';
  const n = text.split(want).length - 1;
  if (n !== 2) fail(url, `embed code with the credit line: ${n} of 2`);
}
// the press kit's zip (made by the build from public/press/: plugins/press-zip.ts)
{
  const kit = JSON.parse(
    fs.readFileSync(
      path.join(webDir, "src/components/features/press/press-kit.json"),
      "utf8"
    )
  );
  const res = await fetch(`${BASE}/press/paper-generals-press-kit.zip`, {
    redirect: "manual",
  });
  const size = (await res.arrayBuffer()).byteLength;
  if (res.status !== 200) fail("/press zip", `status ${res.status}`);
  else if (size !== kit.zip)
    fail(
      "/press zip",
      `${size} bytes, press-kit.json says ${kit.zip} (run scripts/press-kit.mjs --only zip)`
    );
}
// the open Forest piece set (/pieces): the zip (made by the build from
// public/pieces/: plugins/press-zip.ts) and a few of the SVG files (CORS)
{
  const pack = JSON.parse(
    fs.readFileSync(
      path.join(webDir, "src/components/features/pieces/pieces.json"),
      "utf8"
    )
  );
  const res = await fetch(`${BASE}/pieces/paper-generals-forest-pieces.zip`, {
    redirect: "manual",
  });
  const size = (await res.arrayBuffer()).byteLength;
  if (res.status !== 200) fail("/pieces zip", `status ${res.status}`);
  else if (size !== pack.zip)
    fail(
      "/pieces zip",
      `${size} bytes, pieces.json says ${pack.zip} (run tools/piece-export/forest-pack.mjs)`
    );
  for (const f of [
    "chess/forest/wK.svg",
    "chess/forest-bw/bP.svg",
    "xiangqi/forest/red_king.svg",
    "xiangqi/forest-hanzi/black_pawn.svg",
    "LICENSE.txt",
  ]) {
    const r = await fetch(`${BASE}/pieces/${f}`, { redirect: "manual" });
    const n = (await r.arrayBuffer()).byteLength;
    if (r.status !== 200) fail(`/pieces/${f}`, `status ${r.status}`);
    else if (n !== pack.files[f])
      fail(`/pieces/${f}`, `${n} bytes, pieces.json says ${pack.files[f]}`);
    if (f.endsWith(".svg") && !/svg/.test(r.headers.get("content-type") ?? ""))
      fail(`/pieces/${f}`, `content-type ${r.headers.get("content-type")}`);
  }
}
// every other page stays unframeable
for (const url of [
  "/",
  "/zh",
  "/puzzles",
  "/zh/puzzles",
  "/press",
  "/r/7K3P",
]) {
  const { res } = await get(BASE + url, {
    headers: { "accept-language": ACCEPT.en },
  });
  if (res.headers.get("x-frame-options") !== "DENY")
    fail(url, `X-Frame-Options ${res.headers.get("x-frame-options")}`);
  if (
    !/frame-ancestors 'none'/.test(
      res.headers.get("content-security-policy") ?? ""
    )
  )
    fail(url, "framing not forbidden");
}

// a game that doesn't exist: a real 404 status (the page is noindex too)
for (const url of ["/learn/foo", "/zh/learn/foo"]) {
  const { res } = await get(BASE + url);
  if (res.status !== 404) fail(url, `status ${res.status} (expected 404)`);
}
{
  const { res, body } = await get(`${BASE}/offline`);
  if (res.status === 200 && !/<meta name="robots" content="noindex/.test(body))
    fail("/offline", "not noindex");
}

// ------------------------------------------------------------- sitemap
const expectedUrls = new Set(
  SEO_PAGES.flatMap((p) => pageLocales(p).map((l) => absolute(p.path, l)))
);
{
  const { res, body } = await get(`${BASE}/sitemap.xml`);
  if (res.status !== 200) fail("/sitemap.xml", `status ${res.status}`);
  else {
    if (!/xml/.test(res.headers.get("content-type") ?? ""))
      fail("/sitemap.xml", `content-type ${res.headers.get("content-type")}`);
    const entries = [...body.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(
      (m) => m[1]
    );
    const locs = new Set();
    for (const e of entries) {
      const loc = e.match(/<loc>([^<]+)<\/loc>/)?.[1];
      locs.add(loc);
      if (!expectedUrls.has(loc)) fail("/sitemap.xml", `unexpected ${loc}`);
      if (!/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(e))
        fail("/sitemap.xml", `${loc} without lastmod`);
      const alts = [...e.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)];
      const page = SEO_PAGES.find((p) =>
        pageLocales(p).some((l) => absolute(p.path, l) === loc)
      );
      if (page) {
        const expectedLangs = [...pageLocales(page), "x-default"];
        for (const l of expectedLangs) {
          const href = alts.find((a) => a[1] === l)?.[2];
          if (
            href !== absolute(page.path, l === "x-default" ? DEFAULT_LOCALE : l)
          )
            fail("/sitemap.xml", `${loc}: hreflang ${l} = ${href}`);
        }
        if (!page.ja && alts.some((a) => a[1] === "ja"))
          fail("/sitemap.xml", `${loc}: unexpected hreflang ja`);
      }
    }
    for (const u of expectedUrls)
      if (!locs.has(u)) fail("/sitemap.xml", `missing ${u}`);
  }
}

// ------------------------------------------------------------- routes ↔ registry
{
  const root = path.join(webDir, "src/routes/{-$locale}");
  const walk = (dir) =>
    fs
      .readdirSync(dir, { withFileTypes: true })
      .flatMap((d) =>
        d.isDirectory()
          ? walk(path.join(dir, d.name))
          : [path.join(dir, d.name)]
      );
  const publicPaths = new Set(SEO_PAGES.map((p) => p.path));
  for (const file of walk(root)) {
    const rel = path.relative(root, file);
    if (!/\.tsx?$/.test(rel) || rel.endsWith(".content.ts")) continue;
    let route = `/${rel.replace(/\.tsx?$/, "")}`
      .replace(/\/\([^)]+\)/g, "") // pathless groups
      .replace(/\./g, "/") // r.$code → r/$code
      .replace(/\/(index|route)$/, "")
      .replace(/\$variant$/, "*");
    if (route === "") route = "/";
    if (route === "/$") continue; // the 404 catch-all
    if (route === "/learn/*") {
      for (const v of ["xiangqi", "chess", "shogi"])
        if (!publicPaths.has(`/learn/${v}`))
          fail("routes", `/learn/${v} not in seo-pages.ts`);
      continue;
    }
    const isPublic = publicPaths.has(route);
    const isNoindex = NOINDEX_PREFIXES.some(
      (p) =>
        route === p ||
        route.startsWith(p.endsWith("/") ? p : `${p}/`) ||
        `${route}/`.startsWith(p)
    );
    if (!isPublic && !isNoindex && route !== "/")
      fail(
        "routes",
        `${rel}: ${route} is neither in SEO_PAGES nor NOINDEX_PREFIXES (src/lib/seo-pages.ts)`
      );
  }
}

// ------------------------------------------------------------- robots.txt
{
  const { res, body } = await get(`${BASE}/robots.txt`);
  if (res.status !== 200) fail("/robots.txt", `status ${res.status}`);
  else {
    const rules = [];
    let star = false;
    for (const line of body
      .split("\n")
      .map((l) => l.replace(/#.*/, "").trim())) {
      const [k, ...v] = line.split(":");
      const value = v.join(":").trim();
      if (/^user-agent$/i.test(k)) star = value === "*";
      else if (star && /^(allow|disallow)$/i.test(k) && value)
        rules.push({ allow: /^allow$/i.test(k), path: value });
    }
    const allowed = (p) => {
      const hit = rules
        .filter((r) => p.startsWith(r.path))
        .sort(
          (a, b) =>
            b.path.length - a.path.length || Number(b.allow) - Number(a.allow)
        )[0];
      return hit ? hit.allow : true;
    };
    for (const page of SEO_PAGES)
      for (const l of pageLocales(page))
        if (!allowed(localized(page.path, l)))
          fail(
            "/robots.txt",
            `blocks the public page ${localized(page.path, l)}`
          );
    for (const p of NOINDEX_PREFIXES.filter((p) => p !== "/embed/"))
      for (const l of p === "/offline" ? [DEFAULT_LOCALE] : LOCALES)
        // one offline page for all
        if (allowed(localized(p, l)))
          fail("/robots.txt", `doesn't disallow ${localized(p, l)}`);
    // The iframe widgets are noindex by meta / header: crawlers must be let in.
    for (const p of ["/embed/puzzle", "/zh/embed/puzzle", "/ja/embed/puzzle"])
      if (!allowed(p))
        fail("/robots.txt", `blocks ${p} (its noindex can't be read)`);
    // Old English addresses must stay crawlable: they 301 to the new ones.
    for (const page of SEO_PAGES) {
      const old = page.path === "/" ? "/en" : `/en${page.path}`;
      if (!allowed(old))
        fail("/robots.txt", `blocks ${old} (its 301 can't be followed)`);
    }
    for (const p of ["/panel", "/api/", "/llms.txt", "/sitemap.xml"])
      if (allowed(p) !== !/^\/(panel|api)/.test(p))
        fail(
          "/robots.txt",
          `${p} should be ${allowed(p) ? "disallowed" : "allowed"}`
        );
    if (!body.includes(`Sitemap: ${SITE}/sitemap.xml`))
      fail("/robots.txt", "no Sitemap line");
  }
}

// ------------------------------------------------------------- IndexNow
// The key file the cron's submissions point to (src/server/indexnow.ts):
// /<key>.txt holding just the key; and Bing's crawler gets the pages.
{
  const key = /INDEXNOW_KEY = "([0-9a-f]{32})"/.exec(
    fs.readFileSync(path.join(webDir, "src/server/indexnow.ts"), "utf8")
  )?.[1];
  if (!key)
    fail("IndexNow", "no 32-hex INDEXNOW_KEY in src/server/indexnow.ts");
  else {
    const { res, body } = await get(`${BASE}/${key}.txt`);
    if (res.status !== 200) fail(`/${key}.txt`, `status ${res.status}`);
    else if (body.trim() !== key)
      fail(`/${key}.txt`, "doesn't hold exactly the key");
  }
  const bingbot =
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36";
  for (const p of ["/", "/zh", "/ja"]) {
    const { res } = await get(BASE + p, { headers: { "user-agent": bingbot } });
    if (res.status !== 200) fail(p, `bingbot gets ${res.status}`);
  }
}

// ------------------------------------------------------------- llms.txt
for (const file of ["/llms.txt", "/llms-full.txt"]) {
  const { res, body } = await get(BASE + file);
  if (res.status !== 200) {
    fail(file, `status ${res.status}`);
    continue;
  }
  if (!(res.headers.get("content-type") ?? "").startsWith("text/plain"))
    fail(file, `content-type ${res.headers.get("content-type")}`);
  if (!body.startsWith("# Paper Generals"))
    fail(file, "doesn't start with the site name (# H1)");
  for (const u of expectedUrls)
    if (
      !body.includes(`${u})`) &&
      !body.includes(`${u} `) &&
      !body.includes(`${u}\n`)
    )
      fail(file, `doesn't link ${u}`);
  for (const m of body.matchAll(/\]\((https:\/\/papergenerals\.com[^)]*)\)/g)) {
    const u = m[1];
    if (!expectedUrls.has(u) && !/\/(llms-full\.txt|sitemap\.xml)$/.test(u))
      fail(file, `links ${u}, not a public page`);
  }
  if (file === "/llms.txt" && !/^> /m.test(body))
    fail(file, "no > summary line");
}

// ------------------------------------------------------------- report
if (JSON_OUT) {
  console.log(
    JSON.stringify({ base: BASE, rows, failures, warnings }, null, 2)
  );
} else {
  console.log(`SEO check of ${BASE}\n`);
  console.table(rows);
  for (const w of warnings) console.log(`  ! ${w}`);
  for (const f of failures) console.log(`  ✗ ${f}`);
  console.log(
    failures.length
      ? `\n${failures.length} failed, ${warnings.length} warnings`
      : `\nall checks passed (${rows.length} pages, ${warnings.length} warnings)`
  );
}
process.exit(failures.length ? 1 : 0);
