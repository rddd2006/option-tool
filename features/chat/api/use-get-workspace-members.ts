import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
export const useGetWorkspaceMembers = (workspaceId: string) => useQuery({
  queryKey: ["chat-members", workspaceId],
  queryFn: async () => {
    const r = await client.api.chat["workspace-members"][":workspaceId"].$get({ param: { workspaceId } });
    if (!r.ok) throw new Error();
    const { data } = await r.json();
    return data;
  },
  enabled: !!workspaceId,
});
