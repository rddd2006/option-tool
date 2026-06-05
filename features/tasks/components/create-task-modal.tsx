"use client";
import { ResponsiveModal } from "@/components/responsive-modal";
import { useCreateTaskModal } from "../hooks/use-create-task-modal";
import CreateTaskForm from "./create-task-form";
export const CreateTaskModal = () => {
  const { isOpen, close, status } = useCreateTaskModal();
  return <ResponsiveModal open={isOpen} onOpenChange={close}><CreateTaskForm onCancel={close} initialStatus={status} /></ResponsiveModal>;
};
