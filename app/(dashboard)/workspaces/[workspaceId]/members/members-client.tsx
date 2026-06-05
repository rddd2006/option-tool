"use client";
import { useGetMembers } from "@/features/members/api/use-get-members";
import { useDeleteMember } from "@/features/members/api/use-delete-member";
import { useUpdateMember } from "@/features/members/api/use-update-member";
import { MemberRole } from "@/features/members/types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DottedSeparator } from "@/components/dotted-separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreVertical, Shield, Trash } from "lucide-react";

export default function MembersClient({ workspaceId }: { workspaceId: string }) {
  const { data } = useGetMembers({ workspaceId });
  const { mutate: del } = useDeleteMember();
  const { mutate: upd } = useUpdateMember();
  type Member = { $id: string; name: string; email: string; role: MemberRole; userId: string };
  const members = ((data?.documents ?? []) as unknown) as Member[];

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Members ({members.length})</h1>
      </div>
      <DottedSeparator />
      <div className="bg-white rounded-lg border divide-y">
        {members.map((member) => (
          <div key={member.$id} className="flex items-center gap-4 p-4">
            <Avatar className="size-10 border">
              <AvatarFallback className="bg-neutral-200 font-medium">{member.name?.[0]?.toUpperCase() ?? "U"}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{member.name}</p>
              <p className="text-xs text-muted-foreground truncate">{member.email}</p>
            </div>
            <Badge variant={member.role === MemberRole.ADMIN ? "default" : "outline"}>{member.role}</Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon"><MoreVertical className="size-4" /></Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => upd({ memberId: member.$id, role: member.role === MemberRole.ADMIN ? MemberRole.MEMBER : MemberRole.ADMIN })}>
                  <Shield className="size-4 mr-2" />{member.role === MemberRole.ADMIN ? "Demote to Member" : "Promote to Admin"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => del({ memberId: member.$id })} className="text-destructive focus:text-destructive">
                  <Trash className="size-4 mr-2" />Remove Member
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ))}
        {members.length === 0 && <div className="p-8 text-center text-sm text-muted-foreground">No members found</div>}
      </div>
    </div>
  );
}
