import { redirect } from "next/navigation";
import { getCurrent } from "@/features/auth/actions";
import SettingsClient from "./settings-client";
export default async function SettingsPage({ params }: { params: Promise<{ workspaceId: string }> }) {
  const user = await getCurrent();
  if (!user) redirect("/sign-in");
  const { workspaceId } = await params;
  return <SettingsClient workspaceId={workspaceId} />;
}
