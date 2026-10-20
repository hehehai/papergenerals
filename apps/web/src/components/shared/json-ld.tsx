import { jsonLdText } from "@/lib/json-ld";

/**
 * Structured data rendered with the page (server-rendered, so crawlers that
 * don't run JavaScript read it too). For data built from the page's own
 * dictionary; site-wide data is in the root head.
 */
export function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[];
}) {
  return (
    <script
      // JSON with `<` escaped (no markup can break out of the script)
      dangerouslySetInnerHTML={{ __html: jsonLdText(data) }}
      type="application/ld+json"
    />
  );
}
