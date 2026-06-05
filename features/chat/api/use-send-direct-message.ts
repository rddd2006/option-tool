import { useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
export const useSendDirectMessage = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (json: { workspaceId: string; receiverId: string; body: string }) => {
      const r = await client.api.chat.dm.$post({ json });
      if (!r.ok) throw new Error();
      return r.json();
    },
    onSuccess: (d) => {
      const wid = (d as { data?: { workspaceId?: string } })?.data?.workspaceId;
      if (wid) qc.invalidateQueries({ queryKey: ["dm", wid] });
    },
  });
};
