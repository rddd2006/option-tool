import { useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
export const useCreateChannel = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (json: { workspaceId: string; name: string; description?: string }) => {
      const r = await client.api.chat.channels.$post({ json });
      if (!r.ok) throw new Error();
      return r.json();
    },
    onSuccess: () => { toast.success("Channel created"); qc.invalidateQueries({ queryKey: ["channels"] }); },
    onError: () => toast.error("Failed to create channel"),
  });
};
