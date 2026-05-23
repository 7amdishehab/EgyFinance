import { NextResponse } from "next/server";
export const revalidate = 600;

/* Realistic fallback — updated manually or via Alpha Vantage */
const FALLBACK = [
  { symbol: "SPY", nameEn: "S&P 500",   nameAr: "S&P 500",   exchange: "NYSE",   price: 5308.13, change: 17.08,   changePercent: 0.32  },
  { symbol: "QQQ", nameEn: "Nasdaq",    nameAr: "ناسداك",    exchange: "NASDAQ", price: 18426.69, change: 118.34, changePercent: 0.65  },
  { symbol: "DIA", nameEn: "Dow Jones", nameAr: "داو جونز",  exchange: "NYSE",   price: 39908.00, change: -36.86, changePercent: -0.09 },
];

async function tryLive(symbol: string, key: string) {
  try {
    const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${key}`;
    const r = await fetch(url, { next: { revalidate: 600 } });
    if (!r.ok) return null;
    const d = await r.json();
    const q = d["Global Quote"];
    if (!q?.["05. price"]) return null;
    return {
      price: +parseFloat(q["05. price"]).toFixed(2),
      change: +parseFloat(q["09. change"]).toFixed(2),
      changePercent: +parseFloat(
        (q["10. change percent"] || "0%").replace("%", "")
      ).toFixed(2),
    };
  } catch {
    return null;
  }
}

export async function GET() {
  const key = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_KEY ?? "";
  const results = await Promise.all(
    FALLBACK.map(async (fb) => {
      const live = key ? await tryLive(fb.symbol, key) : null;
      return live ? { ...fb, ...live } : fb;
    })
  );
  return NextResponse.json(results);
}
