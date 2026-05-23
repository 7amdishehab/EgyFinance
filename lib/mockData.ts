/* 30-day mock series for charts */
export interface PricePoint { time: string; price: number; }

function genSeries(base: number, volatility: number, trend: number, days = 30) {
  return Array.from({ length: days }, (_, i) => ({
    time: new Date(Date.now() - (days - 1 - i) * 86400000).toLocaleDateString(
      "en-GB",
      { month: "short", day: "numeric" }
    ),
    price: +(
      base +
      trend * i +
      Math.sin(i * 0.7) * volatility +
      (Math.random() - 0.5) * volatility * 0.5
    ).toFixed(2),
  }));
}

export const goldMockData = genSeries(3050, 60, 2.5);   /* EGP/gram 21K */
export const usdMockData  = genSeries(50.5, 0.8, 0.08); /* USD/EGP     */
export const spyMockData  = genSeries(5100, 80, 7);
export const qqMockData   = genSeries(17500, 200, 30);
export const diaMockData  = genSeries(38000, 300, 30);

/* Compatibility aliases used by existing components */
export const GOLD_HISTORY   = goldMockData;
export const SILVER_HISTORY = goldMockData.map((d) => ({ ...d, price: +(d.price * 0.013).toFixed(2) }));
