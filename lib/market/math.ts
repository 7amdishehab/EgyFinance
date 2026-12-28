import { KARATS, type DayPoint, type Karat, type Quote } from "../../types/market.ts";

export const GRAMS_PER_OUNCE = 31.1034768;

const round = (n: number, digits = 2) => {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
};

export const purity = (karat: Karat) => karat / 24;

export function scaleQuote(q: Quote, by: number): Quote {
  return {
    price: round(q.price * by),
    buy: q.buy === null ? null : round(q.buy * by),
    sell: q.sell === null ? null : round(q.sell * by),
  };
}

/** All karats from the price of a 24K gram. */
export function karatQuotes(k24: Quote): Record<Karat, Quote> {
  return Object.fromEntries(KARATS.map((k) => [k, scaleQuote(k24, purity(k))])) as Record<Karat, Quote>;
}

export function changePercent(from: number | undefined, to: number | undefined): number {
  if (!from || !to) return 0;
  return round(((to - from) / from) * 100);
}

/** Change against the previous trading day. */
export function dayChange(points: DayPoint[]): number {
  return changePercent(points.at(-2)?.price, points.at(-1)?.price);
}

export function rangeChange(points: DayPoint[]): number {
  return changePercent(points[0]?.price, points.at(-1)?.price);
}

/**
 * Combine two daily series on the first one's dates. A missing day in the second (a holiday
 * in one market and not in the other) uses its last known value.
 */
export function combineDaily(a: DayPoint[], b: DayPoint[], fn: (a: number, b: number) => number): DayPoint[] {
  if (!b.length) return [];
  let i = 0;
  let last = b[0].price;
  return a.map((p) => {
    while (i < b.length && b[i].date <= p.date) last = b[i++].price;
    return { date: p.date, price: round(fn(p.price, last), 4) };
  });
}

export interface GoldValueInput {
  grams: number;
  quote: Quote;
  mode: "buy" | "sell";
  /** Making charge in EGP per gram. Shops add it when you buy and do not pay it back when you sell. */
  making: number;
}

export function goldValue({ grams, quote, mode, making }: GoldValueInput) {
  const safeGrams = Number.isFinite(grams) && grams > 0 ? grams : 0;
  const perGram = (mode === "buy" ? quote.buy : quote.sell) ?? quote.price;
  const metal = safeGrams * perGram;
  const makingTotal = mode === "buy" && making > 0 ? safeGrams * making : 0;
  return { perGram, metal, making: makingTotal, total: metal + makingTotal };
}

export function convert(amount: number, from: string, to: string, rates: Partial<Record<string, number>>): number | null {
  const f = from === "EGP" ? 1 : rates[from];
  const t = to === "EGP" ? 1 : rates[to];
  if (!f || !t || !Number.isFinite(amount)) return null;
  return (amount * f) / t;
}

const minutesIn = (timeZone: string, at: Date) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23",
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { minutes: Number(get("hour")) * 60 + Number(get("minute")), weekday: get("weekday") };
};

/**
 * New York session (9:30 to 16:00 local) in Cairo time. Both cities move their clocks, on
 * different dates, so the offset is read from the time zones and never fixed.
 */
export function usSession(now: Date) {
  const ny = minutesIn("America/New_York", now);
  const cairo = minutesIn("Africa/Cairo", now);
  const offset = (cairo.minutes - ny.minutes + 1440) % 1440;
  const weekday = !["Sat", "Sun"].includes(ny.weekday);
  return {
    isOpen: weekday && ny.minutes >= 570 && ny.minutes < 960,
    openAt: (570 + offset) % 1440,
    closeAt: (960 + offset) % 1440,
    now: cairo.minutes,
  };
}

export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
