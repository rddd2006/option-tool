"use client";
import { useState, useRef, KeyboardEvent } from "react";
import { SendHorizonal } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props { placeholder?: string; onSend: (body: string) => void; disabled?: boolean; }
export const MessageInput = ({ placeholder = "Message...", onSend, disabled }: Props) => {
  const [value, setValue] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const send = () => {
    const t = value.trim();
    if (!t || disabled) return;
    onSend(t); setValue("");
    if (ref.current) ref.current.style.height = "auto";
  };
  return (
    <div className="flex items-end gap-2 p-4 bg-white border-t border-neutral-200">
      <div className="flex-1 flex items-end bg-neutral-100 rounded-xl px-4 py-2.5">
        <textarea ref={ref} rows={1} value={value}
          onChange={(e) => { setValue(e.target.value); e.target.style.height = "auto"; e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px"; }}
          onKeyDown={(e: KeyboardEvent<HTMLTextAreaElement>) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
          placeholder={placeholder} disabled={disabled}
          className="flex-1 resize-none bg-transparent text-sm text-neutral-800 placeholder:text-neutral-400 outline-none leading-relaxed max-h-[120px]" />
      </div>
      <button onClick={send} disabled={!value.trim() || disabled}
        className={cn("size-10 rounded-xl flex items-center justify-center shrink-0 transition-colors",
          value.trim() && !disabled ? "bg-blue-600 text-white hover:bg-blue-700" : "bg-neutral-200 text-neutral-400 cursor-not-allowed")}>
        <SendHorizonal className="size-4" />
      </button>
    </div>
  );
};
