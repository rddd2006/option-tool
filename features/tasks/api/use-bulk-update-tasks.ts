import { useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { TaskStatus } from "../types";
export const useBulkUpdateTasks = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (tasks: { $id: string; status: TaskStatus; position: number }[]) => {
      const res = await client.api.tasks["bulk-update"].$post({ json: { tasks } });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
};
