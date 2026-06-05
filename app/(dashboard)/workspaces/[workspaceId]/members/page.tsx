import { redirect } from "next/navigation";
import { getCurrent } from "@/features/auth/actions";
import MembersClient from "./members-client";
export default async function MembersPage({ params }: { params: Promise<{ workspaceId: string }> }) {
  const user = await getCurrent();
  if (!user) redirect("/sign-in");
  const { workspaceId } = await params;
  return <MembersClient workspaceId={workspaceId} />;
}
