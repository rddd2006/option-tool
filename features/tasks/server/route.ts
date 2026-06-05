import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { sessionMiddleware } from "@/lib/session-middleware";
import { DATABASE_ID, MEMBERS_ID, TASKS_ID } from "@/config";
import { ID, Query } from "node-appwrite";
import { createTaskSchema } from "../schemas";
import { TaskStatus } from "../types";

const app = new Hono()
  .get("/", sessionMiddleware, async (c) => {
    const { workspaceId, projectId, assigneeId, status, search, dueDate } = c.req.query();
    const databases = c.get("databases"); const user = c.get("user");
    const member = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", workspaceId), Query.equal("userId", user.$id)]);
    if (!member.total) return c.json({ error: "Forbidden" }, 403);
    const query: string[] = [Query.equal("workspaceId", workspaceId), Query.orderDesc("$createdAt")];
    if (projectId) query.push(Query.equal("projectId", projectId));
    if (assigneeId) query.push(Query.equal("assigneeId", assigneeId));
    if (status) query.push(Query.equal("status", status));
    if (search) query.push(Query.search("name", search));
    if (dueDate) query.push(Query.lessThanEqual("dueDate", new Date(dueDate).toISOString()));
    const tasks = await databases.listDocuments(DATABASE_ID, TASKS_ID, query);
    return c.json({ data: tasks });
  })
  .get("/:taskId", sessionMiddleware, async (c) => {
    const { taskId } = c.req.param(); const databases = c.get("databases");
    const task = await databases.getDocument(DATABASE_ID, TASKS_ID, taskId);
    return c.json({ data: task });
  })
  .post("/", sessionMiddleware, zValidator("json", createTaskSchema), async (c) => {
    const databases = c.get("databases"); const user = c.get("user");
    const { name, status, workspaceId, projectId, assigneeId, description, dueDate } = c.req.valid("json");
    const member = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", workspaceId), Query.equal("userId", user.$id)]);
    if (!member.total) return c.json({ error: "Forbidden" }, 403);
    const highest = await databases.listDocuments(DATABASE_ID, TASKS_ID, [Query.equal("status", status), Query.equal("workspaceId", workspaceId), Query.orderDesc("position"), Query.limit(1)]);
    const position = highest.total > 0 ? (highest.documents[0].position as number) + 1000 : 1000;
    const task = await databases.createDocument(DATABASE_ID, TASKS_ID, ID.unique(), {
      name, status, workspaceId, projectId, assigneeId, position,
      description: description ?? "",
      dueDate: dueDate ? dueDate.toISOString() : null,
    });
    return c.json({ data: task });
  })
  .patch("/:taskId", sessionMiddleware, zValidator("json", createTaskSchema.partial()), async (c) => {
    const { taskId } = c.req.param(); const databases = c.get("databases"); const user = c.get("user");
    const updates = c.req.valid("json");
    const task = await databases.getDocument(DATABASE_ID, TASKS_ID, taskId);
    const member = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", task.workspaceId as string), Query.equal("userId", user.$id)]);
    if (!member.total) return c.json({ error: "Forbidden" }, 403);
    const updated = await databases.updateDocument(DATABASE_ID, TASKS_ID, taskId, {
      ...updates, dueDate: updates.dueDate ? updates.dueDate.toISOString() : undefined,
    });
    return c.json({ data: updated });
  })
  .delete("/:taskId", sessionMiddleware, async (c) => {
    const { taskId } = c.req.param(); const databases = c.get("databases"); const user = c.get("user");
    const task = await databases.getDocument(DATABASE_ID, TASKS_ID, taskId);
    const member = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", task.workspaceId as string), Query.equal("userId", user.$id)]);
    if (!member.total) return c.json({ error: "Forbidden" }, 403);
    await databases.deleteDocument(DATABASE_ID, TASKS_ID, taskId);
    return c.json({ data: { $id: taskId } });
  })
  .post("/bulk-update", sessionMiddleware,
    zValidator("json", z.object({ tasks: z.array(z.object({ $id: z.string(), status: z.nativeEnum(TaskStatus), position: z.number() })) })),
    async (c) => {
      const databases = c.get("databases"); const user = c.get("user");
      const { tasks } = c.req.valid("json");
      const wids = new Set(await Promise.all(tasks.map(async (t) => {
        const doc = await databases.getDocument(DATABASE_ID, TASKS_ID, t.$id);
        return doc.workspaceId as string;
      })));
      for (const wid of wids) {
        const m = await databases.listDocuments(DATABASE_ID, MEMBERS_ID, [Query.equal("workspaceId", wid), Query.equal("userId", user.$id)]);
        if (!m.total) return c.json({ error: "Forbidden" }, 403);
      }
      const updated = await Promise.all(tasks.map((t) => databases.updateDocument(DATABASE_ID, TASKS_ID, t.$id, { status: t.status, position: t.position })));
      return c.json({ data: updated });
    }
  );
export default app;
