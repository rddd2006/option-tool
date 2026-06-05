"use client";
import { ResponsiveModal } from "@/components/responsive-modal";
import { useEditTaskModal } from "../hooks/use-edit-task-modal";
import EditTaskForm from "./edit-task-form";
export const EditTaskModal = () => {
  const { taskId, close } = useEditTaskModal();
  return <ResponsiveModal open={!!taskId} onOpenChange={close}>{taskId && <EditTaskForm taskId={taskId} onCancel={close} />}</ResponsiveModal>;
};
