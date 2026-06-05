import { cookies } from "next/headers";
import { Account, Client } from "node-appwrite";
import { AUTH_COOKIE } from "./constants";
import { withTimeout } from "@/lib/timeout";

export async function getCurrent() {
  try {
    const client = new Client().setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!).setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT!);
    const session = (await cookies()).get(AUTH_COOKIE);
    if (!session) return null;
    client.setSession(session.value);
    return await withTimeout(new Account(client).get());
  } catch { return null; }
}
