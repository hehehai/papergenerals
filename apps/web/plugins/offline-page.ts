/**
 * /offline.html: what the service worker shows for a page that was never
 * opened before and can't be loaded now. One static page for both
 * languages (Chinese under /zh/…, English without a prefix — picked from the
 * address it stands in for), the site's CSS (fonts, paper) and hand-drawn SVG; links to the two
 * things that work offline. Words come from pwa.content.ts `offlinePage`.
 */

export interface OfflineWords {
  title: string;
  text: string;
  ai: string;
  learn: string;
  retry: string;
}

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!
  );

export function offlineHtml({
  css,
  words,
}: {
  css: string[];
  words: Record<"zh" | "en" | "ja", OfflineWords>;
}): string {
  const en = words.en;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#f4efe3">
<title>${esc(en.title)} · Paper Generals</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
${css.map((href) => `<link rel="stylesheet" href="${href}">`).join("\n")}
<script>
(function () {
  var W = ${JSON.stringify(words)};
  var zh = /^\\/zh(\\/|$)/.test(location.pathname);
  var ja = /^\\/ja(\\/|$)/.test(location.pathname);
  var w = zh ? W.zh : ja ? W.ja : W.en;
  document.documentElement.lang = zh ? "zh-CN" : ja ? "ja" : "en";
  document.title = w.title + (zh ? " · 纸上谈兵" : " · Paper Generals");
  document.addEventListener("DOMContentLoaded", function () {
    var p = zh ? "/zh" : ja ? "/ja" : "";
    document.querySelectorAll("[data-w]").forEach(function (el) {
      el.textContent = w[el.getAttribute("data-w")];
    });
    document.getElementById("ai").href = p + "/ai";
    document.getElementById("learn").href = p + "/learn";
    document.getElementById("retry").addEventListener("click", function () {
      location.reload();
    });
  });
  addEventListener("online", function () { location.reload(); });
})();
</script>
<style>
  body { margin: 0; min-height: 100svh; display: grid; place-items: center; padding: 1.25rem; box-sizing: border-box; color: var(--dd-ink); }
  .card { position: relative; width: 100%; max-width: 27rem; padding: 2.25rem 1.5rem 1.6rem; background: var(--dd-white); transform: rotate(-0.8deg); box-shadow: var(--dd-shadow); text-align: center; }
  .card > svg.edge { position: absolute; inset: -3px; width: calc(100% + 6px); height: calc(100% + 6px); pointer-events: none; overflow: visible; }
  .tape { position: absolute; left: 50%; top: -12px; width: 84px; height: 24px; translate: -50% 0; rotate: -3deg; background: rgb(240 225 180 / 0.7); border-left: 2px dashed rgb(255 255 255 / 0.4); border-right: 2px dashed rgb(255 255 255 / 0.4); }
  h1 { margin: 0.6rem 0 0.25rem; font-family: var(--dd-font-brush); font-weight: 400; font-size: 2.3rem; line-height: 1.1; color: var(--dd-red-line); }
  p { margin: 0 auto; max-width: 22rem; font-family: var(--dd-font-cute); font-size: 1.1rem; line-height: 1.5; color: var(--dd-ink-soft); }
  .row { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.7rem; margin-top: 1.4rem; }
  .btn { flex: 1 1 9rem; display: inline-flex; align-items: center; justify-content: center; min-height: 3rem; padding: 0.4rem 1rem; font-family: var(--dd-font-cute); font-size: 1.2rem; color: var(--dd-ink); text-decoration: none; border: 2px solid currentColor; border-radius: var(--dd-wobble); cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .btn span { color: var(--dd-ink); }
  .ai { color: #4a3a80; background: repeating-linear-gradient(-40deg, rgb(185 160 232 / 0.55) 0 2px, transparent 2px 7px), var(--dd-purple-light); }
  .learn { color: #3f6a2a; background: repeating-linear-gradient(-40deg, rgb(156 199 122 / 0.6) 0 2px, transparent 2px 7px), var(--dd-green-light); }
  .retry { margin-top: 1rem; background: none; border: 0; font-family: var(--dd-font-hand); font-size: 1.3rem; color: var(--dd-pencil); text-decoration: underline dashed var(--dd-red); text-underline-offset: 5px; cursor: pointer; }
  .btn:focus-visible, .retry:focus-visible { outline: 2px dashed var(--dd-blue); outline-offset: 4px; }
  .art { width: 9.5rem; height: auto; }
  @media (prefers-reduced-motion: no-preference) { .zz { animation: zz 2.4s ease-in-out infinite; } }
  @keyframes zz { 50% { transform: translateY(-4px); opacity: 0.55; } }
</style>
</head>
<body class="pg-paper-theme paper-grid">
<main class="card" role="main">
  <svg class="edge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M1.2 2.1C30 1.2 70 2.4 98.6 1.4 99.4 30 98.2 70 98.9 98.4 70 99.2 30 98 1.6 98.9.8 70 1.9 30 1.2 2.1Z" fill="none" stroke="#2f2b3a" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>
  <span class="tape" aria-hidden="true"></span>
  <svg class="art" viewBox="0 0 160 110" fill="none" aria-hidden="true">
    <path d="M38 86c-16 0-26-10-24-23 2-11 12-17 22-16 3-15 16-25 32-24 13 1 23 9 27 20 4-2 9-3 14-2 13 2 21 13 19 25-1 11-10 20-22 20H38Z" fill="#e6eafb" stroke="#232b6e" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M58 60q3-3 6 0M84 60q3-3 6 0" stroke="#232b6e" stroke-width="3" stroke-linecap="round"/>
    <path d="M68 72q6-4 12 0" stroke="#232b6e" stroke-width="3" stroke-linecap="round"/>
    <g class="zz" stroke="#8a9ae0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M118 14h10l-10 11h10"/><path d="M134 2h7l-7 8h7"/></g>
    <g transform="translate(8 92)" stroke-linecap="round"><path d="M0 8h34" stroke="#5a5560" stroke-width="2.6" stroke-dasharray="5 6"/><path d="M38 1l10 14M48 1L38 15" stroke="#e0572e" stroke-width="3"/></g>
  </svg>
  <h1 data-w="title">${esc(en.title)}</h1>
  <p data-w="text">${esc(en.text)}</p>
  <div class="row">
    <a class="btn ai" id="ai" href="/ai"><span data-w="ai">${esc(en.ai)}</span></a>
    <a class="btn learn" id="learn" href="/learn"><span data-w="learn">${esc(en.learn)}</span></a>
  </div>
  <button class="retry" id="retry" type="button" data-w="retry">${esc(en.retry)}</button>
</main>
</body>
</html>
`;
}
