import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
export const useGetWorkspace = ({ workspaceId }: { workspaceId: string }) => useQuery({
  queryKey: ["workspace", workspaceId],
  queryFn: async () => {
    const res = await client.api.workspaces[":workspaceId"].$get({ param: { workspaceId } });
    if (!res.ok) throw new Error();
    const { data } = await res.json();
    return data;
  },
  enabled: !!workspaceId,
});
