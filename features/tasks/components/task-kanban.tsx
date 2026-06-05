"use client";
import { useCallback, useEffect, useState } from "react";
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { TaskStatus } from "../types";
import { snakeCaseToTitleCase } from "@/lib/utils";
import { useBulkUpdateTasks } from "../api/use-bulk-update-tasks";
import { useCreateTaskModal } from "../hooks/use-create-task-modal";
import { useEditTaskModal } from "../hooks/use-edit-task-modal";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskStatusBadge } from "./task-status-badge";
import { format } from "date-fns";

type KanbanTask = { $id: string; name: string; status: TaskStatus; position: number; dueDate?: string; };
const statusOrder: TaskStatus[] = [TaskStatus.BACKLOG, TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.IN_REVIEW, TaskStatus.DONE];
const statusColors: Record<TaskStatus, string> = {
  [TaskStatus.BACKLOG]: "bg-pink-400", [TaskStatus.TODO]: "bg-red-400",
  [TaskStatus.IN_PROGRESS]: "bg-yellow-400", [TaskStatus.IN_REVIEW]: "bg-blue-400", [TaskStatus.DONE]: "bg-emerald-400",
};

export const TaskKanban = ({ data }: { data: KanbanTask[] }) => {
  const { mutate: bulkUpdate } = useBulkUpdateTasks();
  const { open: openCreate } = useCreateTaskModal();
  const { open: openEdit } = useEditTaskModal();
  const [boards, setBoards] = useState<Record<TaskStatus, KanbanTask[]>>(() => {
    const b = {} as Record<TaskStatus, KanbanTask[]>;
    statusOrder.forEach((s) => { b[s] = []; });
    data.forEach((t) => b[t.status]?.push(t));
    statusOrder.forEach((s) => b[s].sort((a, b) => a.position - b.position));
    return b;
  });
  useEffect(() => {
    const b = {} as Record<TaskStatus, KanbanTask[]>;
    statusOrder.forEach((s) => { b[s] = []; });
    data.forEach((t) => b[t.status]?.push(t));
    statusOrder.forEach((s) => b[s].sort((a, bb) => a.position - bb.position));
    setBoards(b);
  }, [data]);
  const onDragEnd = useCallback((result: DropResult) => {
    if (!result.destination) return;
    const src = result.source.droppableId as TaskStatus;
    const dst = result.destination.droppableId as TaskStatus;
    const nb = { ...boards };
    nb[src] = [...boards[src]]; if (src !== dst) nb[dst] = [...boards[dst]];
    const [moved] = nb[src].splice(result.source.index, 1);
    moved.status = dst; nb[dst].splice(result.destination.index, 0, moved);
    setBoards(nb);
    bulkUpdate(statusOrder.flatMap((s) => nb[s].map((t, i) => ({ $id: t.$id, status: s, position: (i + 1) * 1000 }))));
  }, [boards, bulkUpdate]);
  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex overflow-x-auto gap-x-4 pb-4">
        {statusOrder.map((status) => (
          <div key={status} className="flex-shrink-0 w-72">
            <div className="bg-muted rounded-t-md p-2.5 flex items-center justify-between">
              <div className="flex items-center gap-x-2">
                <div className={"size-2 rounded-full " + statusColors[status]} />
                <h2 className="text-sm font-medium">{snakeCaseToTitleCase(status)}</h2>
                <span className="text-xs text-muted-foreground bg-neutral-200 rounded px-1.5 py-0.5">{boards[status].length}</span>
              </div>
              <Button size="icon" variant="ghost" className="size-6" onClick={() => openCreate(status)}>
                <PlusIcon className="size-4 text-neutral-500" />
              </Button>
            </div>
            <Droppable droppableId={status}>
              {(provided) => (
                <div ref={provided.innerRef} {...provided.droppableProps} className="min-h-48 bg-muted/50 rounded-b-md p-2 space-y-2 border border-t-0">
                  {boards[status].map((task, index) => (
                    <Draggable key={task.$id} draggableId={task.$id} index={index}>
                      {(prov) => (
                        <div ref={prov.innerRef} {...prov.draggableProps} {...prov.dragHandleProps}
                          onClick={() => openEdit(task.$id)}
                          className="bg-white rounded-md p-3 shadow-sm cursor-pointer hover:shadow-md transition space-y-2">
                          <p className="text-sm font-medium line-clamp-2">{task.name}</p>
                          <TaskStatusBadge status={task.status} />
                          {task.dueDate && <p className="text-xs text-muted-foreground">{format(new Date(task.dueDate), "MMM d, yyyy")}</p>}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        ))}
      </div>
    </DragDropContext>
  );
};
