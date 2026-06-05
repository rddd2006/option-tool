import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
export const useGetWorkspaces = () => useQuery({
  queryKey: ["workspaces"],
  queryFn: async () => {
    const res = await client.api.workspaces.$get();
    if (!res.ok) throw new Error();
    const { data } = await res.json();
    return data;
  },
});
