import { useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
export const useDeleteTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ taskId }: { taskId: string }) => {
      const res = await client.api.tasks[":taskId"]["$delete"]({ param: { taskId } });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: () => { toast.success("Task deleted"); qc.invalidateQueries({ queryKey: ["tasks"] }); },
    onError: () => toast.error("Failed to delete task"),
  });
};
