"use client";
import { useState } from "react";
import { Hash, MessageSquare, Plus, ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetChannels } from "../api/use-get-channels";
import { useGetWorkspaceMembers } from "../api/use-get-workspace-members";
import { useCreateChannel } from "../api/use-create-channel";
import { ChannelView } from "./channel-view";
import { DmView } from "./dm-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";

type View = { type: "channel"; channelId: string; channelName: string } | { type: "dm"; peerId: string; peerName: string } | null;
interface Props { workspaceId: string; currentUserId: string; currentUserName: string; }

export const ChatPanel = ({ workspaceId, currentUserId, currentUserName }: Props) => {
  const [view, setView] = useState<View>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [chExp, setChExp] = useState(true);
  const [dmExp, setDmExp] = useState(true);
  const { data: channelsData } = useGetChannels(workspaceId);
  const { data: membersData } = useGetWorkspaceMembers(workspaceId);
  const { mutate: createChannel, isPending } = useCreateChannel();
  const { register, handleSubmit, reset } = useForm<{ name: string }>();
  type Channel = { $id: string; name: string };
  type Peer = { userId: string; userName: string; userEmail: string };
  const channels = ((channelsData?.documents ?? []) as unknown) as Channel[];
  const peers = (((membersData?.documents ?? []) as unknown) as Peer[]).filter((m) => m.userId !== currentUserId);

  return (
    <div className="flex h-full rounded-xl overflow-hidden border border-neutral-200 shadow-sm bg-white">
      <aside className="w-60 shrink-0 bg-[#1a1d21] flex flex-col">
        <div className="px-4 py-4 border-b border-white/10">
          <h2 className="text-white font-bold text-base truncate">Team Chat</h2>
          <p className="text-white/40 text-xs mt-0.5 truncate">{currentUserName}</p>
        </div>
        <div className="flex-1 overflow-y-auto py-3 space-y-1">
          <div>
            <button onClick={() => setChExp((v) => !v)} className="flex items-center gap-1 px-3 py-1 w-full text-white/60 hover:text-white text-xs font-semibold uppercase tracking-wider">
              {chExp ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />}Channels
            </button>
            {chExp && (
              <div className="mt-0.5 space-y-0.5">
                {channels.map((ch) => (
                  <button key={ch.$id} onClick={() => setView({ type: "channel", channelId: ch.$id, channelName: ch.name })}
                    className={cn("flex items-center gap-2 px-4 py-1.5 w-full text-sm rounded-md mx-1 transition-colors",
                      view?.type === "channel" && view.channelId === ch.$id ? "bg-blue-600 text-white" : "text-white/60 hover:bg-white/10 hover:text-white")}>
                    <Hash className="size-3.5 shrink-0" /><span className="truncate">{ch.name}</span>
                  </button>
                ))}
                <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-1.5 w-full text-sm text-white/40 hover:text-white hover:bg-white/10 rounded-md mx-1">
                  <Plus className="size-3.5" />Add channel
                </button>
              </div>
            )}
          </div>
          <div className="mt-3">
            <button onClick={() => setDmExp((v) => !v)} className="flex items-center gap-1 px-3 py-1 w-full text-white/60 hover:text-white text-xs font-semibold uppercase tracking-wider">
              {dmExp ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />}Direct Messages
            </button>
            {dmExp && (
              <div className="mt-0.5 space-y-0.5">
                {peers.length === 0 && <p className="px-4 text-white/30 text-xs py-1">No other members</p>}
                {peers.map((peer) => {
                  const name = peer.userName ?? peer.userEmail ?? peer.userId;
                  const initials = name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2);
                  return (
                    <button key={peer.userId} onClick={() => setView({ type: "dm", peerId: peer.userId, peerName: name })}
                      className={cn("flex items-center gap-2 px-4 py-1.5 w-full text-sm rounded-md mx-1 transition-colors",
                        view?.type === "dm" && view.peerId === peer.userId ? "bg-blue-600 text-white" : "text-white/60 hover:bg-white/10 hover:text-white")}>
                      <div className="size-5 rounded-full bg-emerald-600 flex items-center justify-center text-[9px] font-bold text-white shrink-0">{initials}</div>
                      <span className="truncate">{name}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </aside>
      <main className="flex-1 flex flex-col min-w-0">
        {!view && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-neutral-400 bg-neutral-50">
            <MessageSquare className="size-14 opacity-20" />
            <p className="font-semibold text-neutral-500">Welcome to Chat</p>
            <p className="text-sm text-center max-w-xs">Select a channel or teammate to start messaging.</p>
          </div>
        )}
        {view?.type === "channel" && <ChannelView key={view.channelId} workspaceId={workspaceId} channelId={view.channelId} channelName={view.channelName} currentUserId={currentUserId} />}
        {view?.type === "dm" && <DmView key={view.peerId} workspaceId={workspaceId} peerId={view.peerId} peerName={view.peerName} currentUserId={currentUserId} />}
      </main>
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create a channel</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit((v) => createChannel({ workspaceId, name: v.name }, { onSuccess: () => { reset(); setShowCreate(false); } }))} className="space-y-4">
            <Input {...register("name", { required: true })} placeholder="e.g. general" />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
              <Button type="submit" disabled={isPending}>Create</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
