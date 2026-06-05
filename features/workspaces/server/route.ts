import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { createWorkSpaceSchema, updateWorkspaceSchema } from "../schemas";
import { sessionMiddleware } from "@/lib/session-middleware";
import { DATABASE_ID, MEMBERS_ID, WORKSPACES_ID } from "@/config";
import { ID, Query } from "node-appwrite";
import { MemberRole } from "@/features/members/types";
import { generateInviteCode } from "@/lib/utils";

const app = new Hono()
  .get("/", sessionMiddleware, async (c) => {
    const user = c.get("user"); const databases = c.get("databases");
    const members = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("userId", user.$id)]);
    if (!members.total) return c.json({ data: { documents: [], total: 0 } });
    const ids = members.documents.map((m) => m.workspaceId) as string[];
    const workspaces = await databases.listDocuments(DATABASE_ID, WORKSPACES_ID, [Query.orderDesc("$createdAt"), Query.contains("$id", ids)]);
    return c.json({ data: workspaces });
  })
  .get("/:workspaceId", sessionMiddleware, async (c) => {
    const { workspaceId } = c.req.param(); const databases = c.get("databases");
    const workspace = await databases.getDocument(DATABASE_ID, WORKSPACES_ID, workspaceId);
    return c.json({ data: workspace });
  })
  .post("/", zValidator("json", createWorkSpaceSchema), sessionMiddleware, async (c) => {
    const databases = c.get("databases"); const user = c.get("user");
    const { name } = c.req.valid("json");
    const workspace = await databases.createDocument(DATABASE_ID, WORKSPACES_ID, ID.unique(), { name, userId: user.$id, inviteCode: generateInviteCode(6) });
    await databases.createDocument(DATABASE_ID, MEMBERS_ID, ID.unique(), { workspaceId: workspace.$id, userId: user.$id, role: MemberRole.ADMIN });
    return c.json({ data: workspace });
  })
  .patch("/:workspaceId", sessionMiddleware, zValidator("json", updateWorkspaceSchema), async (c) => {
    const { workspaceId } = c.req.param(); const databases = c.get("databases"); const user = c.get("user");
    const { name } = c.req.valid("json");
    const m = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", workspaceId), Query.equal("userId", user.$id)]);
    if (!m.total || m.documents[0].role !== MemberRole.ADMIN) return c.json({ error: "Forbidden" }, 403);
    const workspace = await databases.updateDocument(DATABASE_ID, WORKSPACES_ID, workspaceId, { name });
    return c.json({ data: workspace });
  })
  .delete("/:workspaceId", sessionMiddleware, async (c) => {
    const { workspaceId } = c.req.param(); const databases = c.get("databases"); const user = c.get("user");
    const m = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", workspaceId), Query.equal("userId", user.$id)]);
    if (!m.total || m.documents[0].role !== MemberRole.ADMIN) return c.json({ error: "Forbidden" }, 403);
    await databases.deleteDocument(DATABASE_ID, WORKSPACES_ID, workspaceId);
    return c.json({ data: { $id: workspaceId } });
  })
  .post("/:workspaceId/join", sessionMiddleware, zValidator("json", z.object({ code: z.string() })), async (c) => {
    const { workspaceId } = c.req.param(); const { code } = c.req.valid("json");
    const databases = c.get("databases"); const user = c.get("user");
    const workspace = await databases.getDocument(DATABASE_ID, WORKSPACES_ID, workspaceId);
    if (workspace.inviteCode !== code) return c.json({ error: "Invalid invite code" }, 400);
    const ex = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", workspaceId), Query.equal("userId", user.$id)]);
    if (ex.total) return c.json({ error: "Already a member" }, 400);
    await databases.createDocument(DATABASE_ID, MEMBERS_ID, ID.unique(), { workspaceId, userId: user.$id, role: MemberRole.MEMBER });
    return c.json({ data: workspace });
  });
export default app;
