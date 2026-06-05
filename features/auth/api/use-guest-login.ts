import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferResponseType } from "hono";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

type Res = InferResponseType<typeof client.api.auth.guest.$post>;

export const useGuestLogin = () => {
  const router = useRouter();
  const qc = useQueryClient();
  return useMutation<Res, Error>({
    mutationFn: async () => {
      const res = await client.api.auth.guest.$post({});
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Guest login failed");
      }
      return res.json();
    },
    onSuccess: () => {
      toast.success("Entered as guest");
      router.refresh();
      qc.invalidateQueries({ queryKey: ["current"] });
    },
    onError: (error) => {
      console.error("Guest login error:", error);
      toast.error(error.message || "Failed to enter as guest");
    },
  });
};
