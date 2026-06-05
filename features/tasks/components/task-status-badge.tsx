import { Badge } from "@/components/ui/badge";
import { TaskStatus } from "../types";
import { snakeCaseToTitleCase } from "@/lib/utils";

const statusColors: Record<TaskStatus, string> = {
  [TaskStatus.BACKLOG]: "border-pink-300 bg-pink-100 text-pink-700",
  [TaskStatus.TODO]: "border-red-300 bg-red-100 text-red-700",
  [TaskStatus.IN_PROGRESS]: "border-yellow-300 bg-yellow-100 text-yellow-700",
  [TaskStatus.IN_REVIEW]: "border-blue-300 bg-blue-100 text-blue-700",
  [TaskStatus.DONE]: "border-emerald-300 bg-emerald-100 text-emerald-700",
};
export const TaskStatusBadge = ({ status }: { status: TaskStatus }) => (
  <Badge variant="outline" className={statusColors[status]}>{snakeCaseToTitleCase(status)}</Badge>
);
