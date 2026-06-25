"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Lang = "ar" | "en";

/**
 * Detect the language to use on first visit.
 * Priority: 1) persisted localStorage value (handled by Zustand persist)
 *           2) navigator.language (device language)
 *           3) fallback to "ar"
 *
 * Note: the blocking <script> in layout.tsx already writes the correct value
 * to localStorage BEFORE React hydrates, so Zustand persist will pick it up
 * automatically. This function is only called if no persisted value exists.
 */
function getInitialLang(): Lang {
  if (typeof window === "undefined") return "ar"; // SSR — no navigator
  try {
    const nav =
      navigator.language ||
      (navigator.languages && navigator.languages[0]) ||
      "";
    return nav.toLowerCase().startsWith("ar") ? "ar" : "en";
  } catch {
    return "ar";
  }
}

interface LangStore {
  lang: Lang;
  setLang: (l: Lang) => void;
}

export const useLangStore = create<LangStore>()(
  persist(
    (set) => ({
      lang: getInitialLang(),
      setLang: (lang) => set({ lang }),
    }),
    { name: "egyfinance-lang" }
  )
);
