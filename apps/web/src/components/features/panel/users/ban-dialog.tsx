import { ReasonDialog } from "@/components/shared/reason-dialog";
import type { UserRow } from "./columns";

interface BanDialogProps {
  user: UserRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (userId: string, reason: string) => Promise<void>;
}

export function BanDialog({
  user,
  open,
  onOpenChange,
  onConfirm,
}: BanDialogProps) {
  if (!user) return null;

  return (
    <ReasonDialog
      confirmingText="封禁中…"
      confirmText="确认封禁"
      description={
        <>
          即将封禁用户 <strong>{user.name || user.email}</strong>
          ，请填写封禁原因。
        </>
      }
      label="封禁原因"
      onConfirm={(reason) => onConfirm(user.id, reason)}
      onOpenChange={onOpenChange}
      open={open}
      overlayProps={{ forceRender: true }}
      placeholder="请输入封禁该用户的原因…"
      title="封禁用户"
    />
  );
}
