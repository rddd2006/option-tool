import { useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
export const useDeleteWorkspace = () => {
  const router = useRouter();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ workspaceId }: { workspaceId: string }) => {
      const res = await client.api.workspaces[":workspaceId"]["$delete"]({ param: { workspaceId } });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: () => { toast.success("Workspace deleted"); qc.invalidateQueries({ queryKey: ["workspaces"] }); router.push("/"); },
    onError: () => toast.error("Failed to delete workspace"),
  });
};
