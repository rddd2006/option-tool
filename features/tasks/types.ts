export enum TaskStatus {
  BACKLOG = "BACKLOG",
  TODO = "TODO",
  IN_PROGRESS = "IN_PROGRESS",
  IN_REVIEW = "IN_REVIEW",
  DONE = "DONE",
}
export interface Task {
  $id: string; $createdAt: string; name: string; status: TaskStatus;
  workspaceId: string; projectId: string; assigneeId?: string;
  description?: string; dueDate?: string; position: number;
}
