import type { ColumnDef } from "@/lib/react-table";
import { CreatorCell } from "@/components/shared/data-table/common-cells";
import { Badge } from "@/components/ui/badge";
import type { client } from "@/lib/orpc";
import { formatPanelDate, getFeedbackStatusLabel } from "../format";
import { FeedbackRowActions } from "./feedback-row-actions";

type FeedbackListResponse = Awaited<
  ReturnType<typeof client.panel.feedback.list>
>;
export type FeedbackRow = FeedbackListResponse["items"][number];

export function createFeedbackColumns(): ColumnDef<FeedbackRow>[] {
  return [
    {
      accessorKey: "feedback",
      header: "反馈",
      size: 250,
      cell: ({ row }) => {
        const { title } = row.original;
        return (
          <span className="line-clamp-1 text-pretty font-medium">{title}</span>
        );
      },
    },
    {
      accessorKey: "user",
      header: "用户",
      size: 140,
      cell: ({ row }) => {
        const { userId, userName, userImage } = row.original;
        if (!userId) {
          return <span className="text-muted-foreground text-sm">-</span>;
        }
        return (
          <CreatorCell
            createdById={userId}
            creatorImage={userImage ?? null}
            creatorName={userName ?? null}
          />
        );
      },
    },
    {
      accessorKey: "status",
      header: "状态",
      size: 90,
      cell: ({ row }) => {
        const status = row.original.status;
        return (
          <Badge variant={status === "REPLIED" ? "default" : "secondary"}>
            {getFeedbackStatusLabel(status)}
          </Badge>
        );
      },
    },
    {
      accessorKey: "reply",
      header: "回复",
      size: 160,
      cell: ({ row }) => {
        const replyContent = row.original.replyContent;
        if (!replyContent) {
          return <span className="text-muted-foreground text-xs">—</span>;
        }
        return <p className="line-clamp-2 text-sm">{replyContent}</p>;
      },
    },
    {
      accessorKey: "createdAt",
      header: "创建时间",
      size: 125,
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {formatPanelDate(row.original.createdAt)}
        </span>
      ),
    },
    {
      accessorKey: "updatedAt",
      header: "更新时间",
      size: 125,
      cell: ({ row }) => (
        <span className="text-muted-foreground text-sm">
          {formatPanelDate(row.original.updatedAt)}
        </span>
      ),
    },
    {
      id: "actions",
      header: () => <div className="text-right">操作</div>,
      size: 180,
      enableSorting: false,
      cell: ({ row }) => <FeedbackRowActions feedback={row.original} />,
    },
  ];
}
