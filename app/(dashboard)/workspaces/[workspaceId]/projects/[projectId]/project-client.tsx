"use client";
import { useGetProject } from "@/features/projects/api/use-get-project";
import { useGetTasks } from "@/features/tasks/api/use-get-tasks";
import { useCreateTaskModal } from "@/features/tasks/hooks/use-create-task-modal";
import { TaskKanban } from "@/features/tasks/components/task-kanban";
import { TaskListView } from "@/features/tasks/components/task-list-view";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DottedSeparator } from "@/components/dotted-separator";
import ProjectAvatar from "@/features/projects/components/project-avatar";
import { PlusIcon, LayoutGrid, List, Loader } from "lucide-react";
import type { Task } from "@/features/tasks/types";

export default function ProjectClient({ workspaceId, projectId }: { workspaceId: string; projectId: string }) {
  const { open } = useCreateTaskModal();
  const { data: project } = useGetProject({ projectId });
  const { data, isLoading } = useGetTasks({ workspaceId, projectId });
  const tasks = ((data?.documents ?? []) as unknown) as Task[];

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {project && <ProjectAvatar name={project.name as string} image={project.imageUrl as string | undefined} className="size-8" />}
          <h1 className="text-2xl font-bold">{(project?.name as string) ?? "Project"}</h1>
        </div>
        <Button onClick={() => open()}><PlusIcon className="size-4 mr-1" />Add Task</Button>
      </div>
      <DottedSeparator />
      {isLoading ? (
        <div className="flex items-center justify-center flex-1"><Loader className="size-6 animate-spin text-muted-foreground" /></div>
      ) : (
        <Tabs defaultValue="board" className="flex-1 flex flex-col">
          <TabsList className="w-fit">
            <TabsTrigger value="board"><LayoutGrid className="size-4 mr-1.5" />Board</TabsTrigger>
            <TabsTrigger value="list"><List className="size-4 mr-1.5" />List</TabsTrigger>
          </TabsList>
          <TabsContent value="board" className="mt-4 flex-1">
            <TaskKanban data={tasks} />
          </TabsContent>
          <TabsContent value="list" className="mt-4 flex-1">
            <TaskListView data={tasks} total={data?.total ?? 0} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
