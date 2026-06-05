"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { createProjectSchema } from "../schemas";
import { useCreateProject } from "../api/use-create-project";
import { useWorkspaceId } from "@/features/workspaces/hooks/use-workspace-id";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DottedSeparator } from "@/components/dotted-separator";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Props { onCancel?: () => void; }
const CreateProjectForm = ({ onCancel }: Props) => {
  const workspaceId = useWorkspaceId();
  const { mutate, isPending } = useCreateProject();
  const form = useForm<z.infer<typeof createProjectSchema>>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: { name: "", workspaceId },
  });
  const onSubmit = (values: z.infer<typeof createProjectSchema>) => {
    mutate({ json: values }, { onSuccess: () => { form.reset(); onCancel?.(); } });
  };
  return (
    <Card className="w-full h-full border-none shadow-none">
      <CardHeader className="flex p-7"><CardTitle className="text-xl font-bold">Create a new project</CardTitle></CardHeader>
      <div className="px-7"><DottedSeparator /></div>
      <CardContent className="p-7">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField name="name" control={form.control} render={({ field }) => (
              <FormItem>
                <FormLabel>Project Name</FormLabel>
                <FormControl><Input placeholder="Enter project name" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="flex items-center justify-between mt-7">
              <Button type="button" size="lg" variant="secondary" onClick={onCancel} disabled={isPending}>Cancel</Button>
              <Button type="submit" size="lg" disabled={isPending}>Create Project</Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
export default CreateProjectForm;
