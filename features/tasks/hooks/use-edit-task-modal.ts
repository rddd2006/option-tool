import { create } from "zustand";
interface Store { taskId?: string; open: (id: string) => void; close: () => void; }
export const useEditTaskModal = create<Store>((set) => ({
  taskId: undefined, open: (taskId) => set({ taskId }), close: () => set({ taskId: undefined }),
}));
