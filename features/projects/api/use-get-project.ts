import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
export const useGetProject = ({ projectId }: { projectId: string }) => useQuery({
  queryKey: ["project", projectId],
  queryFn: async () => {
    const res = await client.api.projects[":projectId"].$get({ param: { projectId } });
    if (!res.ok) throw new Error();
    const { data } = await res.json();
    return data;
  },
  enabled: !!projectId,
});
