import type { DayPoint } from "@/types/market";

/** A small line with its last point marked. Decoration for the numbers beside it, so it is hidden from screen readers. */
export default function Sparkline({ points, width = 120, height = 36, className = "" }: {
  points: DayPoint[];
  width?: number;
  height?: number;
  className?: string;
}) {
  if (points.length < 2) return null;
  const prices = points.map((p) => p.price);
  const min = Math.min(...prices);
  const span = Math.max(...prices) - min || 1;
  const pad = 4;
  const xy = prices.map((p, i) => [
    pad + (i / (prices.length - 1)) * (width - pad * 2),
    height - pad - ((p - min) / span) * (height - pad * 2),
  ]);
  const [endX, endY] = xy[xy.length - 1];

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={className} aria-hidden>
      <polyline points={xy.map((p) => p.map((n) => n.toFixed(1)).join()).join(" ")} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={endX} cy={endY} r="2.75" fill="currentColor" />
    </svg>
  );
}
