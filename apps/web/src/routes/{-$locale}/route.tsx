import { createFileRoute, Outlet } from "@tanstack/react-router";
import { localeParams } from "@/lib/locale-params";

/**
 * Optional locale segment for every user page: `/about` is English (default,
 * no prefix), `/zh/about` is Chinese. /panel (Chinese only) and /api live
 * outside it.
 *
 * Detection (browser language, the INTLAYER_LOCALE cookie) and the redirects
 * it causes (old /en/... → 301, a Chinese browser → /zh/...) happen before
 * the router, in src/server.ts → src/locale-routing.ts.
 */
export const Route = createFileRoute("/{-$locale}")({
  params: localeParams,
  component: Outlet,
});
