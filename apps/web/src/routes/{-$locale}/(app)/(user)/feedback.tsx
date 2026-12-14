import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { lazy, type ReactNode, useCallback, useMemo, useState } from "react";
import { useIntlayer } from "react-intlayer";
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
import { toLocale } from "@/lib/i18n";
import { orpc } from "@/lib/orpc";
import { authQueryOptions } from "@/lib/queries";
import { createPageMeta, metaOf } from "@/lib/seo";
import { ActionDialog } from "@/components/features/app/layout/action-dialog";

const FeedbackDialog = lazy(
  () => import("@/components/features/app/feedback/feedback-dialog")
);

export const Route = createFileRoute("/{-$locale}/(app)/(user)/feedback")({
  beforeLoad: async ({ context, params }) => {
    const user = await context.queryClient.ensureQueryData(authQueryOptions());
    if (!user) {
      throw redirect({
        to: "/{-$locale}/signin",
        params: { locale: params.locale },
      });
    }
  },
  component: FeedbackComponent,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("feedback-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      url: "/feedback",
      noIndex: true,
    }),
});

function FeedbackComponent() {
  const c = useIntlayer("feedback-page");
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

  const tabs: { value: FeedbackStatus; label: ReactNode }[] = [
    { value: "ALL", label: c.tabs.all },
    { value: "PENDING", label: c.tabs.pending },
    { value: "REPLIED", label: c.tabs.replied },
  ];

  return (
    <div className="container mx-auto max-w-4xl px-4 py-9 pb-20">
      <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="-rotate-1 font-hand text-crayon-red text-xl">
            {c.eyebrow}
          </p>
          <h1 className="mt-1 font-brush text-[2.5rem] text-ink leading-tight md:text-5xl">
            {c.title}
          </h1>
          <p className="mt-2 font-read text-[0.95rem] text-pencil-muted">
            {c.description}
          </p>
        </div>
        <ActionDialog
          trigger={
            <DoodleButton
              icon={<Pencil className="-rotate-45" color="red" />}
              tone="red"
            >
              {c.submit}
            </DoodleButton>
          }
        >
          {(close) => <FeedbackDialog close={close} />}
        </ActionDialog>
      </header>

      <DoodleTabs
        onValueChange={(value) => setActiveTab(value as FeedbackStatus)}
        value={activeTab}
      >
        <DoodleTabsList aria-label={c.filter.value} className="mb-5">
          {tabs.map((tab) => (
            <DoodleTab
              key={tab.value}
              size="sm"
              tone="yellow"
              value={tab.value}
            >
              {tab.label}
              <span className="text-[0.85em] tabular-nums opacity-75">
                ({counts[tab.value]})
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
