"use client";
import { useEffect, useRef } from "react";
import { useMarketStore } from "@/store/marketStore";
import { useLangStore } from "@/store/langStore";

const REFETCH = {
  gold:     300_000,   // 5 min
  currency: 600_000,   // 10 min
  stocks:   600_000,
  news:    1_800_000,  // 30 min
};

async function safeJson<T>(res: Response): Promise<T | null> {
  try {
    const data = await res.json();
    return res.ok ? (data as T) : null;
  } catch {
    return null;
  }
}

export function useMarketData() {
  const store = useMarketStore();
  const { lang } = useLangStore();
  const initialLoadDone = useRef(false);

  useEffect(() => {
    // ── Initial load (shows skeletons) ──────────────────────────────
    const fetchAll = async () => {
      store.setIsLoading(true);
      try {
        const [goldRes, currRes, stocksRes, newsRes] = await Promise.allSettled([
          fetch("/api/gold"),
          fetch("/api/currency"),
          fetch("/api/stocks"),
          fetch(`/api/news?lang=${lang}`),
        ]);

        if (goldRes.status === "fulfilled") {
          const d = await safeJson<{ gold?: unknown; silver?: unknown }>(goldRes.value);
          if (d?.gold) store.setGold(d.gold as Parameters<typeof store.setGold>[0]);
          if (d?.silver) store.setSilver(d.silver as Parameters<typeof store.setSilver>[0]);
        }
        if (currRes.status === "fulfilled") {
          const d = await safeJson<{ rates?: unknown }>(currRes.value);
          if (d?.rates) store.setCurrency(d as Parameters<typeof store.setCurrency>[0]);
        }
        if (stocksRes.status === "fulfilled") {
          const d = await safeJson<unknown[]>(stocksRes.value);
          if (Array.isArray(d)) store.setStocks(d as Parameters<typeof store.setStocks>[0]);
        }
        if (newsRes.status === "fulfilled") {
          const d = await safeJson<unknown[]>(newsRes.value);
          if (Array.isArray(d)) store.setNews(d as Parameters<typeof store.setNews>[0]);
        }
        store.setLastUpdated(new Date());
        initialLoadDone.current = true;
      } catch (e) {
        console.error("[useMarketData] initial load error:", e);
      } finally {
        store.setIsLoading(false);
      }
    };

    fetchAll();

    // ── Background interval refetches (silent — no skeleton flash) ──
    const silentFetchGold = async () => {
      try {
        const res = await fetch("/api/gold");
        const d = await safeJson<{ gold?: unknown; silver?: unknown }>(res);
        if (d?.gold) store.setGold(d.gold as Parameters<typeof store.setGold>[0]);
        if (d?.silver) store.setSilver(d.silver as Parameters<typeof store.setSilver>[0]);
        store.setLastUpdated(new Date());
      } catch (e) {
        console.warn("[useMarketData] gold refetch failed:", e);
      }
    };

    const silentFetchCurrency = async () => {
      try {
        const res = await fetch("/api/currency");
        const d = await safeJson<{ rates?: unknown }>(res);
        if (d?.rates) store.setCurrency(d as Parameters<typeof store.setCurrency>[0]);
      } catch (e) {
        console.warn("[useMarketData] currency refetch failed:", e);
      }
    };

    const silentFetchStocks = async () => {
      try {
        const res = await fetch("/api/stocks");
        const d = await safeJson<unknown[]>(res);
        if (Array.isArray(d)) store.setStocks(d as Parameters<typeof store.setStocks>[0]);
      } catch (e) {
        console.warn("[useMarketData] stocks refetch failed:", e);
      }
    };

    const silentFetchNews = async () => {
      try {
        const res = await fetch(`/api/news?lang=${lang}`);
        const d = await safeJson<unknown[]>(res);
        if (Array.isArray(d)) store.setNews(d as Parameters<typeof store.setNews>[0]);
      } catch (e) {
        console.warn("[useMarketData] news refetch failed:", e);
      }
    };

    const intervals = [
      setInterval(silentFetchGold,    REFETCH.gold),
      setInterval(silentFetchCurrency, REFETCH.currency),
      setInterval(silentFetchStocks,  REFETCH.stocks),
      setInterval(silentFetchNews,    REFETCH.news),
    ];

    return () => intervals.forEach(clearInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
}
