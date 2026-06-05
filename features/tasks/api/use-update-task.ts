import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
type Res = InferResponseType<typeof client.api.tasks[":taskId"]["$patch"]>;
type Req = InferRequestType<typeof client.api.tasks[":taskId"]["$patch"]> & { taskId: string };
export const useUpdateTask = () => {
  const qc = useQueryClient();
  return useMutation<Res, Error, Req>({
    mutationFn: async ({ taskId, param, json }) => {
      const res = await client.api.tasks[":taskId"]["$patch"]({ param: { taskId }, json });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: (_, { taskId }) => {
      toast.success("Task updated");
      qc.invalidateQueries({ queryKey: ["tasks"] });
      qc.invalidateQueries({ queryKey: ["task", taskId] });
    },
    onError: () => toast.error("Failed to update task"),
  });
};
