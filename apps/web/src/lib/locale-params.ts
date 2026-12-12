import { locales } from "intlayer";

/**
 * `params` option for the `{-$locale}` route and its pathless children
 * ((app), (auth)).
 *
 * A first segment that is not one of our languages (`/xyz/...`, `/fr/...`)
 * is not a locale: `parse` returns false so the router skips that match and
 * reads the path without a prefix instead — it then ends in the 404 page
 * ((app)/$.tsx) with a 404 status. (Intlayer's guide checks this with
 * validatePrefix() in beforeLoad and redirects to /404; skipping keeps the
 * address and the status.)
 *
 * It has to be repeated on the pathless children because they share the
 * router's segment node with `{-$locale}`, and the last route to register
 * on a node sets its parse gate.
 */
export const localeParams = {
  parse: ({ locale }: { locale?: string }) =>
    (!locale
      ? { locale: undefined }
      : (locales as string[]).includes(locale)
        ? { locale }
        : false) as { locale?: string },
  stringify: ({ locale }: { locale?: string }) => ({
    locale: locale || undefined,
  }),
};
