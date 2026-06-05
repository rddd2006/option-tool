import { useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
import { MemberRole } from "../types";
export const useUpdateMember = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ memberId, role }: { memberId: string; role: MemberRole }) => {
      const res = await client.api.members[":memberId"]["$patch"]({ param: { memberId }, json: { role } });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: () => { toast.success("Member updated"); qc.invalidateQueries({ queryKey: ["members"] }); },
    onError: () => toast.error("Failed to update member"),
  });
};
