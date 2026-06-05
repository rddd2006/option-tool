import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { TaskStatus } from "../types";
interface Params { workspaceId: string; projectId?: string; assigneeId?: string; status?: TaskStatus; search?: string; dueDate?: string; }
export const useGetTasks = (params: Params) => useQuery({
  queryKey: ["tasks", params],
  queryFn: async () => {
    const res = await client.api.tasks.$get({ query: { ...params, status: params.status ?? undefined } });
    if (!res.ok) throw new Error();
    const { data } = await res.json();
    return data;
  },
  enabled: !!params.workspaceId,
});
