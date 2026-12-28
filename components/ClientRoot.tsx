"use client";

import { useEffect, useLayoutEffect } from "react";
import { useMarketData } from "@/hooks/useMarketData";
import { useLangStore } from "@/store/langStore";
import { useMarketStore } from "@/store/marketStore";

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Reads what the browser remembers (language, last prices), then keeps the page in step with it. */
export default function ClientRoot({ children }: { children: React.ReactNode }) {
  const lang = useLangStore((s) => s.lang);

  useBeforePaint(() => {
    void useLangStore.persist.rehydrate();
    void useMarketStore.persist.rehydrate();
  }, []);

  useBeforePaint(() => {
    if (!useLangStore.persist.hasHydrated()) return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useMarketData();

  return children;
}
