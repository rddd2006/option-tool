import { redirect } from "next/navigation";
import { getCurrent } from "@/features/auth/actions";
import TasksClient from "./tasks-client";
export default async function TasksPage({ params }: { params: Promise<{ workspaceId: string }> }) {
  const user = await getCurrent();
  if (!user) redirect("/sign-in");
  const { workspaceId } = await params;
  return <TasksClient workspaceId={workspaceId} />;
}
