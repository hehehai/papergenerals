import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";
import { useIntlayer, useLocale } from "react-intlayer";
import { toast } from "sonner";
import { confirmDialog } from "@/components/shared/confirm-dialog";
import { DoodleBadge, DoodleButton } from "@/components/doodle";
import {
  PanelHeading,
  PanelRow,
} from "@/components/features/app/account/settings-panel";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/formatters";
import { client, orpc } from "@/lib/orpc";
import { cn } from "@/lib/utils";

export function SessionTab() {
  const c = useIntlayer("account-profile");
  const { locale } = useLocale();
  const queryClient = useQueryClient();
  const hydrated = useHydrated();

  const { data: sessions = [], isLoading: isSessionsLoading } = useQuery(
    orpc.app.user.getSessions.queryOptions()
  );
  const { data: linkedAccounts = [], isLoading: isLinkedLoading } = useQuery(
    orpc.app.user.getLinkedAccounts.queryOptions()
  );

  const revokeSessionMutation = useMutation({
    mutationFn: (sessionId: string) =>
      client.app.user.revokeSession({ sessionId }),
    onSuccess: () => {
      toast.success(c.sessions.done.value);
      queryClient.invalidateQueries({
        queryKey: orpc.app.user.getSessions.key(),
      });
    },
  });

  const handleRevokeSession = (sessionId: string) => {
    confirmDialog.openWithPayload({
      title: c.sessions.confirmTitle.value,
      description: c.sessions.confirmText.value,
      confirmText: c.sessions.signOut.value,
      variant: "destructive",
      onConfirm: async () => {
        await revokeSessionMutation.mutateAsync(sessionId);
      },
    });
  };

  // Same markup as the server until hydrated (see AccountTab).
  if (!hydrated || isSessionsLoading || isLinkedLoading) {
    return <SessionTabSkeleton />;
  }

  return (
    <div className="space-y-8">
      <section>
        <PanelHeading>{c.sessions.heading}</PanelHeading>
        <div>
          {sessions.map((session) => (
            <PanelRow
              actions={
                !session.isCurrent && (
                  <DoodleButton
                    onClick={() => handleRevokeSession(session.id)}
                    size="sm"
                    tone="ghost"
                  >
                    {c.sessions.signOut}
                  </DoodleButton>
                )
              }
              description={
                <>
                  {session.userAgent && (
                    <span className="line-clamp-1 block">
                      {session.userAgent}
                    </span>
                  )}
                  <span className="block">
                    {session.ipAddress && `${session.ipAddress} · `}
                    {formatDateTime(session.createdAt, "", locale)}
                  </span>
                </>
              }
              key={session.id}
              title={
                <>
                  {session.isCurrent ? c.sessions.current : c.sessions.other}
                  {session.isCurrent && (
                    <DoodleBadge rotate={-2} tone="green">
                      {c.sessions.online}
                    </DoodleBadge>
                  )}
                </>
              }
            />
          ))}
        </div>
      </section>

      {linkedAccounts.length > 0 && (
        <section>
          <PanelHeading>{c.sessions.linked}</PanelHeading>
          <div>
            {linkedAccounts.map((account) => (
              <PanelRow
                description={account.accountId}
                key={account.id}
                media={
                  <span
                    className={cn(
                      getProviderIcon(account.providerId),
                      "size-5 shrink-0 text-ink-soft"
                    )}
                  />
                }
                title={
                  account.providerId === "credential"
                    ? c.sessions.credential
                    : getProviderLabel(account.providerId)
                }
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function getProviderLabel(providerId: string) {
  switch (providerId) {
    case "github":
      return "GitHub";
    case "google":
      return "Google";
    default:
      return providerId;
  }
}

function getProviderIcon(providerId: string) {
  switch (providerId) {
    case "github":
      return "i-hugeicons-github";
    case "google":
      return "i-hugeicons-google";
    default:
      return "i-hugeicons-link-01";
  }
}

function SessionTabSkeleton() {
  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <Skeleton className="h-5 w-20" />
        <div className="space-y-2">
          <Skeleton className="h-16 w-full rounded-lg" />
        </div>
      </section>
    </div>
  );
}
