import type {
  CurrencyData,
  GoldData,
  SilverData,
  NewsItem,
  StockData,
} from "@/types/market";

type ApiError = {
  error?: string;
};

export type MetalsData = {
  gold: GoldData;
  silver: SilverData;
};

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  const data = (await response.json()) as T & ApiError;
  if (!response.ok) {
    throw new Error(data.error ?? `Request failed: ${url}`);
  }
  return data;
}

export function fetchGold(): Promise<MetalsData> {
  return fetchJson<MetalsData>("/api/gold");
}

export function fetchCurrency(): Promise<CurrencyData> {
  return fetchJson<CurrencyData>("/api/currency");
}

export function fetchStocks(): Promise<StockData[]> {
  return fetchJson<StockData[]>("/api/stocks");
}

export function fetchNews(lang: string = "ar"): Promise<NewsItem[]> {
  return fetchJson<NewsItem[]>(`/api/news?lang=${lang}`);
}
