import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CurrencyData, CurrencyHistory, GoldHistory, IndicesData, MetalsData, NewsData } from "@/types/market";

export interface MarketData {
  metals: MetalsData;
  goldHistory: GoldHistory;
  currencies: CurrencyData;
  currencyHistory: CurrencyHistory;
  indices: IndicesData;
  news: NewsData;
}
export type Resource = keyof MarketData;

type MarketStore = Partial<MarketData> & {
  failed: Partial<Record<Resource, boolean>>;
  set: <K extends Resource>(name: K, data: MarketData[K]) => void;
  fail: (name: Resource) => void;
  clear: (name: Resource) => void;
};

/**
 * What the server last said, per resource. Metals and currencies are also kept in the browser,
 * so a visit without a connection shows the last known prices with their date.
 */
export const useMarketStore = create<MarketStore>()(
  persist(
    (set) => ({
      failed: {},
      set: (name, data) => set((s) => ({ [name]: data, failed: { ...s.failed, [name]: false } }) as Partial<MarketStore>),
      fail: (name) =>
        set((s) => {
          const kept = s[name];
          return {
            failed: { ...s.failed, [name]: true },
            ...(kept ? { [name]: { ...kept, stale: true } } : {}),
          } as Partial<MarketStore>;
        }),
      clear: (name) => set((s) => ({ [name]: undefined, failed: { ...s.failed, [name]: false } }) as Partial<MarketStore>),
    }),
    {
      name: "egyfinance-prices",
      version: 1,
      skipHydration: true,
      partialize: ({ metals, currencies, goldHistory }) => ({ metals, currencies, goldHistory }) as MarketStore,
    },
  ),
);
