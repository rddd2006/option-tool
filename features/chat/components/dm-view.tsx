"use client";
import { useEffect, useRef } from "react";
import { Loader } from "lucide-react";
import { MessageBubble } from "./message-bubble";
import { MessageInput } from "./message-input";
import { useGetDirectMessages } from "../api/use-get-direct-messages";
import { useSendDirectMessage } from "../api/use-send-direct-message";

interface Props { workspaceId: string; peerId: string; peerName: string; currentUserId: string; }
export const DmView = ({ workspaceId, peerId, peerName, currentUserId }: Props) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const { data, isLoading } = useGetDirectMessages(workspaceId, peerId);
  const { mutate: send, isPending } = useSendDirectMessage();
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [data]);
  type DM = { $id: string; $createdAt: string; body: string; senderId: string; senderName: string };
  const messages = ((data?.documents ?? []) as unknown) as DM[];
  const initials = peerName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2.5 px-4 py-3 border-b border-neutral-200 bg-white shrink-0">
        <div className="size-8 rounded-full bg-emerald-500 flex items-center justify-center text-white text-xs font-semibold">{initials}</div>
        <h2 className="font-semibold text-neutral-800">{peerName}</h2>
      </div>
      <div className="flex-1 overflow-y-auto py-4 bg-neutral-50">
        {isLoading ? <div className="flex items-center justify-center h-full"><Loader className="size-5 animate-spin" /></div>
          : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-neutral-400">
              <div className="size-14 rounded-full bg-neutral-200 flex items-center justify-center text-xl font-semibold">{initials}</div>
              <p className="text-sm mt-2">Start a conversation with {peerName}</p>
            </div>
          ) : messages.map((msg, i) => {
            const isMine = msg.senderId === currentUserId;
            const prev = messages[i - 1];
            const showHeader = !prev || prev.senderId !== msg.senderId || new Date(msg.$createdAt).getTime() - new Date(prev.$createdAt).getTime() > 300000;
            return <MessageBubble key={msg.$id} body={msg.body} senderName={isMine ? "You" : msg.senderName} createdAt={msg.$createdAt} isMine={isMine} showHeader={showHeader} />;
          })}
        <div ref={bottomRef} />
      </div>
      <MessageInput placeholder={"Message " + peerName} onSend={(body) => send({ workspaceId, receiverId: peerId, body })} disabled={isPending} />
    </div>
  );
};
