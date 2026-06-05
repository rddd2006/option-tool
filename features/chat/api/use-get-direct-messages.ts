import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
export const useGetDirectMessages = (workspaceId: string, peerId: string) => useQuery({
  queryKey: ["dm", workspaceId, peerId],
  queryFn: async () => {
    const r = await client.api.chat.dm[":workspaceId"][":peerId"].$get({ param: { workspaceId, peerId } });
    if (!r.ok) throw new Error();
    const { data } = await r.json();
    return data;
  },
  enabled: !!workspaceId && !!peerId,
  refetchInterval: 3000,
});
