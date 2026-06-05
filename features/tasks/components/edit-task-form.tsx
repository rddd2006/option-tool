"use client";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createTaskSchema } from "../schemas";
import { useUpdateTask } from "../api/use-update-task";
import { useGetTask } from "../api/use-get-task";
import { useGetMembers } from "@/features/members/api/use-get-members";
import { useGetProjects } from "@/features/projects/api/use-get-projects";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DottedSeparator } from "@/components/dotted-separator";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TaskStatus } from "../types";
import { snakeCaseToTitleCase } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Loader } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props { taskId: string; onCancel?: () => void; }
const EditTaskForm = ({ taskId, onCancel }: Props) => {
  const { data: task, isLoading } = useGetTask({ taskId });
  const { mutate, isPending } = useUpdateTask();
  const workspaceId = (task?.workspaceId as string) ?? "";
  const { data: members } = useGetMembers({ workspaceId });
  const { data: projects } = useGetProjects({ workspaceId });
  const form = useForm<z.infer<typeof createTaskSchema>>({
    resolver: zodResolver(createTaskSchema),
    defaultValues: { name: "", workspaceId: "", status: TaskStatus.TODO, projectId: "", assigneeId: "", description: "" },
  });
  useEffect(() => {
    if (task) form.reset({
      name: task.name as string, workspaceId: task.workspaceId as string,
      status: task.status as TaskStatus, projectId: task.projectId as string,
      assigneeId: (task.assigneeId as string) ?? "",
      description: (task.description as string) ?? "",
      dueDate: task.dueDate ? new Date(task.dueDate as string) : undefined,
    });
  }, [task, form]);
  if (isLoading) return <div className="flex items-center justify-center p-8"><Loader className="size-6 animate-spin" /></div>;
  const onSubmit = (values: z.infer<typeof createTaskSchema>) => {
    mutate({ taskId, param: { taskId }, json: values }, { onSuccess: () => onCancel?.() });
  };
  return (
    <Card className="w-full h-full border-none shadow-none">
      <CardHeader className="flex p-7"><CardTitle className="text-xl font-bold">Edit Task</CardTitle></CardHeader>
      <div className="px-7"><DottedSeparator /></div>
      <CardContent className="p-7">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField name="name" control={form.control} render={({ field }) => (
              <FormItem><FormLabel>Task Name</FormLabel><FormControl><Input placeholder="Enter task name" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField name="dueDate" control={form.control} render={({ field }) => (
              <FormItem><FormLabel>Due Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button variant="outline" className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                        {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent>
                </Popover><FormMessage />
              </FormItem>
            )} />
            <FormField name="assigneeId" control={form.control} render={({ field }) => (
              <FormItem><FormLabel>Assignee</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select assignee" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {members?.documents.map((m: Record<string, unknown>) => (
                      <SelectItem key={m.$id as string} value={m.userId as string}>{m.name as string}</SelectItem>
                    ))}
                  </SelectContent>
                </Select><FormMessage />
              </FormItem>
            )} />
            <FormField name="status" control={form.control} render={({ field }) => (
              <FormItem><FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select status" /></SelectTrigger></FormControl>
                  <SelectContent>{Object.values(TaskStatus).map((s) => <SelectItem key={s} value={s}>{snakeCaseToTitleCase(s)}</SelectItem>)}</SelectContent>
                </Select><FormMessage />
              </FormItem>
            )} />
            <FormField name="projectId" control={form.control} render={({ field }) => (
              <FormItem><FormLabel>Project</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {projects?.documents.map((p: Record<string, unknown>) => (
                      <SelectItem key={p.$id as string} value={p.$id as string}>{p.name as string}</SelectItem>
                    ))}
                  </SelectContent>
                </Select><FormMessage />
              </FormItem>
            )} />
            <div className="flex items-center justify-between mt-7">
              <Button type="button" size="lg" variant="secondary" onClick={onCancel} disabled={isPending}>Cancel</Button>
              <Button type="submit" size="lg" disabled={isPending}>Save Changes</Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
export default EditTaskForm;
