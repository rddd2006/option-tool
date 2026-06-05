import { redirect } from "next/navigation";
import { getCurrent } from "@/features/auth/actions";
import { ChatPanel } from "@/features/chat/components/chat-panel";
export default async function ChatPage({ params }: { params: Promise<{ workspaceId: string }> }) {
  const user = await getCurrent();
  if (!user) redirect("/sign-in");
  const { workspaceId } = await params;
  return (
    <div className="h-[calc(100vh-120px)]">
      <ChatPanel workspaceId={workspaceId} currentUserId={user.$id} currentUserName={user.name} />
    </div>
  );
}
