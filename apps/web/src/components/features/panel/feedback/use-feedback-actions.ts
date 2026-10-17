import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { client, orpc } from "@/lib/orpc";

export function useFeedbackActions() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: orpc.panel.feedback.list.key() });
  };

  const reply = useMutation({
    mutationFn: (input: Parameters<typeof client.panel.feedback.reply>[0]) =>
      client.panel.feedback.reply(input),
    onSuccess: () => {
      toast.success("回复已发送");
      invalidate();
    },
    onError: (error: Error) => {
      toast.error(error.message || "发送回复失败");
    },
  });

  const remove = useMutation({
    mutationFn: (input: Parameters<typeof client.panel.feedback.delete>[0]) =>
      client.panel.feedback.delete(input),
    onSuccess: () => {
      toast.success("反馈已删除");
      invalidate();
    },
    onError: (error: Error) => {
      toast.error(error.message || "删除反馈失败");
    },
  });

  return {
    reply,
    remove,
  };
}
