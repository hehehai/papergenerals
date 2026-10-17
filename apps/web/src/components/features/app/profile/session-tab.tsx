import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useHydrated } from "@tanstack/react-router";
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
      toast.success("已退出该设备");
      queryClient.invalidateQueries({
        queryKey: orpc.app.user.getSessions.key(),
      });
    },
  });

  const handleRevokeSession = (sessionId: string) => {
    confirmDialog.openWithPayload({
      title: "退出设备登录",
      description: "确定要让这台设备退出登录吗？",
      confirmText: "退出登录",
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
        <PanelHeading>登录设备</PanelHeading>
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
                    退出登录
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
                    {formatDateTime(session.createdAt)}
                  </span>
                </>
              }
              key={session.id}
              title={
                <>
                  {session.isCurrent ? "当前设备" : "其他设备"}
                  {session.isCurrent && (
                    <DoodleBadge rotate={-2} tone="green">
                      在线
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
          <PanelHeading>已绑定的账号</PanelHeading>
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
                title={getProviderLabel(account.providerId)}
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
    case "credential":
      return "邮箱密码";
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
