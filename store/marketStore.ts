import { create } from "zustand";
import type { GoldData, SilverData, CurrencyData, StockData, NewsItem, MarketSummary } from "@/types/market";

interface MarketStore {
  goldData:     GoldData | null;
  silverData:   SilverData | null;
  currencyData: CurrencyData | null;
  stocksData:   StockData[];
  newsData:     NewsItem[];
  aiSummary:    MarketSummary | null;
  lastUpdated:  Date | null;
  isLoading:    boolean;
  setGold:        (d: GoldData) => void;
  setSilver:      (d: SilverData) => void;
  setCurrency:    (d: CurrencyData) => void;
  setStocks:      (d: StockData[]) => void;
  setNews:        (d: NewsItem[]) => void;
  setAISummary:   (d: MarketSummary) => void;
  setLastUpdated: (d: Date) => void;
  setIsLoading:   (v: boolean) => void;
}

export const useMarketStore = create<MarketStore>((set) => ({
  goldData:    null,
  silverData:  null,
  currencyData: null,
  stocksData:  [],
  newsData:    [],
  aiSummary:   null,
  lastUpdated: null,
  isLoading:   true,
  setGold:        (d) => set({ goldData: d }),
  setSilver:      (d) => set({ silverData: d }),
  setCurrency:    (d) => set({ currencyData: d }),
  setStocks:      (d) => set({ stocksData: d }),
  setNews:        (d) => set({ newsData: d }),
  setAISummary:   (d) => set({ aiSummary: d }),
  setLastUpdated: (d) => set({ lastUpdated: d }),
  setIsLoading:   (v) => set({ isLoading: v }),
}));
