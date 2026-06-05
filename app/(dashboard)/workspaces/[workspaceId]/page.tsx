import { redirect } from "next/navigation";
import { getCurrent } from "@/features/auth/actions";
import WorkspaceClient from "./workspace-client";
export default async function WorkspacePage({ params }: { params: Promise<{ workspaceId: string }> }) {
  const user = await getCurrent();
  if (!user) redirect("/sign-in");
  const { workspaceId } = await params;
  return <WorkspaceClient workspaceId={workspaceId} />;
}
