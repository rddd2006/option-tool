"use client";
import { ResponsiveModal } from "@/components/responsive-modal";
import { useCreateProjectModal } from "../hooks/use-create-project-modal";
import CreateProjectForm from "./create-project-form";
export const CreateProjectModal = () => {
  const { isOpen, close } = useCreateProjectModal();
  return <ResponsiveModal open={isOpen} onOpenChange={close}><CreateProjectForm onCancel={close} /></ResponsiveModal>;
};
