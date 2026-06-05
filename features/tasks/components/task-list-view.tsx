"use client";
import { TaskStatus } from "../types";
import { TaskStatusBadge } from "./task-status-badge";
import { format } from "date-fns";
import { useEditTaskModal } from "../hooks/use-edit-task-modal";
import { useDeleteTask } from "../api/use-delete-task";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Pencil, Trash } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { DottedSeparator } from "@/components/dotted-separator";

type ListTask = { $id: string; name: string; status: TaskStatus; dueDate?: string; $createdAt: string; };
export const TaskListView = ({ data, total }: { data: ListTask[]; total: number }) => {
  const { open: openEdit } = useEditTaskModal();
  const { mutate: deleteTask } = useDeleteTask();
  return (
    <div className="rounded-lg border bg-white">
      <div className="p-4 flex items-center justify-between">
        <p className="text-sm font-medium">{total} Tasks</p>
      </div>
      <DottedSeparator />
      <div className="divide-y">
        {data.map((task) => (
          <div key={task.$id} className="flex items-center gap-x-4 p-4 hover:bg-muted/50 transition group">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate cursor-pointer hover:underline" onClick={() => openEdit(task.$id)}>{task.name}</p>
            </div>
            <TaskStatusBadge status={task.status} />
            {task.dueDate && <p className="text-xs text-muted-foreground whitespace-nowrap">{format(new Date(task.dueDate), "MMM d, yyyy")}</p>}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-7 opacity-0 group-hover:opacity-100 transition"><MoreHorizontal className="size-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => openEdit(task.$id)}><Pencil className="size-4 mr-2" />Edit</DropdownMenuItem>
                <DropdownMenuItem onClick={() => deleteTask({ taskId: task.$id })} className="text-destructive focus:text-destructive"><Trash className="size-4 mr-2" />Delete</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
        {!data.length && <div className="p-8 text-center text-sm text-muted-foreground">No tasks found</div>}
      </div>
    </div>
  );
};
