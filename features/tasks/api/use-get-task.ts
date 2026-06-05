import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
export const useGetTask = ({ taskId }: { taskId: string }) => useQuery({
  queryKey: ["task", taskId],
  queryFn: async () => {
    const res = await client.api.tasks[":taskId"].$get({ param: { taskId } });
    if (!res.ok) throw new Error();
    const { data } = await res.json();
    return data;
  },
  enabled: !!taskId,
});
