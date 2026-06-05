import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface Props { image?: string; name: string; className?: string; }
const ProjectAvatar = ({ name, className }: Props) => (
  <Avatar className={cn("size-5 rounded-md", className)}>
    <AvatarFallback className="text-white bg-blue-600 font-semibold text-sm uppercase rounded-md">{name[0]}</AvatarFallback>
  </Avatar>
);
export default ProjectAvatar;
