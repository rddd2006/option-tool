"use client";
import { useEffect } from "react";
import { useGetWorkspace } from "@/features/workspaces/api/use-get-workspace";
import { useUpdateWorkspace } from "@/features/workspaces/api/use-update-workspace";
import { useDeleteWorkspace } from "@/features/workspaces/api/use-delete-workspace";
import { useForm } from "react-hook-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DottedSeparator } from "@/components/dotted-separator";

export default function SettingsClient({ workspaceId }: { workspaceId: string }) {
  const { data: workspace } = useGetWorkspace({ workspaceId });
  const { mutate: update, isPending: updating } = useUpdateWorkspace();
  const { mutate: del, isPending: deleting } = useDeleteWorkspace();
  const form = useForm<{ name: string }>({ defaultValues: { name: "" } });
  useEffect(() => { if (workspace) form.reset({ name: workspace.name as string }); }, [workspace, form]);

  return (
    <div className="h-full flex flex-col space-y-4">
      <h1 className="text-2xl font-bold">Settings</h1>
      <DottedSeparator />
      <Card>
        <CardHeader><CardTitle>Workspace Name</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(({ name }) => update({ param: { workspaceId }, json: { name } }))} className="space-y-4">
              <FormField name="name" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <Button type="submit" disabled={updating}>Save Changes</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      <Card className="border-destructive/50">
        <CardHeader><CardTitle className="text-destructive">Danger Zone</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">Deleting a workspace is irreversible and removes all data.</p>
          <Button variant="destructive" onClick={() => { if (confirm("Delete this workspace? This cannot be undone.")) del({ workspaceId }); }} disabled={deleting}>
            Delete Workspace
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
