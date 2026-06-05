import { redirect } from "next/navigation";
import { getCurrent } from "@/features/auth/actions";
import ProjectClient from "./project-client";
export default async function ProjectPage({ params }: { params: Promise<{ workspaceId: string; projectId: string }> }) {
  const user = await getCurrent();
  if (!user) redirect("/sign-in");
  const { workspaceId, projectId } = await params;
  return <ProjectClient workspaceId={workspaceId} projectId={projectId} />;
}
