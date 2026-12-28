import "server-only";
import { combineDaily, dayChange, GRAMS_PER_OUNCE, karatQuotes, rangeChange } from "@/lib/market/math";
import { latestNews, parseMetalPage, parseNewsFeed, parseYahooDaily, parseYahooQuote, toNewsItem } from "@/lib/market/parse";
import { firstOf, getJson, getText, withLastGood } from "@/lib/server/http";
import {
  CURRENCIES,
  type Currency,
  type CurrencyData,
  type CurrencyHistory,
  type DayPoint,
  type GoldHistory,
  type IndicesData,
  type Lang,
  type MarketIndex,
  type MetalsData,
  type NewsData,
  type NewsItem,
} from "@/types/market";

const MINUTE = 60;

/** Keys belong on the server. The old NEXT_PUBLIC_ names still work so a deploy does not break. */
const key = (name: string) => process.env[name] || process.env[`NEXT_PUBLIC_${name}`] || "";

const yahooChart = <T>(symbol: string, read: (json: unknown) => T, revalidate = 10 * MINUTE): Promise<T> =>
  firstOf(`yahoo ${symbol}`, ["query1", "query2"].map((host) => async () =>
    read(
      await getJson(`https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1mo`, revalidate),
    ),
  ));

const yahoo = (symbol: string, revalidate?: number): Promise<DayPoint[]> => yahooChart(symbol, parseYahooDaily, revalidate);

/* ── Currencies ─────────────────────────────────────────────── */

function egpRates(perUsd: Record<string, number> | undefined): Record<Currency, number> {
  const egp = perUsd?.EGP;
  if (!perUsd || !egp) throw new Error("exchange rates without EGP");
  return Object.fromEntries(
    CURRENCIES.map((c) => {
      const rate = c === "USD" ? 1 : perUsd[c];
      if (!rate) throw new Error(`exchange rates without ${c}`);
      return [c, Number((egp / rate).toFixed(4))];
    }),
  ) as Record<Currency, number>;
}

export const loadCurrencies = () =>
  withLastGood<CurrencyData>("currencies", () => {
    const apiKey = key("EXCHANGE_RATE_API_KEY");
    const withKey = async () => {
      const d = (await getJson(`https://v6.exchangerate-api.com/v6/${apiKey}/latest/USD`, 10 * MINUTE)) as {
        conversion_rates?: Record<string, number>;
      };
      return { rates: egpRates(d.conversion_rates), source: "ExchangeRate-API" };
    };
    // Same provider, open endpoint: no key, updated once a day
    const open = async () => {
      const d = (await getJson("https://open.er-api.com/v6/latest/USD", 60 * MINUTE)) as { rates?: Record<string, number> };
      return { rates: egpRates(d.rates), source: "ExchangeRate-API" };
    };
    return firstOf("currencies", apiKey ? [withKey, open] : [open]);
  });

export const loadCurrencyHistory = () =>
  withLastGood<CurrencyHistory>("currency history", async () => {
    const usd = await yahoo("EGP=X");
    const others = CURRENCIES.filter((c) => c !== "USD");
    const results = await Promise.allSettled(others.map((c) => yahoo(`${c}=X`)));
    const series: CurrencyHistory["series"] = { USD: usd };
    results.forEach((r, i) => {
      if (r.status === "fulfilled") series[others[i]] = combineDaily(usd, r.value, (egp, unit) => egp / unit);
    });
    return { series, source: "Yahoo Finance" };
  });

/* ── Gold and silver ────────────────────────────────────────── */

export const loadMetals = () =>
  withLastGood<MetalsData>("metals", () =>
    firstOf("metals", [
      async () => {
        const [goldHtml, silverHtml, fx] = await Promise.all([
          getText("https://goldpricez.com/eg/24k/gram", 5 * MINUTE),
          getText("https://goldpricez.com/silver-rates/egypt/gram", 5 * MINUTE),
          loadCurrencies(),
        ]);
        const k24 = parseMetalPage(goldHtml);
        const ounceEgp = k24.price * GRAMS_PER_OUNCE;
        return {
          karats: karatQuotes(k24),
          silver: parseMetalPage(silverHtml),
          ounceEgp,
          ounceUsd: ounceEgp / fx.rates.USD,
          source: "goldpricez.com",
        };
      },
      async () => {
        const [gold, silver, fx] = await Promise.all([yahoo("GC=F", 5 * MINUTE), yahoo("SI=F", 5 * MINUTE), loadCurrencies()]);
        const ounceUsd = gold.at(-1)!.price;
        const gram = (usd: number) => ({ price: Number(((usd * fx.rates.USD) / GRAMS_PER_OUNCE).toFixed(2)), buy: null, sell: null });
        return {
          karats: karatQuotes(gram(ounceUsd)),
          silver: gram(silver.at(-1)!.price),
          ounceEgp: ounceUsd * fx.rates.USD,
          ounceUsd,
          source: "Yahoo Finance",
        };
      },
    ]),
  );

export const loadGoldHistory = () =>
  withLastGood<GoldHistory>("gold history", async () => {
    // Each day uses that day's dollar, so a move in the pound shows in the line
    const [ounce, usd] = await Promise.all([yahoo("GC=F"), yahoo("EGP=X")]);
    const points = combineDaily(ounce, usd, (price, egp) => (price * egp) / GRAMS_PER_OUNCE);
    return { points, change1d: dayChange(points), change30d: rangeChange(points), source: "Yahoo Finance" };
  });

/* ── Indices ────────────────────────────────────────────────── */

const INDICES = [
  { symbol: "^CASE30", nameAr: "إي جي إكس 30", nameEn: "EGX 30" },
  { symbol: "^GSPC", nameAr: "ستاندرد آند بورز 500", nameEn: "S&P 500" },
  { symbol: "^IXIC", nameAr: "ناسداك المركب", nameEn: "Nasdaq Composite" },
  { symbol: "^DJI", nameAr: "داو جونز الصناعي", nameEn: "Dow Jones" },
];

export const loadIndices = () =>
  withLastGood<IndicesData>("indices", async () => {
    const results = await Promise.allSettled(
      INDICES.map((index) =>
        yahooChart(index.symbol, (json): MarketIndex => {
          try {
            const points = parseYahooDaily(json);
            return { ...index, price: points.at(-1)!.price, change1d: dayChange(points), points };
          } catch {
            return { ...index, ...parseYahooQuote(json), points: [] };
          }
        }),
      ),
    );
    const indices = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    if (!indices.length) throw new Error("indices: no source answered");
    return { indices, source: "Yahoo Finance" };
  });

/* ── News ───────────────────────────────────────────────────── */

const FEED_QUERIES: Record<Lang, string[]> = {
  ar: ["أسعار الذهب مصر عيار 21", "الدولار الجنيه المصري البنوك", "البورصة المصرية الاقتصاد"],
  en: ["gold price Egypt", "Egyptian pound dollar economy", "Egyptian Exchange EGX"],
};
const SEARCH: Record<Lang, string> = { ar: "ذهب مصر اقتصاد دولار", en: "gold egypt economy" };

async function fromGoogleNews(lang: Lang): Promise<NewsItem[]> {
  const locale = lang === "ar" ? "hl=ar&gl=EG&ceid=EG:ar" : "hl=en&gl=US&ceid=US:en";
  const feeds = await Promise.allSettled(
    FEED_QUERIES[lang].map((q) =>
      getText(`https://news.google.com/rss/search?q=${encodeURIComponent(`${q} when:7d`)}&${locale}`, 10 * MINUTE),
    ),
  );
  return feeds.flatMap((f) => (f.status === "fulfilled" ? parseNewsFeed(f.value) : []));
}

async function fromGNews(lang: Lang, apiKey: string): Promise<NewsItem[]> {
  const d = (await getJson(
    `https://gnews.io/api/v4/search?q=${encodeURIComponent(SEARCH[lang])}&lang=${lang}&max=10&apikey=${apiKey}`,
    10 * MINUTE,
  )) as { articles?: Array<{ title?: string; url?: string; publishedAt?: string; source?: { name?: string } }> };
  return (d.articles ?? []).flatMap((a) => toNewsItem(a.title ?? "", a.url ?? "", a.source?.name ?? "", a.publishedAt ?? "") ?? []);
}

async function fromNewsData(lang: Lang, apiKey: string): Promise<NewsItem[]> {
  const d = (await getJson(
    `https://newsdata.io/api/1/news?apikey=${apiKey}&q=${encodeURIComponent(SEARCH[lang])}&language=${lang}&category=business`,
    10 * MINUTE,
  )) as { results?: Array<{ title?: string; link?: string; pubDate?: string; source_id?: string }> };
  return (d.results ?? []).flatMap((a) => toNewsItem(a.title ?? "", a.link ?? "", a.source_id ?? "", a.pubDate ?? "") ?? []);
}

export const loadNews = (lang: Lang) =>
  withLastGood<NewsData>(`news ${lang}`, async () => {
    const gnews = key("GNEWS_API_KEY");
    const newsData = key("NEWSDATA_API_KEY");
    const some = (source: string, load: () => Promise<NewsItem[]>) => async () => {
      const items = latestNews(await load(), 9);
      if (!items.length) throw new Error(`${source}: no items`);
      return { items, source };
    };
    return firstOf("news", [
      some("Google News", () => fromGoogleNews(lang)),
      ...(gnews ? [some("GNews", () => fromGNews(lang, gnews))] : []),
      ...(newsData ? [some("NewsData", () => fromNewsData(lang, newsData))] : []),
    ]);
  });
