import { createFileRoute, notFound } from "@tanstack/react-router";
import { CHEAT_SHEETS } from "@/components/features/printables/cheat-sheets";
import { PrintSheets } from "@/components/features/printables/print-sheets";
import { type Paper, PAPERS, printableById } from "@/content/printables";

/**
 * Unlisted: the printed pages of one printable of /printables, at A4 or
 * Letter size, for scripts/printables.mjs (PDFs + preview pictures).
 * `?id=xiangqi-print-and-play&paper=letter`, `&preview=1` lays the preview
 * pages side by side. docs/内容页开发.md §9.
 */
export const Route = createFileRoute("/{-$locale}/dev/print")({
  // Internal tool: only available in development builds.
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  validateSearch: (s: Record<string, unknown>) => ({
    id: typeof s.id === "string" ? s.id : "xiangqi-print-and-play",
    paper: (PAPERS as readonly unknown[]).includes(s.paper)
      ? (s.paper as Paper)
      : "a4",
    preview: [1, true, "1", "true"].includes(s.preview as never),
  }),
  head: () => ({
    meta: [
      { title: "Printables · Paper Generals" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  ssr: false,
  component: PrintPage,
});

function PrintPage() {
  const { id, paper, preview } = Route.useSearch();
  const item = printableById(id);
  if (!item) return <p className="p-8">No printable “{id}”.</p>;
  const sheets = preview
    ? item.preview.map((i) => item.sheets[i]!)
    : item.sheets;
  return (
    <div>
      <style>{PRINT_CSS}</style>
      <PrintSheets
        extra={CHEAT_SHEETS}
        lang={item.lang ?? "zh"}
        paper={paper}
        preview={preview}
        sheets={sheets}
      />
    </div>
  );
}

const PRINT_CSS = `
@page { margin: 0; }
#pg-print { display: flex; flex-direction: column; align-items: flex-start; gap: 0; }
.pg-print-page { background: #fff; overflow: hidden; break-after: page; page-break-after: always; }
.pg-print-page:last-child { break-after: auto; page-break-after: auto; }
#pg-print.pg-print-preview { flex-direction: row; gap: 6mm; padding: 4mm; background: #e9e4da; width: max-content; }
#pg-print.pg-print-preview .pg-print-page { box-shadow: 0 1mm 3mm rgb(60 50 30 / 0.25); }
`;
