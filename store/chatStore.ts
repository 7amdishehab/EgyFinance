import { create } from "zustand";
import type { ChatMessage } from "@/types/market";

export type { ChatMessage };

interface ChatStore {
  isOpen:    boolean;
  messages:  ChatMessage[];
  isTyping:  boolean;
  toggle:    () => void;
  open:      () => void;
  close:     () => void;
  addMessage: (m: Omit<ChatMessage, "id" | "timestamp">) => void;
  setTyping:  (v: boolean) => void;
  clear:      () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  isOpen:   false,
  messages: [],
  isTyping: false,
  toggle:   () => set((s) => ({ isOpen: !s.isOpen })),
  open:     () => set({ isOpen: true }),
  close:    () => set({ isOpen: false }),
  addMessage: (m) =>
    set((s) => ({
      messages: [
        ...s.messages,
        { ...m, id: crypto.randomUUID(), timestamp: new Date() },
      ],
    })),
  setTyping: (v) => set({ isTyping: v }),
  clear:     () => set({ messages: [] }),
}));
