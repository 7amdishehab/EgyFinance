import type { DayPoint, NewsItem, Quote } from "../../types/market.ts";

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodeText(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, n) => ENTITIES[n])
    .replace(/<[^>]+>/g, "")
    .trim();
}

function numberById(html: string, id: string): number | null {
  const text = html.match(new RegExp(`id=["']${id}["'][^>]*>([^<]+)`))?.[1];
  if (!text) return null;
  const digits = text.replace(/[^0-9.]/g, "");
  const n = Number(digits);
  return digits && Number.isFinite(n) && n > 0 ? n : null;
}

/** One goldpricez.com "price per gram" page. */
export function parseMetalPage(html: string): Quote {
  const price = numberById(html, "priceGram");
  if (price === null) throw new Error("goldpricez: no price on the page");
  return { price, sell: numberById(html, "bidGram"), buy: numberById(html, "askGram") };
}

interface YahooChart {
  chart?: {
    result?: Array<{
      meta?: { regularMarketPrice?: number; regularMarketChangePercent?: number; chartPreviousClose?: number };
      timestamp?: number[];
      indicators?: { quote?: Array<{ close?: Array<number | null> }> };
    }> | null;
  };
}

/** Yahoo daily chart to one close per day, oldest first. */
export function parseYahooDaily(json: unknown): DayPoint[] {
  const result = (json as YahooChart).chart?.result?.[0];
  const closes = result?.indicators?.quote?.[0]?.close ?? [];
  const byDay = new Map<string, number>();
  (result?.timestamp ?? []).forEach((ts, i) => {
    const close = closes[i];
    if (typeof close === "number" && close > 0) {
      byDay.set(new Date(ts * 1000).toISOString().slice(0, 10), close);
    }
  });
  const points = [...byDay].map(([date, price]) => ({ date, price })).sort((a, b) => a.date.localeCompare(b.date));
  if (points.length < 2) throw new Error("yahoo: empty chart");
  return points;
}

/** The latest value and its move on the day. Yahoo has no daily history for some indices, EGX 30 among them. */
export function parseYahooQuote(json: unknown): { price: number; change1d: number } {
  const meta = (json as YahooChart).chart?.result?.[0]?.meta;
  const price = meta?.regularMarketPrice;
  const before = meta?.chartPreviousClose;
  const change = meta?.regularMarketChangePercent ?? (price && before ? (price / before - 1) * 100 : undefined);
  if (!price || change === undefined) throw new Error("yahoo: empty quote");
  return { price, change1d: Number(change.toFixed(2)) };
}

const tag = (xml: string, name: string) =>
  xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"))?.[1] ?? "";

const isHttp = (url: string) => /^https?:\/\//i.test(url);

export function toNewsItem(title: string, url: string, source: string, date: string): NewsItem | null {
  const time = Date.parse(date);
  const cleanUrl = decodeText(url);
  if (title.length < 6 || !isHttp(cleanUrl) || Number.isNaN(time)) return null;
  return { title, url: cleanUrl, source, publishedAt: new Date(time).toISOString() };
}

export function parseNewsFeed(xml: string): NewsItem[] {
  return (xml.match(/<item>[\s\S]*?<\/item>/g) ?? []).flatMap((item) => {
    const source = decodeText(tag(item, "source"));
    let title = decodeText(tag(item, "title"));
    // Google News writes "Headline - Publisher"
    if (source && title.endsWith(` - ${source}`)) title = title.slice(0, -(source.length + 3)).trim();
    const parsed = toNewsItem(title, tag(item, "link"), source, tag(item, "pubDate"));
    return parsed ? [parsed] : [];
  });
}

/** Newest first, without the same headline twice. */
export function latestNews(items: NewsItem[], limit: number): NewsItem[] {
  const seen = new Set<string>();
  return [...items]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .filter((item) => {
      const key = item.title.slice(0, 40).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, limit);
}
