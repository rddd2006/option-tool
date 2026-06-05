import { create } from "zustand";
import { TaskStatus } from "../types";
interface Store { isOpen: boolean; status?: TaskStatus; open: (status?: TaskStatus) => void; close: () => void; }
export const useCreateTaskModal = create<Store>((set) => ({
  isOpen: false, status: undefined,
  open: (status) => set({ isOpen: true, status }),
  close: () => set({ isOpen: false, status: undefined }),
}));
