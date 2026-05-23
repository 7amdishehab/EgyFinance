"use client";
import { useEffect } from "react";
import { useMarketStore } from "@/store/marketStore";
import { useLangStore } from "@/store/langStore";

const REFETCH = {
  gold:     300_000,   // 5 min
  currency: 600_000,   // 10 min
  stocks:   600_000,
  news:    1_800_000,  // 30 min
};

export function useMarketData() {
  const store = useMarketStore();
  const { lang } = useLangStore();

  const fetchAll = async () => {
    store.setIsLoading(true);
    try {
      const [goldRes, currRes, stocksRes, newsRes] = await Promise.allSettled([
        fetch("/api/gold").then((r) => r.json()),
        fetch("/api/currency").then((r) => r.json()),
        fetch("/api/stocks").then((r) => r.json()),
        fetch(`/api/news?lang=${lang}`).then((r) => r.json()),
      ]);

      if (goldRes.status === "fulfilled" && goldRes.value?.gold) {
        store.setGold(goldRes.value.gold);
        store.setSilver(goldRes.value.silver);
      }
      if (currRes.status === "fulfilled" && currRes.value?.rates) {
        store.setCurrency(currRes.value);
      }
      if (stocksRes.status === "fulfilled" && Array.isArray(stocksRes.value)) {
        store.setStocks(stocksRes.value);
      }
      if (newsRes.status === "fulfilled" && Array.isArray(newsRes.value)) {
        store.setNews(newsRes.value);
      }
      store.setLastUpdated(new Date());
    } catch (e) {
      console.error("[useMarketData]", e);
    } finally {
      store.setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();

    const intervals = [
      setInterval(async () => {
        const d = await fetch("/api/gold").then((r) => r.json());
        if (d?.gold) { store.setGold(d.gold); store.setSilver(d.silver); }
      }, REFETCH.gold),

      setInterval(async () => {
        const d = await fetch("/api/currency").then((r) => r.json());
        if (d?.rates) store.setCurrency(d);
      }, REFETCH.currency),

      setInterval(async () => {
        const d = await fetch("/api/stocks").then((r) => r.json());
        if (Array.isArray(d)) store.setStocks(d);
      }, REFETCH.stocks),

      setInterval(async () => {
        const d = await fetch(`/api/news?lang=${lang}`).then((r) => r.json());
        if (Array.isArray(d)) store.setNews(d);
      }, REFETCH.news),
    ];

    return () => intervals.forEach(clearInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);
}
