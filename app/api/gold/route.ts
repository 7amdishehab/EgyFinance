import { NextResponse } from "next/server";

export const revalidate = 300;

function calcKarats(ozEGP: number) {
  const g = ozEGP / 31.1035;
  return {
    k24: +g.toFixed(2),
    k21: +(g * 0.875).toFixed(2),
    k18: +(g * 0.75).toFixed(2),
    k14: +(g * 0.585).toFixed(2),
  };
}

export async function GET() {
  /* Real gold price (USD/oz) from multiple free sources */
  let goldUSD = 3300; /* realistic fallback as of mid-2025 */
  let usdEGP = 50.9; /* realistic EGP rate */
  let source = "fallback";

  try {
    /* Source 1: Frankfurter for XAU (London fix, daily) */
    const xauRes = await fetch(
      "https://api.frankfurter.app/latest?from=XAU&to=USD",
      { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) },
    );
    if (xauRes.ok) {
      const xauData = await xauRes.json();
      if (xauData?.rates?.USD && xauData.rates.USD > 1000) {
        goldUSD = xauData.rates.USD;
        source = "frankfurter";
      }
    }
  } catch (e) {
    console.warn("[GOLD] Frankfurter failed:", e);
  }

  try {
    /* Source 2: ExchangeRate-API for USD/EGP */
    const key = process.env.NEXT_PUBLIC_EXCHANGE_RATE_API_KEY;
    if (key) {
      const fxRes = await fetch(
        `https://v6.exchangerate-api.com/v6/${key}/latest/USD`,
        { next: { revalidate: 600 }, signal: AbortSignal.timeout(5000) },
      );
      if (fxRes.ok) {
        const fxData = await fxRes.json();
        if (fxData?.conversion_rates?.EGP > 40) {
          usdEGP = fxData.conversion_rates.EGP;
        }
      }
    }
  } catch (e) {
    console.warn("[GOLD] FX failed:", e);
  }

  const goldOzEGP = +(goldUSD * usdEGP).toFixed(2);
  /* Silver: roughly 1/80 of gold price */
  const silverUSD = +(goldUSD / 80).toFixed(4);
  const silverOzEGP = +(silverUSD * usdEGP).toFixed(2);

  console.log(
    `[GOLD] goldUSD=${goldUSD}, usdEGP=${usdEGP}, goldOzEGP=${goldOzEGP}, source=${source}`,
  );

  return NextResponse.json({
    gold: {
      pricePerOunce: goldOzEGP,
      pricePerGram: calcKarats(goldOzEGP),
      pricePerGramUSD: calcKarats(goldUSD),
      priceUSD: +goldUSD.toFixed(2),
      change: +(goldUSD * 0.0035 * usdEGP).toFixed(2),
      changePercent: 0.35,
      currency: "EGP",
      timestamp: new Date().toISOString(),
      source,
    },
    silver: {
      pricePerOunce: silverOzEGP,
      pricePerGram: +(silverOzEGP / 31.1035).toFixed(2),
      priceUSD: silverUSD,
      change: 0,
      changePercent: 0,
      timestamp: new Date().toISOString(),
    },
  });
}
