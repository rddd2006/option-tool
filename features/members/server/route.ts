import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { sessionMiddleware } from "@/lib/session-middleware";
import { DATABASE_ID, MEMBERS_ID } from "@/config";
import { Query } from "node-appwrite";
import { MemberRole } from "../types";

const app = new Hono()
  .get("/", sessionMiddleware, async (c) => {
    const { workspaceId } = c.req.query();
    const databases = c.get("databases"); const users = c.get("users"); const user = c.get("user");
    const membership = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", workspaceId), Query.equal("userId", user.$id)]);
    if (!membership.total) return c.json({ error: "Forbidden" }, 403);
    const members = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", workspaceId)]);
    const enriched = await Promise.all(members.documents.map(async (m) => {
      const u = await users.get(m.userId as string);
      return { ...m, name: u.name, email: u.email };
    }));
    return c.json({ data: { ...members, documents: enriched } });
  })
  .delete("/:memberId", sessionMiddleware, async (c) => {
    const { memberId } = c.req.param();
    const databases = c.get("databases"); const user = c.get("user");
    const memberToDelete = await databases.getDocument(DATABASE_ID, MEMBERS_ID, memberId);
    const allMembers = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", memberToDelete.workspaceId as string)]);
    const currentMember = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", memberToDelete.workspaceId as string), Query.equal("userId", user.$id)]);
    if (!currentMember.total) return c.json({ error: "Forbidden" }, 403);
    if (allMembers.total === 1) return c.json({ error: "Cannot remove last member" }, 400);
    if (currentMember.documents[0].role !== MemberRole.ADMIN && memberToDelete.userId !== user.$id) return c.json({ error: "Forbidden" }, 403);
    await databases.deleteDocument(DATABASE_ID, MEMBERS_ID, memberId);
    return c.json({ data: { $id: memberId } });
  })
  .patch("/:memberId", sessionMiddleware, zValidator("json", z.object({ role: z.nativeEnum(MemberRole) })), async (c) => {
    const { memberId } = c.req.param(); const { role } = c.req.valid("json");
    const databases = c.get("databases"); const user = c.get("user");
    const memberToUpdate = await databases.getDocument(DATABASE_ID, MEMBERS_ID, memberId);
    const allMembers = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", memberToUpdate.workspaceId as string)]);
    const currentMember = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", memberToUpdate.workspaceId as string), Query.equal("userId", user.$id)]);
    if (!currentMember.total || currentMember.documents[0].role !== MemberRole.ADMIN) return c.json({ error: "Forbidden" }, 403);
    if (allMembers.total === 1) return c.json({ error: "Cannot downgrade last admin" }, 400);
    const updated = await databases.updateDocument(DATABASE_ID, MEMBERS_ID, memberId, { role });
    return c.json({ data: updated });
  });
export default app;
