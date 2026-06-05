import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
export const useGetChannels = (workspaceId: string) => useQuery({
  queryKey: ["channels", workspaceId],
  queryFn: async () => {
    const r = await client.api.chat.channels[":workspaceId"].$get({ param: { workspaceId } });
    if (!r.ok) throw new Error();
    const { data } = await r.json();
    return data;
  },
  enabled: !!workspaceId,
});
