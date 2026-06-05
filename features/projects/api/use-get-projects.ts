import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
export const useGetProjects = ({ workspaceId }: { workspaceId: string }) => useQuery({
  queryKey: ["projects", workspaceId],
  queryFn: async () => {
    const res = await client.api.projects.$get({ query: { workspaceId } });
    if (!res.ok) throw new Error();
    const { data } = await res.json();
    return data;
  },
  enabled: !!workspaceId,
});
