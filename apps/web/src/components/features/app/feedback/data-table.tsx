import { formatDistanceToNow } from "date-fns";
import { ja, zhCN } from "date-fns/locale";
import { useHydrated } from "@tanstack/react-router";
import { useIntlayer, useLocale } from "react-intlayer";
import {
  getCoreRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@/lib/react-table";
import {
  DoodleBadge,
  DoodleButton,
  DoodleCard,
  DoodleLoader,
} from "@/components/doodle";
import { cn } from "@/lib/utils";
import { FeedbackRowActions } from "./row-actions";
import type { FeedbackRow, FeedbackStatus } from "./types";

interface FeedbackDataTableProps {
  data: FeedbackRow[];
  status: FeedbackStatus;
  defaultPageSize?: number;
  isLoading?: boolean;
  className?: string;
  onEdit: (feedback: FeedbackRow) => void;
}

/** The user's feedback as a simple list of paper slips, 10 per page. */
export function FeedbackDataTable({
  data,
  status,
  defaultPageSize = 10,
  isLoading,
  className,
  onEdit,
}: FeedbackDataTableProps) {
  const c = useIntlayer("feedback");
  const table = useReactTable({
    data,
    columns: [],
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getRowId: (row) => String(row.id),
    initialState: {
      pagination: { pageIndex: 0, pageSize: defaultPageSize },
    },
  });

  const { pageIndex } = table.getState().pagination;
  const totalPages = table.getPageCount();

  if (isLoading || data.length === 0) {
    return (
      <DoodleCard
        className={cn("px-6 py-12 text-center", className)}
        shadow={false}
        tone="ghost"
      >
        {isLoading ? (
          <DoodleLoader className="text-2xl" label={c.loading.value} />
        ) : (
          <p className="font-hand text-2xl text-faint">{c.empty}</p>
        )}
      </DoodleCard>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <ul className="space-y-4">
        {table.getRowModel().rows.map((row) => (
          <li key={row.id}>
            <FeedbackItem
              feedback={row.original}
              onEdit={onEdit}
              showStatus={status === "ALL"}
            />
          </li>
        ))}
      </ul>

      {totalPages > 1 && (
        <nav
          aria-label={c.pagination.value}
          className="flex flex-wrap items-center justify-between gap-3 pt-1"
        >
          <p className="font-cute text-pencil-muted">
            {c.total({ count: table.getRowCount() })}
          </p>
          <div className="flex items-center gap-3">
            <DoodleButton
              disabled={!table.getCanPreviousPage()}
              onClick={() => table.previousPage()}
              size="sm"
            >
              {c.prev}
            </DoodleButton>
            <span className="font-cute text-pencil-muted text-sm">
              {c.pageOf({ page: pageIndex + 1, pages: totalPages })}
            </span>
            <DoodleButton
              disabled={!table.getCanNextPage()}
              onClick={() => table.nextPage()}
              size="sm"
            >
              {c.next}
            </DoodleButton>
          </div>
        </nav>
      )}
    </div>
  );
}

function FeedbackItem({
  feedback,
  showStatus,
  onEdit,
}: {
  feedback: FeedbackRow;
  showStatus: boolean;
  onEdit: (feedback: FeedbackRow) => void;
}) {
  const c = useIntlayer("feedback");
  const { title, content, snapshots, replyContent, createdAt } = feedback;
  return (
    <DoodleCard className="px-5 py-4" tone="white">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="min-w-0 break-words font-cute text-[1.1875rem] text-ink">
              {title}
            </h3>
            {showStatus && (
              <DoodleBadge
                rotate={-2}
                tone={feedback.status === "REPLIED" ? "green" : "yellow"}
              >
                {feedback.status === "REPLIED"
                  ? c.status.replied
                  : c.status.pending}
              </DoodleBadge>
            )}
          </div>
          <p className="mt-0.5 font-cute text-faint text-sm">
            <RelativeTime value={createdAt} />
          </p>
        </div>
        <FeedbackRowActions feedback={feedback} onEdit={onEdit} />
      </div>

      {content && (
        <p className="mt-2 line-clamp-3 whitespace-pre-line break-words font-read text-ink-soft text-sm leading-relaxed">
          {content}
        </p>
      )}

      {snapshots?.length ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {snapshots.map((url, i) => (
            <a
              className="dd-focus font-cute text-crayon-blue-line text-sm underline decoration-crayon-blue/40 underline-offset-4 hover:decoration-crayon-blue"
              href={url}
              key={url}
              rel="noreferrer"
              target="_blank"
            >
              {c.screenshotLink({ n: i + 1, host: new URL(url).hostname })}
            </a>
          ))}
        </div>
      ) : null}

      {replyContent && (
        <div
          className="mt-4 border-crayon-green-line/50 border-l-4 bg-crayon-green-light/70 px-4 py-2.5"
          style={{ borderRadius: "4px 12px 6px 10px" }}
        >
          <p className="font-hand text-crayon-green-text text-lg">{c.reply}</p>
          <p className="whitespace-pre-line break-words font-read text-ink-soft text-sm leading-relaxed">
            {replyContent}
          </p>
        </div>
      )}
    </DoodleCard>
  );
}

/** 「3 天前」 — computed after hydration so SSR and client text match. */
function RelativeTime({ value }: { value: Date | string }) {
  const hydrated = useHydrated();
  const { locale } = useLocale();
  const date = new Date(value);
  return (
    <time dateTime={date.toISOString()}>
      {hydrated
        ? formatDistanceToNow(date, {
            addSuffix: true,
            // date-fns default locale is English
            locale: locale === "zh" ? zhCN : locale === "ja" ? ja : undefined,
          })
        : " "}
    </time>
  );
}
