import { useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
export const useDeleteMember = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ memberId }: { memberId: string }) => {
      const res = await client.api.members[":memberId"]["$delete"]({ param: { memberId } });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: () => { toast.success("Member removed"); qc.invalidateQueries({ queryKey: ["members"] }); },
    onError: () => toast.error("Failed to remove member"),
  });
};
