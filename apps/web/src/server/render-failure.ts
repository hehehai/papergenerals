/**
 * A page whose component threw while the server rendered it (docs/SEO.md
 * 「错误页和状态码」).
 *
 * TanStack Start answers 500 by itself when a loader / beforeLoad throws.
 * A component that throws during the render is different: React gives up
 * on the nearest <Suspense> boundary (marked `<!--$!-->`), leaves it to the
 * browser, and the response — already started — stays 200. The browser then
 * shows the error page, and a crawler would index that page as 200.
 *
 * For crawlers TanStack waits for the whole render before answering
 * (isbot → `allReady`), so the body can be read here without losing
 * streaming for people: a marked boundary makes it a 500 (noindex is added
 * by src/server.ts). No page of the site has the marker when it renders
 * normally (checked over every page, including the ssr: false ones).
 */

/** Search engines, link previews, SEO tools (the main ones; TanStack uses isbot). */
const CRAWLER =
  /bot\b|bot\/|crawl|spider|slurp|google-inspectiontool|googleother|bingpreview|facebookexternalhit|embedly|lighthouse|baiduspider|yandex|duckduckgo|petalbot|bytespider/i;

export function isCrawler(request: Request): boolean {
  return CRAWLER.test(request.headers.get("user-agent") ?? "");
}

/** React's marker of a boundary whose server render threw. */
const CLIENT_RENDERED_BOUNDARY = "<!--$!-->";

export async function failedRenderAsError(
  request: Request,
  response: Response
): Promise<Response> {
  if (
    response.status !== 200 ||
    request.method !== "GET" ||
    !isCrawler(request) ||
    !response.headers.get("content-type")?.includes("text/html")
  )
    return response;
  const html = await response.text();
  const init = {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  };
  if (!html.includes(CLIENT_RENDERED_BOUNDARY)) return new Response(html, init);
  console.error("page failed to render on the server", request.url);
  return new Response(html, {
    ...init,
    status: 500,
    statusText: "Internal Server Error",
  });
}
