import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Lang } from "@/types/market";

interface LangStore {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

/** Starts in Arabic on the server and in the first client render; the saved choice is read after that. */
export const useLangStore = create<LangStore>()(
  persist((set) => ({ lang: "ar", setLang: (lang) => set({ lang }) }), {
    name: "egyfinance-lang",
    skipHydration: true,
  }),
);
