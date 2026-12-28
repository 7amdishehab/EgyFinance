export type Lang = "ar" | "en";

export const KARATS = [24, 22, 21, 18, 14] as const;
export type Karat = (typeof KARATS)[number];

export const CURRENCIES = ["USD", "EUR", "GBP", "SAR", "AED", "KWD", "TRY", "CNY", "JPY"] as const;
export type Currency = (typeof CURRENCIES)[number];
export type CurrencyOrEgp = Currency | "EGP";

/** One price. `buy` is what you pay, `sell` is what you get. Null when the source gives only a mid price. */
export interface Quote {
  price: number;
  buy: number | null;
  sell: number | null;
}

export interface DayPoint {
  /** YYYY-MM-DD */
  date: string;
  price: number;
}

/** Every answer says when it was fetched and whether it is an older copy kept after a failed refresh. */
export interface Freshness {
  asOf: string;
  stale: boolean;
  source: string;
}

export interface MetalsData extends Freshness {
  /** EGP per gram */
  karats: Record<Karat, Quote>;
  /** EGP per gram */
  silver: Quote;
  ounceEgp: number;
  ounceUsd: number;
}

export interface GoldHistory extends Freshness {
  /** 24K, EGP per gram. Other karats are this times karat / 24. */
  points: DayPoint[];
  change1d: number;
  change30d: number;
}

export interface CurrencyData extends Freshness {
  /** EGP for one unit of each currency */
  rates: Record<Currency, number>;
}

export interface CurrencyHistory extends Freshness {
  series: Partial<Record<Currency, DayPoint[]>>;
}

export interface MarketIndex {
  symbol: string;
  nameAr: string;
  nameEn: string;
  price: number;
  change1d: number;
  points: DayPoint[];
}

export interface IndicesData extends Freshness {
  indices: MarketIndex[];
}

export interface NewsItem {
  title: string;
  url: string;
  source: string;
  publishedAt: string;
}

export interface NewsData extends Freshness {
  items: NewsItem[];
}

export interface DailyReport {
  summary: string;
  points: string[];
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  points?: string[];
}
