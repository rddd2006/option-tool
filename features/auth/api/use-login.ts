import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono";
import { client } from "@/lib/rpc";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
type Res = InferResponseType<typeof client.api.auth.login.$post>;
type Req = InferRequestType<typeof client.api.auth.login.$post>;
export const useLogin = () => {
  const router = useRouter();
  const qc = useQueryClient();
  return useMutation<Res, Error, Req>({
    mutationFn: async ({ json }) => {
      const res = await client.api.auth.login.$post({ json });
      if (!res.ok) throw new Error("Login failed");
      return res.json();
    },
    onSuccess: () => { toast.success("Logged in"); router.refresh(); qc.invalidateQueries({ queryKey: ["current"] }); },
    onError: () => toast.error("Invalid email or password"),
  });
};
