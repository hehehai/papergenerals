import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { FeedbackDataTable } from "@/components/features/app/feedback/data-table";
import { EditFeedbackDialog } from "@/components/features/app/feedback/edit-dialog";
import type {
  FeedbackRow,
  FeedbackStatus,
} from "@/components/features/app/feedback/types";
import {
  DoodleButton,
  DoodleTab,
  DoodleTabs,
  DoodleTabsList,
  DoodleTabsPanel,
  Pencil,
} from "@/components/doodle";
import { orpc } from "@/lib/orpc";
import { authQueryOptions } from "@/lib/queries";
import { createPageMeta } from "@/lib/seo";
import { feedbackDialog } from "@/stores/handlers";

const feedbackMeta = createPageMeta({
  title: "我的反馈",
  description: "查看和管理你提交过的反馈。",
  url: "/feedback",
  noIndex: true,
});

export const Route = createFileRoute("/(app)/(user)/feedback")({
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData(authQueryOptions());
    if (!user) {
      throw redirect({ to: "/signin" });
    }
  },
  component: FeedbackComponent,
  head: () => ({
    meta: feedbackMeta.meta,
    links: feedbackMeta.links,
  }),
});

function FeedbackComponent() {
  const [activeTab, setActiveTab] = useState<FeedbackStatus>("ALL");
  const [editingFeedback, setEditingFeedback] = useState<FeedbackRow | null>(
    null
  );
  const [editDialogOpen, setEditDialogOpen] = useState(false);

  const { data: submissions = [], isLoading } = useQuery(
    orpc.app.feedback.list.queryOptions()
  );

  // Filter submissions by status
  const filteredSubmissions = useMemo(() => {
    if (activeTab === "ALL") {
      return submissions;
    }
    return submissions.filter((s) => s.status === activeTab);
  }, [submissions, activeTab]);

  // Count by status
  const counts = useMemo(
    () => ({
      ALL: submissions.length,
      PENDING: submissions.filter((s) => s.status === "PENDING").length,
      REPLIED: submissions.filter((s) => s.status === "REPLIED").length,
    }),
    [submissions]
  );

  const handleEdit = useCallback((feedback: FeedbackRow) => {
    setEditingFeedback(feedback);
    setEditDialogOpen(true);
  }, []);

  const handleEditDialogChange = useCallback((open: boolean) => {
    setEditDialogOpen(open);
    if (!open) {
      setEditingFeedback(null);
    }
  }, []);

  const tabs: { value: FeedbackStatus; label: string }[] = [
    { value: "ALL", label: "全部" },
    { value: "PENDING", label: "待处理" },
    { value: "REPLIED", label: "已回复" },
  ];

  return (
    <div className="container mx-auto max-w-4xl px-4 py-9 pb-20">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="-rotate-1 font-hand text-crayon-red text-xl">
            意见反馈
          </p>
          <h1 className="mt-1 font-brush text-[2.5rem] text-ink leading-tight md:text-5xl">
            我的反馈
          </h1>
          <p className="mt-2 font-read text-[0.95rem] text-pencil-muted">
            遇到问题，或者有想要的新玩法？写下来，我们会尽快回复。
          </p>
        </div>
        <DoodleButton
          icon={<Pencil className="-rotate-45" color="red" />}
          onClick={() => feedbackDialog.openWithPayload(undefined)}
          tone="red"
        >
          提交反馈
        </DoodleButton>
      </header>

      <DoodleTabs
        onValueChange={(value) => setActiveTab(value as FeedbackStatus)}
        value={activeTab}
      >
        <DoodleTabsList aria-label="按状态筛选" className="mb-5">
          {tabs.map((tab) => (
            <DoodleTab
              key={tab.value}
              size="sm"
              tone="yellow"
              value={tab.value}
            >
              {tab.label}
              <span className="text-[0.85em] tabular-nums opacity-75">
                （{counts[tab.value]}）
              </span>
            </DoodleTab>
          ))}
        </DoodleTabsList>

        {tabs.map((tab) => (
          <DoodleTabsPanel key={tab.value} value={tab.value}>
            <FeedbackDataTable
              data={filteredSubmissions}
              isLoading={isLoading}
              onEdit={handleEdit}
              status={tab.value}
            />
          </DoodleTabsPanel>
        ))}
      </DoodleTabs>

      <EditFeedbackDialog
        onOpenChange={handleEditDialogChange}
        open={editDialogOpen}
        submission={editingFeedback}
      />
    </div>
  );
}
