import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
type Res = InferResponseType<typeof client.api.workspaces[":workspaceId"]["$patch"]>;
type Req = InferRequestType<typeof client.api.workspaces[":workspaceId"]["$patch"]>;
export const useUpdateWorkspace = () => {
  const qc = useQueryClient();
  return useMutation<Res, Error, Req>({
    mutationFn: async ({ param, json }) => {
      const res = await client.api.workspaces[":workspaceId"]["$patch"]({ param, json });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: (_, { param }) => {
      toast.success("Workspace updated");
      qc.invalidateQueries({ queryKey: ["workspaces"] });
      qc.invalidateQueries({ queryKey: ["workspace", param.workspaceId] });
    },
    onError: () => toast.error("Failed to update workspace"),
  });
};
