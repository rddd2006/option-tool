import { useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
export const useLogout = () => {
  const router = useRouter();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => { const res = await client.api.auth.logout.$post(); if (!res.ok) throw new Error(); return res.json(); },
    onSuccess: () => { toast.success("Logged out"); router.refresh(); qc.invalidateQueries(); },
    onError: () => toast.error("Failed to log out"),
  });
};
