import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { confirmDialog } from "@/components/shared/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/lib/formatters";
import { client, orpc } from "@/lib/orpc";
import { cn } from "@/lib/utils";

export function SessionTab() {
  const queryClient = useQueryClient();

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

  if (isSessionsLoading || isLinkedLoading) {
    return <SessionTabSkeleton />;
  }

  return (
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className="font-medium">登录设备</h3>
        <ItemGroup>
          {sessions.map((session) => (
            <Item key={session.id} size="sm" variant="muted">
              <ItemContent>
                <ItemTitle>
                  {session.isCurrent ? "当前设备" : "其他设备"}
                  {session.isCurrent && (
                    <Badge className="py-px" shape="bar" variant="secondary">
                      在线
                    </Badge>
                  )}
                </ItemTitle>
                {session.userAgent && (
                  <ItemDescription className="line-clamp-1">
                    {session.userAgent}
                  </ItemDescription>
                )}
                <ItemDescription>
                  {session.ipAddress && `${session.ipAddress} · `}
                  {formatDateTime(session.createdAt)}
                </ItemDescription>
              </ItemContent>
              {!session.isCurrent && (
                <ItemActions>
                  <Button
                    className="min-w-18"
                    onClick={() => handleRevokeSession(session.id)}
                    size="sm"
                    variant="outline"
                  >
                    退出登录
                  </Button>
                </ItemActions>
              )}
            </Item>
          ))}
        </ItemGroup>
      </section>

      {linkedAccounts.length > 0 && (
        <section className="space-y-3">
          <h3 className="font-medium">已绑定的账号</h3>
          <ItemGroup>
            {linkedAccounts.map((account) => (
              <Item key={account.id} size="sm" variant="muted">
                <ItemMedia variant="icon">
                  <span
                    className={cn(
                      getProviderIcon(account.providerId),
                      "size-4"
                    )}
                  />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{getProviderLabel(account.providerId)}</ItemTitle>
                  <ItemDescription>{account.accountId}</ItemDescription>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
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
