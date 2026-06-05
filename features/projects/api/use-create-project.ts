import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
type Res = InferResponseType<typeof client.api.projects.$post>;
type Req = InferRequestType<typeof client.api.projects.$post>;
export const useCreateProject = () => {
  const qc = useQueryClient();
  return useMutation<Res, Error, Req>({
    mutationFn: async ({ json }) => {
      const res = await client.api.projects.$post({ json });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: () => { toast.success("Project created"); qc.invalidateQueries({ queryKey: ["projects"] }); },
    onError: () => toast.error("Failed to create project"),
  });
};
