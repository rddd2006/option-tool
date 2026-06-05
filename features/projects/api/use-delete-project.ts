import { useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
export const useDeleteProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ projectId }: { projectId: string }) => {
      const res = await client.api.projects[":projectId"]["$delete"]({ param: { projectId } });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: () => { toast.success("Project deleted"); qc.invalidateQueries({ queryKey: ["projects"] }); },
    onError: () => toast.error("Failed to delete project"),
  });
};
