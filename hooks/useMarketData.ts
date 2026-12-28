"use client";

import { useCallback, useEffect } from "react";
import { useLangStore } from "@/store/langStore";
import { useMarketStore, type MarketData, type Resource } from "@/store/marketStore";

const MINUTE = 60_000;

const RESOURCES: Record<Resource, { url: string; every: number }> = {
  metals: { url: "/api/gold", every: 5 * MINUTE },
  goldHistory: { url: "/api/gold/history", every: 10 * MINUTE },
  currencies: { url: "/api/currency", every: 10 * MINUTE },
  currencyHistory: { url: "/api/currency/history", every: 30 * MINUTE },
  indices: { url: "/api/stocks", every: 10 * MINUTE },
  news: { url: "/api/news", every: 30 * MINUTE },
};

async function load<K extends Resource>(name: K, url: string, signal?: AbortSignal) {
  const { set, fail } = useMarketStore.getState();
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(String(res.status));
    set(name, (await res.json()) as MarketData[K]);
  } catch {
    if (!signal?.aborted) fail(name);
  }
}

const urlOf = (name: Resource) =>
  name === "news" ? `${RESOURCES.news.url}?lang=${useLangStore.getState().lang}` : RESOURCES[name].url;

/** Loads one resource and keeps it fresh. Nothing is fetched while the tab is in the background. */
function usePolling(name: Resource, dependency?: string) {
  useEffect(() => {
    const abort = new AbortController();
    let last = 0;
    const refresh = () => {
      last = Date.now();
      void load(name, urlOf(name), abort.signal);
    };
    const tick = () => {
      if (document.visibilityState === "visible" && Date.now() - last >= RESOURCES[name].every) refresh();
    };
    refresh();
    const timer = setInterval(tick, MINUTE);
    document.addEventListener("visibilitychange", tick);
    return () => {
      abort.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [name, dependency]);
}

export function useMarketData() {
  const lang = useLangStore((s) => s.lang);
  usePolling("metals");
  usePolling("goldHistory");
  usePolling("currencies");
  usePolling("currencyHistory");
  usePolling("indices");
  usePolling("news", lang);
}

export const useRetry = (...names: Resource[]) => {
  const list = names.join();
  return useCallback(() => {
    for (const name of list.split(",") as Resource[]) void load(name, urlOf(name));
  }, [list]);
};
