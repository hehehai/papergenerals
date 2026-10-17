import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { client, orpc } from "@/lib/orpc";

export function useUserActions() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: orpc.panel.user.list.key() });
  };

  const create = useMutation({
    mutationFn: (input: Parameters<typeof client.panel.user.create>[0]) =>
      client.panel.user.create(input),
    onSuccess: () => {
      toast.success("用户已创建");
      invalidate();
    },
    onError: (error: Error) => {
      toast.error(error.message || "创建用户失败");
    },
  });

  const update = useMutation({
    mutationFn: (input: Parameters<typeof client.panel.user.update>[0]) =>
      client.panel.user.update(input),
    onSuccess: () => {
      toast.success("用户信息已更新");
      invalidate();
    },
    onError: (error: Error) => {
      toast.error(error.message || "更新用户失败");
    },
  });

  const remove = useMutation({
    mutationFn: (input: Parameters<typeof client.panel.user.delete>[0]) =>
      client.panel.user.delete(input),
    onSuccess: () => {
      toast.success("用户已删除");
      invalidate();
    },
    onError: (error: Error) => {
      toast.error(error.message || "删除用户失败");
    },
  });

  const batchDelete = useMutation({
    mutationFn: (input: Parameters<typeof client.panel.user.batchDelete>[0]) =>
      client.panel.user.batchDelete(input),
    onSuccess: (result) => {
      toast.success(`已删除 ${result.deletedCount} 个用户`);
      invalidate();
    },
    onError: (error: Error) => {
      toast.error(error.message || "批量删除用户失败");
    },
  });

  const ban = useMutation({
    mutationFn: (input: Parameters<typeof client.panel.user.ban>[0]) =>
      client.panel.user.ban(input),
    onSuccess: () => {
      toast.success("用户已封禁");
      invalidate();
    },
    onError: (error: Error) => {
      toast.error(error.message || "封禁用户失败");
    },
  });

  const unban = useMutation({
    mutationFn: (input: Parameters<typeof client.panel.user.unban>[0]) =>
      client.panel.user.unban(input),
    onSuccess: () => {
      toast.success("用户已解封");
      invalidate();
    },
    onError: (error: Error) => {
      toast.error(error.message || "解封用户失败");
    },
  });

  return {
    create,
    update,
    remove,
    batchDelete,
    ban,
    unban,
  };
}
