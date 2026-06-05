import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { sessionMiddleware } from "@/lib/session-middleware";
import { DATABASE_ID, MEMBERS_ID, PROJECTS_ID } from "@/config";
import { ID, Query } from "node-appwrite";
import { createProjectSchema, updateProjectSchema } from "../schemas";

const app = new Hono()
  .get("/", sessionMiddleware, async (c) => {
    const { workspaceId } = c.req.query();
    const databases = c.get("databases"); const user = c.get("user");
    const member = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", workspaceId), Query.equal("userId", user.$id)]);
    if (!member.total) return c.json({ error: "Forbidden" }, 403);
    const projects = await databases.listDocuments(DATABASE_ID, PROJECTS_ID, [Query.equal("workspaceId", workspaceId), Query.orderDesc("$createdAt")]);
    return c.json({ data: projects });
  })
  .get("/:projectId", sessionMiddleware, async (c) => {
    const { projectId } = c.req.param(); const databases = c.get("databases");
    const project = await databases.getDocument(DATABASE_ID, PROJECTS_ID, projectId);
    return c.json({ data: project });
  })
  .post("/", sessionMiddleware, zValidator("json", createProjectSchema), async (c) => {
    const databases = c.get("databases"); const user = c.get("user");
    const { name, workspaceId } = c.req.valid("json");
    const member = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", workspaceId), Query.equal("userId", user.$id)]);
    if (!member.total) return c.json({ error: "Forbidden" }, 403);
    const project = await databases.createDocument(DATABASE_ID, PROJECTS_ID, ID.unique(), { name, workspaceId });
    return c.json({ data: project });
  })
  .patch("/:projectId", sessionMiddleware, zValidator("json", updateProjectSchema), async (c) => {
    const { projectId } = c.req.param(); const databases = c.get("databases"); const user = c.get("user");
    const { name } = c.req.valid("json");
    const project = await databases.getDocument(DATABASE_ID, PROJECTS_ID, projectId);
    const member = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", project.workspaceId as string), Query.equal("userId", user.$id)]);
    if (!member.total) return c.json({ error: "Forbidden" }, 403);
    const updated = await databases.updateDocument(DATABASE_ID, PROJECTS_ID, projectId, { name });
    return c.json({ data: updated });
  })
  .delete("/:projectId", sessionMiddleware, async (c) => {
    const { projectId } = c.req.param(); const databases = c.get("databases"); const user = c.get("user");
    const project = await databases.getDocument(DATABASE_ID, PROJECTS_ID, projectId);
    const member = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", project.workspaceId as string), Query.equal("userId", user.$id)]);
    if (!member.total) return c.json({ error: "Forbidden" }, 403);
    await databases.deleteDocument(DATABASE_ID, PROJECTS_ID, projectId);
    return c.json({ data: { $id: projectId } });
  });
export default app;
