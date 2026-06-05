import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
type Res = InferResponseType<typeof client.api.auth.register.$post>;
type Req = InferRequestType<typeof client.api.auth.register.$post>;
export const useRegister = () => {
  const router = useRouter();
  const qc = useQueryClient();
  return useMutation<Res, Error, Req>({
    mutationFn: async ({ json }) => {
      const res = await client.api.auth.register.$post({ json });
      if (!res.ok) throw new Error();
      return res.json();
    },
    onSuccess: () => { toast.success("Account created"); router.refresh(); qc.invalidateQueries({ queryKey: ["current"] }); },
    onError: () => toast.error("Failed to create account"),
  });
};
