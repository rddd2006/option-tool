import "server-only";
import { Account, Client, Databases, Users, Storage, Models } from "node-appwrite";
import type { Account as AT, Databases as DT, Storage as ST, Users as UT } from "node-appwrite";
import { createMiddleware } from "hono/factory";
import { AUTH_COOKIE } from "@/features/auth/constants";
import { getCookie } from "hono/cookie";
import { withTimeout } from "./timeout";

type Vars = { Variables: { account: AT; databases: DT; storage: ST; users: UT; user: Models.User<Models.Preferences> } };

export const sessionMiddleware = createMiddleware<Vars>(async (c, next) => {
  const client = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT!);
  const session = getCookie(c, AUTH_COOKIE);
  if (!session) return c.json({ error: "Unauthorized" }, 401);
  client.setSession(session);
  const adminClient = new Client()
    .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
    .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT!)
    .setKey(process.env.NEXT_APPWRITE_KEY!);
  c.set("account", new Account(client));
  c.set("databases", new Databases(client));
  c.set("storage", new Storage(client));
  c.set("users", new Users(adminClient));
  c.set("user", await withTimeout(new Account(client).get()));
  await next();
});
