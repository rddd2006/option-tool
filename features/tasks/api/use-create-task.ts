import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
type Res = InferResponseType<typeof client.api.tasks.$post>;
type Req = InferRequestType<typeof client.api.tasks.$post>;
export const useCreateTask = () => {
  const qc = useQueryClient();
  return useMutation<Res, Error, Req>({
    mutationFn: async ({ json }) => {
      const res = await client.api.tasks.$post({ json });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: () => { toast.success("Task created"); qc.invalidateQueries({ queryKey: ["tasks"] }); },
    onError: () => toast.error("Failed to create task"),
  });
};
