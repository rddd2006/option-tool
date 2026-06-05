import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
export const useGetMessages = (channelId: string) => useQuery({
  queryKey: ["messages", channelId],
  queryFn: async () => {
    const r = await client.api.chat.messages[":channelId"].$get({ param: { channelId } });
    if (!r.ok) throw new Error();
    const { data } = await r.json();
    return data;
  },
  enabled: !!channelId,
  refetchInterval: 3000,
});
