"use client";

/**
 * useAISummary — reads AI summary from the market store.
 * Actual fetching is handled by useMarketData (called in page.tsx).
 */
import { useMarketStore } from "@/store/marketStore";

export function useAISummary() {
  const aiSummary = useMarketStore((s) => s.aiSummary);
  const isLoading = useMarketStore((s) => s.isLoading);
  return { data: aiSummary, isLoading };
}
