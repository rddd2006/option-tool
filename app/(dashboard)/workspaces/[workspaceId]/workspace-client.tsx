"use client";
import { useGetTasks } from "@/features/tasks/api/use-get-tasks";
import { useGetProjects } from "@/features/projects/api/use-get-projects";
import { useGetMembers } from "@/features/members/api/use-get-members";
import { TaskStatusBadge } from "@/features/tasks/components/task-status-badge";
import { useCreateTaskModal } from "@/features/tasks/hooks/use-create-task-modal";
import { useCreateProjectModal } from "@/features/projects/hooks/use-create-project-modal";
import { Button } from "@/components/ui/button";
import { DottedSeparator } from "@/components/dotted-separator";
import ProjectAvatar from "@/features/projects/components/project-avatar";
import { PlusIcon, FolderIcon, UsersIcon, CheckSquareIcon, BarChartIcon } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function WorkspaceClient({ workspaceId }: { workspaceId: string }) {
  const { data: tasks } = useGetTasks({ workspaceId });
  const { data: projects } = useGetProjects({ workspaceId });
  const { data: members } = useGetMembers({ workspaceId });
  const { open: openTask } = useCreateTaskModal();
  const { open: openProject } = useCreateProjectModal();

  type TaskDoc = { $id: string; name: string; status: string; dueDate?: string; projectId?: string };
  const taskDocs = ((tasks?.documents ?? []) as unknown) as TaskDoc[];
  type ProjectDoc = { $id: string; name: string; imageUrl?: string };
  const projectDocs = ((projects?.documents ?? []) as unknown) as ProjectDoc[];
  type MemberDoc = { $id: string; name: string; role: string; userId: string };
  const memberDocs = ((members?.documents ?? []) as unknown) as MemberDoc[];
  const doneTasks = taskDocs.filter((t) => t.status === 'DONE').length;

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Tasks", value: tasks?.total ?? 0, icon: CheckSquareIcon, color: "text-blue-600 bg-blue-50 border-blue-100" },
          { label: "Projects", value: projects?.total ?? 0, icon: FolderIcon, color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
          { label: "Members", value: members?.total ?? 0, icon: UsersIcon, color: "text-violet-600 bg-violet-50 border-violet-100" },
          { label: "Completed", value: doneTasks, icon: BarChartIcon, color: "text-amber-600 bg-amber-50 border-amber-100" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-lg border p-4 flex items-center gap-3">
            <div className={"p-2 rounded-lg border " + color}><Icon className="size-5" /></div>
            <div><p className="text-2xl font-bold">{value}</p><p className="text-xs text-muted-foreground">{label}</p></div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4 flex-1">
        <div className="bg-white rounded-lg border flex flex-col">
          <div className="p-4 flex items-center justify-between">
            <h3 className="font-semibold text-lg">Tasks</h3>
            <Button size="sm" onClick={() => openTask()}><PlusIcon className="size-4 mr-1" />Add Task</Button>
          </div>
          <DottedSeparator />
          <div className="flex-1 overflow-y-auto divide-y">
            {taskDocs.slice(0, 6).map((task) => (
              <div key={task.$id as string} className="flex items-center gap-3 p-3 hover:bg-neutral-50 transition">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{task.name as string}</p>
                  {task.dueDate && <p className="text-xs text-muted-foreground">{format(new Date(task.dueDate as string), "MMM d, yyyy")}</p>}
                </div>
                <TaskStatusBadge status={task.status as unknown as import('@/features/tasks/types').TaskStatus} />
              </div>
            ))}
            {taskDocs.length === 0 && <div className="p-8 text-center text-sm text-muted-foreground">No tasks yet. Create your first task!</div>}
          </div>
          {(tasks?.total ?? 0) > 6 && (
            <div className="p-3 border-t text-center">
              <Link href={"/workspaces/" + workspaceId + "/tasks"} className="text-xs text-blue-600 hover:underline">View all {tasks?.total} tasks →</Link>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg border flex flex-col">
          <div className="p-4 flex items-center justify-between">
            <h3 className="font-semibold text-lg">Projects</h3>
            <Button size="sm" onClick={() => openProject()}><PlusIcon className="size-4 mr-1" />New Project</Button>
          </div>
          <DottedSeparator />
          <div className="flex-1 overflow-y-auto divide-y">
            {projectDocs.map((project) => (
              <Link key={project.$id as string} href={"/workspaces/" + workspaceId + "/projects/" + project.$id}
                className="flex items-center gap-3 p-3 hover:bg-neutral-50 transition">
                <ProjectAvatar name={project.name as string} image={project.imageUrl as string | undefined} className="size-8" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{project.name as string}</p>
                  <p className="text-xs text-muted-foreground">{taskDocs.filter((t) => t.projectId === project.$id).length} tasks</p>
                </div>
              </Link>
            ))}
            {projectDocs.length === 0 && <div className="p-8 text-center text-sm text-muted-foreground">No projects yet.</div>}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border">
        <div className="p-4"><h3 className="font-semibold">Members ({memberDocs.length})</h3></div>
        <DottedSeparator />
        <div className="p-4 flex flex-wrap gap-3">
          {memberDocs.map((m) => (
            <div key={m.$id as string} className="flex items-center gap-2 bg-neutral-50 rounded-lg px-3 py-2 border">
              <div className="size-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                {(m.name as string)?.[0]?.toUpperCase() ?? "U"}
              </div>
              <div>
                <p className="text-sm font-medium">{m.name as string}</p>
                <p className="text-xs text-muted-foreground">{m.role}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
