"use client";
import { cn } from "@/lib/utils";
import { Settings, MessageSquare } from "lucide-react";
import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { GoHome, GoHomeFill, GoCheckCircle, GoCheckCircleFill, GoPeople } from "react-icons/go";

export const Navigation = () => {
  const pathname = usePathname();
  const params = useParams();
  const workspaceId = params?.workspaceId as string | undefined;

  const routes = [
    { href: workspaceId ? `/workspaces/${workspaceId}` : "/", label: "Home", icon: GoHome, activeIcon: GoHomeFill },
    { href: workspaceId ? `/workspaces/${workspaceId}/tasks` : "/", label: "My Tasks", icon: GoCheckCircle, activeIcon: GoCheckCircleFill },
    { href: workspaceId ? `/workspaces/${workspaceId}/members` : "/", label: "Members", icon: GoPeople, activeIcon: GoPeople },
    ...(workspaceId ? [{ href: `/workspaces/${workspaceId}/chat`, label: "Chat", icon: MessageSquare, activeIcon: MessageSquare }] : []),
    { href: workspaceId ? `/workspaces/${workspaceId}/settings` : "/", label: "Settings", icon: Settings, activeIcon: Settings },
  ];

  return (
    <ul>
      {routes.map((route) => {
        const isActive = pathname === route.href;
        const Icon = isActive ? route.activeIcon : route.icon;
        return (
          <Link href={route.href} key={route.href}>
            <div className={cn(
              "flex items-center gap-2.5 p-2.5 rounded-md font-medium hover:text-primary transition text-neutral-500",
              isActive && "bg-white shadow-sm hover:opacity-100 text-primary"
            )}>
              <Icon className="size-5 text-neutral-500" />
              {route.label}
            </div>
          </Link>
        );
      })}
    </ul>
  );
};
