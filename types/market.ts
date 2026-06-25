export interface GoldGrams { k24: number; k22: number; k21: number; k18: number; k14: number; }

export interface GoldData {
  pricePerOunce: number;
  pricePerGram: GoldGrams;
  pricePerGramUSD: GoldGrams;
  priceUSD?: number;
  change: number;
  changePercent: number;
  currency: string;
  timestamp: string;
  source: string;
}

export interface SilverData {
  pricePerOunce: number;
  pricePerGram: number;
  priceUSD?: number;
  change: number;
  changePercent: number;
  timestamp: string;
  source?: string;
  spread?: { gram: { sell: number; buy: number } };
}

export interface CurrencyRate {
  code: string;
  nameAr: string;
  nameEn: string;
  flag: string;
  rateVsEGP: number;
  changePercent: number;
}

export interface CurrencyData {
  rates: Record<string, number>;
  egpRates: Record<string, number>;
  changes: Record<string, number>;
  meta?: Record<string, { nameAr: string; nameEn: string; flag: string }>;
  timestamp: string;
}

export interface StockData {
  symbol: string;
  nameEn: string;
  nameAr: string;
  exchange: string;
  price: number;
  change: number;
  changePercent: number;
  /** @deprecated use nameEn */
  name?: string;
}

export interface NewsItem {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  image: string | null;
}

export interface MarketSummary {
  sentiment: "bullish" | "bearish" | "neutral";
  sentimentAr: string;
  headline: string;
  headlineAr: string;
  summaryAr: string;
  summaryEn: string;
  keyPointsAr: string[];
  keyPointsEn: string[];
  goldAnalysisAr: string;
  currencyAnalysisAr: string;
  recommendationAr: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  type?: "text" | "report";
}
