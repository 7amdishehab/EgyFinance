import type { DayPoint } from "../../types/market.ts";

export interface Braid {
  /** The price itself */
  line: string;
  /** Fine engraved lines woven around it. Their spread follows how far the price moved that day. */
  strands: string[];
  points: Array<{ x: number; y: number }>;
}

/** Smooth curve that never overshoots the prices (Fritsch and Carlson, 1980). */
function monotone(xs: number[], ys: number[]) {
  const n = xs.length;
  const slope = xs.slice(1).map((x, i) => (ys[i + 1] - ys[i]) / (x - xs[i]));
  const m = xs.map((_, i) => {
    if (i === 0) return slope[0];
    if (i === n - 1) return slope[n - 2];
    return slope[i - 1] * slope[i] <= 0 ? 0 : (slope[i - 1] + slope[i]) / 2;
  });
  slope.forEach((s, i) => {
    if (s === 0) return void (m[i] = m[i + 1] = 0);
    const h = Math.hypot(m[i] / s, m[i + 1] / s);
    if (h > 3) {
      m[i] *= 3 / h;
      m[i + 1] *= 3 / h;
    }
  });
  let i = 0;
  return (x: number) => {
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    return (
      (2 * t ** 3 - 3 * t ** 2 + 1) * ys[i] + (t ** 3 - 2 * t ** 2 + t) * h * m[i] +
      (3 * t ** 2 - 2 * t ** 3) * ys[i + 1] + (t ** 3 - t ** 2) * h * m[i + 1]
    );
  };
}

const PER_FAMILY = 9;
const WAVE = 118;
const STEP = 5;

export function braid(data: DayPoint[], width: number, height: number): Braid {
  const prices = data.map((d) => d.price);
  const min = Math.min(...prices);
  const span = Math.max(...prices) - min || 1;
  const room = Math.min(58, height * 0.2);
  // Bleeds off the left edge and stops short of the right one, where today is marked
  const end = width - Math.min(72, width * 0.08);
  const xs = data.map((_, i) => (i / (data.length - 1)) * end);
  const ys = prices.map((p) => height - room - ((p - min) / span) * (height - room * 2));

  const moves = prices.map((p, i) => Math.abs(p - (prices[i - 1] ?? p)));
  const biggest = Math.max(...moves) || 1;
  const spreads = moves.map((m) => 7 + (m / biggest) * (room - 14));

  const y = monotone(xs, ys);
  const spread = monotone(xs, spreads);
  const samples: Array<[number, number, number]> = [];
  for (let x = 0; x < end; x += STEP) samples.push([x, y(x), spread(x)]);
  samples.push([end, ys[ys.length - 1], spreads[spreads.length - 1]]);

  const path = (at: (s: [number, number, number]) => number) =>
    samples.map((s, i) => `${i ? "L" : "M"}${s[0].toFixed(1)} ${at(s).toFixed(1)}`).join("");

  const strands = [1, -1].flatMap((direction) =>
    Array.from({ length: PER_FAMILY }, (_, k) => {
      const phase = (k / PER_FAMILY) * Math.PI * 2;
      return path(([x, base, w]) => base + w * Math.sin(direction * ((x / WAVE) * Math.PI * 2) + phase));
    }),
  );

  return { line: path((s) => s[1]), strands, points: xs.map((x, i) => ({ x, y: ys[i] })) };
}
