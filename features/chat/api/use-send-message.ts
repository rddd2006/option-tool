import { useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
export const useSendMessage = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (json: { workspaceId: string; channelId: string; body: string }) => {
      const r = await client.api.chat.messages.$post({ json });
      if (!r.ok) throw new Error();
      return r.json();
    },
    onSuccess: (d) => {
      const ch = (d as { data?: { channelId?: string } })?.data?.channelId;
      if (ch) qc.invalidateQueries({ queryKey: ["messages", ch] });
    },
  });
};
