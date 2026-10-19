import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useIntlayer } from "react-intlayer";
import { toast } from "sonner";
import { client, orpc } from "@/lib/orpc";

export function useFeedbackActions() {
  const c = useIntlayer("feedback");
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({
      queryKey: orpc.app.feedback.list.key(),
    });
  };

  const update = useMutation({
    mutationFn: (input: Parameters<typeof client.app.feedback.update>[0]) =>
      client.app.feedback.update(input),
    onSuccess: () => {
      toast.success(c.updated.value);
      invalidate();
    },
  });

  const remove = useMutation({
    mutationFn: (input: Parameters<typeof client.app.feedback.delete>[0]) =>
      client.app.feedback.delete(input),
    onSuccess: () => {
      toast.success(c.deleted.value);
      invalidate();
    },
  });

  return { update, remove };
}
