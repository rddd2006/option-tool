"use client";
import { useEffect, useRef } from "react";
import { Hash, Loader } from "lucide-react";
import { MessageBubble } from "./message-bubble";
import { MessageInput } from "./message-input";
import { useGetMessages } from "../api/use-get-messages";
import { useSendMessage } from "../api/use-send-message";

interface Props { workspaceId: string; channelId: string; channelName: string; currentUserId: string; }
export const ChannelView = ({ workspaceId, channelId, channelName, currentUserId }: Props) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const { data, isLoading } = useGetMessages(channelId);
  const { mutate: send, isPending } = useSendMessage();
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [data]);
  type Msg = { $id: string; $createdAt: string; body: string; userId: string; userName: string };
  const messages = ((data?.documents ?? []) as unknown) as Msg[];
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-neutral-200 bg-white shrink-0">
        <Hash className="size-5 text-neutral-500" /><h2 className="font-semibold text-neutral-800">{channelName}</h2>
      </div>
      <div className="flex-1 overflow-y-auto py-4 bg-neutral-50">
        {isLoading ? <div className="flex items-center justify-center h-full"><Loader className="size-5 animate-spin text-neutral-400" /></div>
          : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-neutral-400">
              <Hash className="size-10 opacity-30" />
              <p className="text-sm">No messages yet. Start the conversation!</p>
            </div>
          ) : messages.map((msg, i) => {
            const prev = messages[i - 1];
            const showHeader = !prev || prev.userId !== msg.userId || new Date(msg.$createdAt).getTime() - new Date(prev.$createdAt).getTime() > 300000;
            return <MessageBubble key={msg.$id} body={msg.body} senderName={msg.userName} createdAt={msg.$createdAt} isMine={msg.userId === currentUserId} showHeader={showHeader} />;
          })}
        <div ref={bottomRef} />
      </div>
      <MessageInput placeholder={"Message #" + channelName} onSend={(body) => send({ workspaceId, channelId, body })} disabled={isPending} />
    </div>
  );
};
