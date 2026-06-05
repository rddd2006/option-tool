import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
type Res = InferResponseType<typeof client.api.workspaces.$post>;
type Req = InferRequestType<typeof client.api.workspaces.$post>;
export const useCreateWorkspace = () => {
  const router = useRouter();
  const qc = useQueryClient();
  return useMutation<Res, Error, Req>({
    mutationFn: async ({ json }) => {
      const res = await client.api.workspaces.$post({ json });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: (data) => {
      toast.success("Workspace created");
      qc.invalidateQueries({ queryKey: ["workspaces"] });
      const d = data as { data: { $id: string } };
      router.push(`/workspaces/${d.data.$id}`);
    },
    onError: () => toast.error("Failed to create workspace"),
  });
};
