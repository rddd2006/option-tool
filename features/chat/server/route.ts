import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { sessionMiddleware } from "@/lib/session-middleware";
import { DATABASE_ID, CHANNELS_ID, MESSAGES_ID, DIRECT_MESSAGES_ID, MEMBERS_ID } from "@/config";
import { ID, Query } from "node-appwrite";

const app = new Hono()
  .get("/channels/:workspaceId", sessionMiddleware, async (c) => {
    const { workspaceId } = c.req.param(); const databases = c.get("databases");
    const channels = await databases.listDocuments(DATABASE_ID, CHANNELS_ID, [Query.equal("workspaceId", workspaceId), Query.orderAsc("$createdAt")]);
    return c.json({ data: channels });
  })
  .post("/channels", sessionMiddleware, zValidator("json", z.object({ workspaceId: z.string(), name: z.string().min(1).max(80), description: z.string().optional() })), async (c) => {
    const user = c.get("user"); const databases = c.get("databases");
    const { workspaceId, name, description } = c.req.valid("json");
    const ch = await databases.createDocument(DATABASE_ID, CHANNELS_ID, ID.unique(), { workspaceId, name: name.toLowerCase().replace(/\s+/g, "-"), description: description ?? "", createdBy: user.$id });
    return c.json({ data: ch });
  })
  .get("/messages/:channelId", sessionMiddleware, async (c) => {
    const { channelId } = c.req.param(); const databases = c.get("databases");
    const msgs = await databases.listDocuments(DATABASE_ID, MESSAGES_ID, [Query.equal("channelId", channelId), Query.orderAsc("$createdAt"), Query.limit(200)]);
    return c.json({ data: msgs });
  })
  .post("/messages", sessionMiddleware, zValidator("json", z.object({ workspaceId: z.string(), channelId: z.string(), body: z.string().min(1).max(2000) })), async (c) => {
    const user = c.get("user"); const databases = c.get("databases");
    const { workspaceId, channelId, body } = c.req.valid("json");
    const msg = await databases.createDocument(DATABASE_ID, MESSAGES_ID, ID.unique(), { workspaceId, channelId, userId: user.$id, userName: user.name, body });
    return c.json({ data: msg });
  })
  .get("/dm/:workspaceId/:peerId", sessionMiddleware, async (c) => {
    const { workspaceId, peerId } = c.req.param(); const user = c.get("user"); const databases = c.get("databases");
    const [sent, recv] = await Promise.all([
      databases.listDocuments(DATABASE_ID, DIRECT_MESSAGES_ID, [Query.equal("workspaceId", workspaceId), Query.equal("senderId", user.$id), Query.equal("receiverId", peerId), Query.orderAsc("$createdAt"), Query.limit(200)]),
      databases.listDocuments(DATABASE_ID, DIRECT_MESSAGES_ID, [Query.equal("workspaceId", workspaceId), Query.equal("senderId", peerId), Query.equal("receiverId", user.$id), Query.orderAsc("$createdAt"), Query.limit(200)]),
    ]);
    const all = [...sent.documents, ...recv.documents].sort((a, b) => new Date(a.$createdAt).getTime() - new Date(b.$createdAt).getTime());
    return c.json({ data: { documents: all, total: all.length } });
  })
  .post("/dm", sessionMiddleware, zValidator("json", z.object({ workspaceId: z.string(), receiverId: z.string(), body: z.string().min(1).max(2000) })), async (c) => {
    const user = c.get("user"); const databases = c.get("databases");
    const { workspaceId, receiverId, body } = c.req.valid("json");
    const dm = await databases.createDocument(DATABASE_ID, DIRECT_MESSAGES_ID, ID.unique(), { workspaceId, senderId: user.$id, senderName: user.name, receiverId, body });
    return c.json({ data: dm });
  })
  .get("/workspace-members/:workspaceId", sessionMiddleware, async (c) => {
    const { workspaceId } = c.req.param(); const databases = c.get("databases"); const users = c.get("users"); const user = c.get("user");
    const members = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", workspaceId)]);
    const enriched = await Promise.all(members.documents.map(async (m) => {
      try { const u = await users.get(m.userId as string); return { ...m, userName: u.name, userEmail: u.email }; }
      catch { return { ...m, userName: user.name, userEmail: "" }; }
    }));
    return c.json({ data: { documents: enriched, total: enriched.length } });
  });
export default app;
