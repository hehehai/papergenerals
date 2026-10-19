import { createFileRoute, Outlet } from "@tanstack/react-router";
import { localeParams } from "@/lib/locale-params";

/**
 * Optional locale segment for every user page: `/about` is Chinese (default,
 * no prefix), `/en/about` is English. /panel and /api live outside it and
 * stay Chinese-only.
 *
 * Detection (browser language, the INTLAYER_LOCALE cookie) and the redirects
 * it causes happen before the router, in src/server.ts.
 */
export const Route = createFileRoute("/{-$locale}")({
  params: localeParams,
  component: Outlet,
});
