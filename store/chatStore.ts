import { create } from "zustand";
import type { ChatMessage } from "@/types/market";

interface ChatStore {
  isOpen: boolean;
  messages: ChatMessage[];
  setOpen: (open: boolean) => void;
  add: (message: Omit<ChatMessage, "id">) => void;
  clear: () => void;
}

let next = 0;

export const useChatStore = create<ChatStore>((set) => ({
  isOpen: false,
  messages: [],
  setOpen: (isOpen) => set({ isOpen }),
  add: (message) => set((s) => ({ messages: [...s.messages, { ...message, id: String(next++) }] })),
  clear: () => set({ messages: [] }),
}));
