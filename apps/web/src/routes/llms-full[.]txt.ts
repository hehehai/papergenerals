import { createFileRoute } from "@tanstack/react-router";
import { llmsFullTxt } from "@/lib/llms";

/** /llms-full.txt for AI assistants (lib/llms.ts, docs/SEO.md). */
export const Route = createFileRoute("/llms-full.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(llmsFullTxt(), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
            "X-Robots-Tag": "noindex",
          },
        }),
    },
  },
});
