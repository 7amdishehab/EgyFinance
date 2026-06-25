import { NextResponse } from "next/server";

export const revalidate = 300;

const OUNCES_PER_GRAM = 31.1035;
const GOLD_PRICE_URLS = {
  k24: "https://goldpricez.com/eg/24k/gram",
  k22: "https://goldpricez.com/eg/22k/gram",
  k21: "https://goldpricez.com/eg/21k/gram",
  k18: "https://goldpricez.com/eg/18k/gram",
  k14: "https://goldpricez.com/eg/14k/gram",
};
const SILVER_PRICE_URL = "https://goldpricez.com/silver-rates/egypt/gram";
const CHARTS_URL = "https://goldpricez.com/charts/egp";

type MarketPage = {
  price: number;
  bid: number;
  ask: number;
};

function mid(low: number, high: number) {
  return +(low + (high - low) / 2).toFixed(2);
}

function range(low: number, high: number) {
  return {
    sell: +low.toFixed(2),
    buy: +high.toFixed(2),
    mid: mid(low, high),
  };
}

function gramsFromK24(k24: number) {
  return {
    k24: +k24.toFixed(2),
    k22: +(k24 * (22 / 24)).toFixed(2),
    k21: +(k24 * 0.875).toFixed(2),
    k18: +(k24 * 0.75).toFixed(2),
    k14: +(k24 * 0.585).toFixed(2),
  };
}

function parseNumber(value: string | null | undefined) {
  if (!value) return null;
  const parsed = Number(value.replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function extractById(html: string, id: string) {
  const match = html.match(new RegExp(`id="${id}"[^>]*>([^<]+)`));
  return match?.[1]?.trim() ?? null;
}

function parseMarketPage(html: string): MarketPage {
  const price = parseNumber(extractById(html, "priceGram"));
  const bid = parseNumber(extractById(html, "bidGram"));
  const ask = parseNumber(extractById(html, "askGram"));

  if (price == null || bid == null || ask == null) {
    throw new Error("Unable to parse gold price page");
  }

  return { price, bid, ask };
}

async function fetchHtml(url: string) {
  const response = await fetch(url, {
    headers: {
      "user-agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
    next: { revalidate },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}: ${response.status}`);
  }

  return response.text();
}

async function fetchLiveMarket() {
  const [
    gold24Html,
    gold22Html,
    gold21Html,
    gold18Html,
    gold14Html,
    silverHtml,
    chartsHtml,
  ] = await Promise.all([
    fetchHtml(GOLD_PRICE_URLS.k24),
    fetchHtml(GOLD_PRICE_URLS.k22),
    fetchHtml(GOLD_PRICE_URLS.k21),
    fetchHtml(GOLD_PRICE_URLS.k18),
    fetchHtml(GOLD_PRICE_URLS.k14),
    fetchHtml(SILVER_PRICE_URL),
    fetchHtml(CHARTS_URL),
  ]);

  const gold24 = parseMarketPage(gold24Html);
  const gold22 = parseMarketPage(gold22Html);
  const gold21 = parseMarketPage(gold21Html);
  const gold18 = parseMarketPage(gold18Html);
  const gold14 = parseMarketPage(gold14Html);
  const silverGram = parseMarketPage(silverHtml);

  const pricePerOunce =
    parseNumber(extractById(gold24Html, "priceOunce")) ??
    +(gold24.price * OUNCES_PER_GRAM).toFixed(2);
  const usdRate =
    parseNumber(extractById(chartsHtml, "other-item5-price")) ?? 52.92;
  const silverPricePerOunce = +(silverGram.price * OUNCES_PER_GRAM).toFixed(2);

  const pricePerGram = {
    k24: gold24.price,
    k22: gold22.price,
    k21: gold21.price,
    k18: gold18.price,
    k14: gold14.price,
  };

  return {
    gold: {
      pricePerOunce,
      pricePerGram,
      pricePerGramUSD: gramsFromK24(pricePerOunce / usdRate / OUNCES_PER_GRAM),
      priceUSD: +(pricePerOunce / usdRate).toFixed(2),
      change: 0,
      changePercent: 0,
      currency: "EGP",
      timestamp: new Date().toISOString(),
      source: "goldpricez-live",
      spread: {
        k24: { sell: gold24.bid, buy: gold24.ask },
        k22: { sell: gold22.bid, buy: gold22.ask },
        k21: { sell: gold21.bid, buy: gold21.ask },
        k18: { sell: gold18.bid, buy: gold18.ask },
        k14: { sell: gold14.bid, buy: gold14.ask },
        coin: {
          sell: +(gold24.bid * 7).toFixed(2),
          buy: +(gold24.ask * 7).toFixed(2),
        },
        ounce: {
          sell:
            parseNumber(extractById(gold24Html, "bidOunce")) ??
            +(gold24.bid * OUNCES_PER_GRAM).toFixed(2),
          buy:
            parseNumber(extractById(gold24Html, "askOunce")) ??
            +(gold24.ask * OUNCES_PER_GRAM).toFixed(2),
        },
      },
    },
    silver: {
      pricePerOunce: silverPricePerOunce,
      pricePerGram: silverGram.price,
      priceUSD: +(silverPricePerOunce / usdRate).toFixed(2),
      change: 0,
      changePercent: 0,
      timestamp: new Date().toISOString(),
      source: "goldpricez-live",
      spread: {
        gram: { sell: silverGram.bid, buy: silverGram.ask },
      },
    },
  };
}

export async function GET() {
  const snapshots = {
    gold: {
      k24: range(7771.43, 7828.57),
      k22: range(7123.81, 7176.19),
      k21: range(6800, 6850),
      k18: range(5828.57, 5871.43),
      k14: range(4533.33, 4566.67),
      coin: range(54592, 55240),
      ounce: range(242562, 245428),
    },
    silver: {
      gram: range(129, 133),
    },
  };

  try {
    return NextResponse.json(await fetchLiveMarket());
  } catch (error) {
    console.error(
      "[api/gold] live fetch failed, using fallback snapshot",
      error,
    );
  }

  const pricePerGram = {
    k24: snapshots.gold.k24.mid,
    k22: snapshots.gold.k22.mid,
    k21: snapshots.gold.k21.mid,
    k18: snapshots.gold.k18.mid,
    k14: snapshots.gold.k14.mid,
  };

  const pricePerOunce = snapshots.gold.ounce.mid;
  const silverPricePerGram = snapshots.silver.gram.mid;
  const silverPricePerOunce = +(silverPricePerGram * OUNCES_PER_GRAM).toFixed(
    2,
  );

  return NextResponse.json({
    gold: {
      pricePerOunce,
      pricePerGram,
      pricePerGramUSD: gramsFromK24(3300 / OUNCES_PER_GRAM),
      priceUSD: 3300,
      change: 0,
      changePercent: 0,
      currency: "EGP",
      timestamp: new Date().toISOString(),
      source: "market-snapshot-egp",
      spread: {
        k24: { sell: snapshots.gold.k24.sell, buy: snapshots.gold.k24.buy },
        k22: { sell: snapshots.gold.k22.sell, buy: snapshots.gold.k22.buy },
        k21: { sell: snapshots.gold.k21.sell, buy: snapshots.gold.k21.buy },
        k18: { sell: snapshots.gold.k18.sell, buy: snapshots.gold.k18.buy },
        k14: { sell: snapshots.gold.k14.sell, buy: snapshots.gold.k14.buy },
        coin: { sell: snapshots.gold.coin.sell, buy: snapshots.gold.coin.buy },
        ounce: {
          sell: snapshots.gold.ounce.sell,
          buy: snapshots.gold.ounce.buy,
        },
      },
    },
    silver: {
      pricePerOunce: silverPricePerOunce,
      pricePerGram: silverPricePerGram,
      priceUSD: +(silverPricePerOunce / 52.92).toFixed(2),
      change: 0,
      changePercent: 0,
      timestamp: new Date().toISOString(),
      source: "market-snapshot-egp",
      spread: {
        gram: {
          sell: snapshots.silver.gram.sell,
          buy: snapshots.silver.gram.buy,
        },
      },
    },
  });
}
