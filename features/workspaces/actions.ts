import { cookies } from "next/headers";
import { Account, Client, Databases, Query } from "node-appwrite";
import { AUTH_COOKIE } from "@/features/auth/constants";
import { DATABASE_ID, MEMBERS_ID, WORKSPACES_ID } from "@/config";
import { withTimeout } from "@/lib/timeout";

export async function getWorkspaces() {
  try {
    const client = new Client().setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!).setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT!);
    const session = (await cookies()).get(AUTH_COOKIE);
    if (!session) return null;
    client.setSession(session.value);
    const account = new Account(client);
    const databases = new Databases(client);
    const user = await withTimeout(account.get());
    const members = await withTimeout(databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("userId", user.$id)]));
    if (!members.total) return { documents: [], total: 0 };
    const ids = members.documents.map((m) => m.workspaceId) as string[];
    return await withTimeout(databases.listDocuments(DATABASE_ID, WORKSPACES_ID, [Query.orderDesc("$createdAt"), Query.contains("$id", ids)]));
  } catch { return { documents: [], total: 0 }; }
}
