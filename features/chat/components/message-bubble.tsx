"use client";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

const COLORS = ["bg-blue-500","bg-emerald-500","bg-violet-500","bg-rose-500","bg-amber-500","bg-cyan-500"];

interface Props { body: string; senderName: string; createdAt: string; isMine: boolean; showHeader?: boolean; }
export const MessageBubble = ({ body, senderName, createdAt, isMine, showHeader = true }: Props) => {
  const initials = senderName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const color = COLORS[senderName.charCodeAt(0) % COLORS.length];
  return (
    <div className={cn("flex items-start gap-2 px-4 py-1 group", isMine && "flex-row-reverse")}>
      <div className={cn("size-8 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0 mt-0.5", color)}>{initials}</div>
      <div className={cn("flex flex-col max-w-[70%]", isMine && "items-end")}>
        {showHeader && (
          <div className={cn("flex items-baseline gap-2 mb-0.5", isMine && "flex-row-reverse")}>
            <span className="text-sm font-semibold text-neutral-800">{isMine ? "You" : senderName}</span>
            <span className="text-xs text-neutral-400">{format(new Date(createdAt), "h:mm a")}</span>
          </div>
        )}
        <div className={cn("rounded-2xl px-3.5 py-2 text-sm leading-relaxed break-words",
          isMine ? "bg-blue-600 text-white rounded-tr-sm" : "bg-white border border-neutral-200 text-neutral-800 rounded-tl-sm"
        )}>{body}</div>
      </div>
    </div>
  );
};
