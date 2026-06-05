"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

export type CalendarProps = {
  mode?: "single";
  selected?: Date;
  onSelect?: (date: Date | undefined) => void;
  className?: string;
};
export function Calendar({ selected, onSelect, className }: CalendarProps) {
  const value = selected ? selected.toISOString().split("T")[0] : "";
  return (
    <div className={cn("p-3", className)}>
      <input type="date" value={value}
        onChange={(e) => onSelect?.(e.target.value ? new Date(e.target.value + "T00:00:00") : undefined)}
        className="w-full px-3 py-2 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
    </div>
  );
}
